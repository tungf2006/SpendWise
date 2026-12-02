import { supabase } from '@/lib/supabaseClient'
import { savePostAuthRedirect } from '@/utils/redirectUtils'

/**
 * Service xác thực người dùng và quản lý hồ sơ cá nhân
 * Phụ trách: TV1 (Trương Bích Vân) - Nhóm chức năng AUTH (UC01 - UC05)
 */

export function getSiteUrl() {
  const envSiteUrl = import.meta.env?.VITE_SITE_URL
  if (typeof envSiteUrl === 'string' && envSiteUrl.trim()) {
    return envSiteUrl.trim().replace(/\/+$/, '')
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '')
  }
  return 'http://localhost:5173'
}

/**
 * Đăng ký tài khoản mới bằng Email và Mật khẩu (UC01)
 * @param {string} email
 * @param {string} password
 * @param {string} fullName
 * @returns {Promise<{ data: any, error: any }>}
 */
export async function signUp(email, password, fullName = '') {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
        emailRedirectTo: `${getSiteUrl()}/auth/callback`,
      },
    })
    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Gửi lại email xác thực đăng ký (UC01)
 * @param {string} email
 */
export async function resendConfirmationEmail(email) {
  try {
    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${getSiteUrl()}/auth/callback`,
      },
    })
    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Đăng nhập bằng Email và Mật khẩu (UC02)
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ data: any, error: any }>}
 */
export async function signIn(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Đăng nhập nhanh bằng Google OAuth (PKCE)
 * @param {string} [redirectPath]
 */
export async function signInWithGoogle(redirectPath = '/') {
  try {
    savePostAuthRedirect(redirectPath)
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${getSiteUrl()}/auth/callback`,
      },
    })
    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Đổi PKCE code lấy session tại /auth/callback
 * @param {string} code
 */
export async function exchangeCodeForSession(code) {
  try {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Xác thực token_hash từ link email Supabase (signup / recovery / email_change)
 */
export async function verifyOtpTokenHash({ tokenHash, type }) {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    })
    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Đăng xuất khỏi hệ thống (UC03)
 * @param {{ scope?: 'local' | 'global' | 'others' }} [options]
 * @returns {Promise<{ error: any }>}
 */
export async function signOut(options = {}) {
  try {
    const scope = options?.scope || 'local'
    const { error } = await supabase.auth.signOut({ scope })
    return { error }
  } catch (err) {
    return { error: err }
  }
}

/**
 * Yêu cầu gửi email đặt lại mật khẩu (UC04)
 * @param {string} email
 * @returns {Promise<{ data: any, error: any }>}
 */
export async function resetPasswordForEmail(email) {
  try {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${getSiteUrl()}/reset-password`,
    })
    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Lấy thông tin hồ sơ người dùng hiện tại (UC05)
 * @param {string} userId
 * @returns {Promise<{ data: any, error: any }>}
 */
export async function getProfile(userId) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Cập nhật thông tin hồ sơ người dùng (UC05)
 * Chỉ dùng UPDATE vì client không có quyền INSERT trên public.profiles và không thể sửa role/status.
 * @param {string} userId
 * @param {{ full_name?: string, avatar_url?: string, default_bank_bin?: string, default_bank_account?: string }} profileData
 * @returns {Promise<{ data: any, error: any }>}
 */
export async function updateProfile(userId, profileData) {
  try {
    const allowedFields = [
      'full_name',
      'avatar_url',
      'default_bank_bin',
      'default_bank_account',
      'onboarding_completed_at',
    ]

    const safeData = {}

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(profileData, field)) {
        safeData[field] = profileData[field]
      }
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(safeData)
      .eq('id', userId)
      .select()
      .single()

    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Đánh dấu người dùng đã hoàn tất hoặc bỏ qua hướng dẫn thiết lập lần đầu (đồng bộ đa thiết bị)
 * @param {string} userId
 * @returns {Promise<{ data: any, error: any }>}
 */
export async function completeUserOnboarding(userId) {
  if (!userId) {
    return { data: null, error: new Error('Thiếu mã người dùng để lưu trạng thái hướng dẫn') }
  }
  return updateProfile(userId, {
    onboarding_completed_at: new Date().toISOString(),
  })
}

/**
 * Cập nhật mật khẩu mới cho người dùng đang có phiên hợp lệ (UC04)
 */
export async function updatePassword(newPassword) {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Lấy danh sách phương thức đăng nhập đã liên kết của người dùng hiện tại
 */
export async function getUserIdentities() {
  try {
    const { data, error } = await supabase.auth.getUserIdentities()
    return { data: data?.identities || [], error }
  } catch (err) {
    return { data: [], error: err }
  }
}

/**
 * Liên kết thêm tài khoản Google vào người dùng đang đăng nhập
 */
export async function linkGoogleIdentity() {
  try {
    savePostAuthRedirect('/settings/security')
    const { data, error } = await supabase.auth.linkIdentity({
      provider: 'google',
      options: {
        redirectTo: `${getSiteUrl()}/auth/callback`,
      },
    })
    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}

/**
 * Hủy liên kết một identity (yêu cầu còn ít nhất 2 identity)
 */
export async function unlinkUserIdentity(identity) {
  try {
    const { data, error } = await supabase.auth.unlinkIdentity(identity)
    return { data, error }
  } catch (err) {
    return { data: null, error: err }
  }
}
