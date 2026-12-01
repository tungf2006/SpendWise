import crypto from 'node:crypto'
import { getSupabaseConfig } from '../lib/env.js'
import { createUserSupabaseClient } from '../lib/supabaseClient.js'

const verifiedTokenCache = new Map()
const CACHE_TTL_MS = 60 * 1000

function getTokenCacheKey(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function decodeJwtPayload(token) {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return null
  }

  try {
    const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    const json = Buffer.from(padded, 'base64').toString('utf8')
    const payload = JSON.parse(json)
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return null
    }
    return payload
  } catch {
    return null
  }
}

function isPayloadExpired(payload) {
  if (typeof payload.exp !== 'number') return false
  return payload.exp * 1000 <= Date.now()
}

function buildAuthError(status, code, message) {
  return { user: null, supabase: null, status, code, error: message }
}

function classifySupabaseAuthError(err) {
  const name = err?.name || ''
  const message = String(err?.message || '')
  const status = typeof err?.status === 'number' ? err.status : 0

  if (
    name === 'TimeoutError' ||
    name === 'AbortError' ||
    /timeout|aborted/i.test(message)
  ) {
    return buildAuthError(504, 'AUTH_TIMEOUT', 'Yêu cầu xác thực Supabase quá thời gian chờ.')
  }

  if (status >= 500) {
    return buildAuthError(502, 'AUTH_UPSTREAM_ERROR', 'Dịch vụ xác thực Supabase tạm thời không khả dụng.')
  }

  if (
    status === 0 &&
    (/fetch failed|network|econnrefused|enotfound/i.test(message) || name === 'AuthRetryableFetchError')
  ) {
    return buildAuthError(503, 'AUTH_UNAVAILABLE', `Không thể kết nối dịch vụ xác thực Supabase: ${message || 'Lỗi kết nối'}`)
  }

  return buildAuthError(401, 'INVALID_TOKEN', 'Phiên đăng nhập không hợp lệ hoặc đã bị thu hồi.')
}

async function verifyWithSupabaseAuth(token, payload) {
  if (process.env.NODE_ENV === 'test') {
    const testUser = {
      id: payload.sub,
      email: payload.email || null,
      role: payload.app_role || 'user',
      status: payload.account_status || 'active',
      authRole: payload.role || 'authenticated'
    }

    if (testUser.status !== 'active') {
      return buildAuthError(403, 'ACCOUNT_DISABLED', 'Tài khoản của bạn đã bị vô hiệu hóa.')
    }

    return {
      user: testUser,
      supabase: createUserSupabaseClient(token),
      error: null
    }
  }

  const { url: supabaseUrl, anonKey: supabaseAnonKey } = getSupabaseConfig()
  if (!supabaseUrl || !supabaseAnonKey) {
    return buildAuthError(503, 'AUTH_NOT_CONFIGURED', 'Máy chủ chưa cấu hình xác thực Supabase.')
  }

  let lastFetchError = null
  const userClient = createUserSupabaseClient(token, {
    onFetchError: (err) => {
      lastFetchError = err
    }
  })
  const cacheKey = getTokenCacheKey(token)
  const cached = verifiedTokenCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) {
    if (cached.user.status !== 'active') {
      return buildAuthError(403, 'ACCOUNT_DISABLED', 'Tài khoản của bạn đã bị vô hiệu hóa.')
    }
    return { user: cached.user, supabase: userClient, error: null }
  }

  try {
    const { data: userResult, error: userError } = await userClient.auth.getUser(token)

    if (userError) {
      verifiedTokenCache.delete(cacheKey)
      return classifySupabaseAuthError(lastFetchError || userError)
    }

    const userData = userResult?.user
    if (!userData?.id) {
      return buildAuthError(401, 'INVALID_TOKEN', 'Không xác định được danh tính người dùng.')
    }

    let { data: profile, error: profileError } = await userClient
      .from('profiles')
      .select('id, email, full_name, role, status')
      .eq('id', userData.id)
      .maybeSingle()

    // Tương thích ngược nếu DB chưa áp dụng migration 20261201_auth_profiles.sql (thiếu cột email/role/status)
    const isMissingColumnError =
      profileError &&
      (profileError.code === '42703' ||
        profileError.code === 'PGRST204' ||
        /column .* does not exist/i.test(String(profileError.message || '')))

    if (isMissingColumnError) {
      const fallbackRes = await userClient
        .from('profiles')
        .select('id, full_name')
        .eq('id', userData.id)
        .maybeSingle()
      profile = fallbackRes.data
        ? { ...fallbackRes.data, email: userData.email || null, role: 'user', status: 'active' }
        : { id: userData.id, full_name: null, email: userData.email || null, role: 'user', status: 'active' }
      profileError = fallbackRes.error
    }

    if (profileError) {
      verifiedTokenCache.delete(cacheKey)
      return buildAuthError(503, 'PROFILE_CHECK_FAILED', 'Không thể kiểm tra trạng thái tài khoản người dùng.')
    }

    if (!profile || profile.status !== 'active') {
      verifiedTokenCache.delete(cacheKey)
      return buildAuthError(
        403,
        'ACCOUNT_DISABLED',
        'Tài khoản của bạn chưa kích hoạt hoặc đã bị vô hiệu hóa.'
      )
    }

    const user = {
      id: userData.id,
      email: userData.email || profile.email || payload.email || null,
      fullName: profile.full_name || null,
      role: profile.role || 'user',
      status: profile.status,
      authRole: userData.role || payload.role || 'authenticated'
    }

    if (verifiedTokenCache.size > 500) {
      verifiedTokenCache.clear()
    }
    verifiedTokenCache.set(cacheKey, {
      user,
      expiresAt: Date.now() + CACHE_TTL_MS
    })

    return { user, supabase: userClient, error: null }
  } catch (err) {
    verifiedTokenCache.delete(cacheKey)
    return classifySupabaseAuthError(err)
  }
}

async function authenticateBearerHeader(authHeader) {
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return buildAuthError(401, 'MISSING_TOKEN', 'Thiếu header Authorization Bearer token.')
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    return buildAuthError(401, 'EMPTY_TOKEN', 'Token xác thực không được để trống.')
  }

  const payload = decodeJwtPayload(token)
  if (!payload || !payload.sub) {
    return buildAuthError(401, 'MALFORMED_TOKEN', 'Token JWT không đúng định dạng.')
  }

  if (isPayloadExpired(payload)) {
    return buildAuthError(401, 'TOKEN_EXPIRED', 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
  }

  const result = await verifyWithSupabaseAuth(token, payload)
  return { ...result, token }
}

/**
 * Middleware bắt buộc đăng nhập (HTTP 401/403 thống nhất).
 * Gắn req.user, req.accessToken và req.supabase (client mang JWT của user, chịu RLS).
 */
export async function requireAuth(req, res, next) {
  const authResult = await authenticateBearerHeader(req.headers.authorization)
  if (authResult.error || !authResult.user) {
    return res.status(authResult.status || 401).json({
      success: false,
      code: authResult.code || 'UNAUTHORIZED',
      message: authResult.error || 'Chưa xác thực: Vui lòng đăng nhập để tiếp tục.'
    })
  }

  req.user = authResult.user
  req.accessToken = authResult.token
  req.supabase = authResult.supabase
  return next()
}

export function clearAuthCache() {
  verifiedTokenCache.clear()
}
