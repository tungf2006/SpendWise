import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const mockSignUp = vi.fn()
const mockSignInWithPassword = vi.fn()
const mockSignInWithOAuth = vi.fn()
const mockResend = vi.fn()
const mockExchangeCodeForSession = vi.fn()
const mockVerifyOtp = vi.fn()
const mockSignOut = vi.fn()
const mockResetPasswordForEmail = vi.fn()
const mockUpdateUser = vi.fn()
const mockGetUserIdentities = vi.fn()
const mockLinkIdentity = vi.fn()
const mockUnlinkIdentity = vi.fn()
const mockFrom = vi.fn()

vi.mock('@/lib/supabaseClient', () => ({
  supabase: {
    auth: {
      signUp: (...args) => mockSignUp(...args),
      signInWithPassword: (...args) => mockSignInWithPassword(...args),
      signInWithOAuth: (...args) => mockSignInWithOAuth(...args),
      resend: (...args) => mockResend(...args),
      exchangeCodeForSession: (...args) => mockExchangeCodeForSession(...args),
      verifyOtp: (...args) => mockVerifyOtp(...args),
      signOut: (...args) => mockSignOut(...args),
      resetPasswordForEmail: (...args) => mockResetPasswordForEmail(...args),
      updateUser: (...args) => mockUpdateUser(...args),
      getUserIdentities: (...args) => mockGetUserIdentities(...args),
      linkIdentity: (...args) => mockLinkIdentity(...args),
      unlinkIdentity: (...args) => mockUnlinkIdentity(...args),
    },
    from: (...args) => mockFrom(...args),
  },
}))

import {
  signUp,
  resendConfirmationEmail,
  signIn,
  signInWithGoogle,
  exchangeCodeForSession,
  signOut,
  resetPasswordForEmail,
  getProfile,
  updateProfile,
  updatePassword,
  getUserIdentities,
  linkGoogleIdentity,
  unlinkUserIdentity,
} from '../authService.js'
import { mapAuthError } from '@/utils/authErrors.js'
import { validatePasswordPolicy, getPasswordStrength } from '@/utils/passwordStrength.js'
import { getSafeRedirectPath } from '@/utils/redirectUtils.js'

describe('authService - UC01 to UC05 + OAuth & Security', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('window', {
      location: { origin: 'http://localhost:5173' },
      sessionStorage: {
        setItem: vi.fn(),
        getItem: vi.fn(),
        removeItem: vi.fn(),
      },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('signUp (UC01): truyền đúng email, password, metadata full_name và emailRedirectTo', async () => {
    mockSignUp.mockResolvedValue({
      data: { user: { id: 'u1', email: 'van@uth.edu.vn' } },
      error: null,
    })

    const res = await signUp('van@uth.edu.vn', 'Secret123!', 'Trương Bích Vân')
    expect(mockSignUp).toHaveBeenCalledWith({
      email: 'van@uth.edu.vn',
      password: 'Secret123!',
      options: {
        data: { full_name: 'Trương Bích Vân' },
        emailRedirectTo: 'http://localhost:5173/auth/callback',
      },
    })
    expect(res.data.user.id).toBe('u1')
    expect(res.error).toBeNull()
  })

  it('resendConfirmationEmail (UC01): gọi supabase.auth.resend đúng type signup', async () => {
    mockResend.mockResolvedValue({ data: {}, error: null })
    const res = await resendConfirmationEmail('van@uth.edu.vn')
    expect(mockResend).toHaveBeenCalledWith({
      type: 'signup',
      email: 'van@uth.edu.vn',
      options: { emailRedirectTo: 'http://localhost:5173/auth/callback' },
    })
    expect(res.error).toBeNull()
  })

  it('signIn (UC02): đăng nhập thành công và trả lỗi khi sai mật khẩu', async () => {
    mockSignInWithPassword.mockResolvedValueOnce({
      data: { session: { access_token: 'tok-123' } },
      error: null,
    })
    const ok = await signIn('van@uth.edu.vn', 'Secret123!')
    expect(ok.error).toBeNull()
    expect(ok.data.session.access_token).toBe('tok-123')

    mockSignInWithPassword.mockResolvedValueOnce({
      data: null,
      error: { code: 'invalid_credentials', message: 'Invalid login credentials' },
    })
    const fail = await signIn('van@uth.edu.vn', 'wrong')
    expect(fail.error.code).toBe('invalid_credentials')
  })

  it('signInWithGoogle & exchangeCodeForSession: khởi tạo PKCE OAuth và đổi code lấy session', async () => {
    mockSignInWithOAuth.mockResolvedValue({ data: { url: 'https://accounts.google.com/...' }, error: null })
    const oauthRes = await signInWithGoogle('/transactions')
    expect(mockSignInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'http://localhost:5173/auth/callback' },
    })
    expect(oauthRes.error).toBeNull()

    mockExchangeCodeForSession.mockResolvedValue({
      data: { session: { access_token: 'pkce-token' } },
      error: null,
    })
    const exRes = await exchangeCodeForSession('auth-code-123')
    expect(mockExchangeCodeForSession).toHaveBeenCalledWith('auth-code-123')
    expect(exRes.data.session.access_token).toBe('pkce-token')
  })

  it('signOut (UC03): hỗ trợ đăng xuất local và scope global', async () => {
    mockSignOut.mockResolvedValue({ error: null })
    const localRes = await signOut()
    expect(mockSignOut).toHaveBeenCalledWith({ scope: 'local' })
    expect(localRes.error).toBeNull()

    await signOut({ scope: 'global' })
    expect(mockSignOut).toHaveBeenCalledWith({ scope: 'global' })
  })

  it('resetPasswordForEmail & updatePassword (UC04): gửi link /reset-password và đổi mật khẩu', async () => {
    mockResetPasswordForEmail.mockResolvedValue({ data: {}, error: null })
    const resetRes = await resetPasswordForEmail('van@uth.edu.vn')
    expect(mockResetPasswordForEmail).toHaveBeenCalledWith('van@uth.edu.vn', {
      redirectTo: 'http://localhost:5173/reset-password',
    })
    expect(resetRes.error).toBeNull()

    mockUpdateUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null })
    const updRes = await updatePassword('NewPass456!')
    expect(mockUpdateUser).toHaveBeenCalledWith({ password: 'NewPass456!' })
    expect(updRes.error).toBeNull()
  })

  it('getProfile (UC05): sử dụng maybeSingle() để tránh lỗi PGRST116 khi chưa có dòng profile', async () => {
    const mockQuery = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    }
    mockFrom.mockReturnValue(mockQuery)

    const res = await getProfile('u1')
    expect(mockFrom).toHaveBeenCalledWith('profiles')
    expect(mockQuery.eq).toHaveBeenCalledWith('id', 'u1')
    expect(mockQuery.maybeSingle).toHaveBeenCalledTimes(1)
    expect(res.data).toBeNull()
    expect(res.error).toBeNull()
  })

  it('updateProfile (UC05): chỉ whitelist các trường hợp lệ và dùng update().eq() thay cho upsert()', async () => {
    const mockQuery = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: { id: 'u1', full_name: 'Nguyễn A', default_bank_bin: '970436' },
        error: null,
      }),
    }
    mockFrom.mockReturnValue(mockQuery)

    const res = await updateProfile('u1', {
      full_name: 'Nguyễn A',
      default_bank_bin: '970436',
      role: 'admin',
      status: 'disabled',
      is_superadmin: true,
    })

    const updateArg = mockQuery.update.mock.calls[0][0]
    expect(updateArg.full_name).toBe('Nguyễn A')
    expect(updateArg.default_bank_bin).toBe('970436')
    expect(updateArg.role).toBeUndefined()
    expect(updateArg.status).toBeUndefined()
    expect(updateArg.is_superadmin).toBeUndefined()
    expect(mockQuery.eq).toHaveBeenCalledWith('id', 'u1')
    expect(res.error).toBeNull()
  })

  it('Identity linking: getUserIdentities, linkGoogleIdentity, unlinkUserIdentity', async () => {
    const googleId = { identity_id: 'id-google', provider: 'google' }
    mockGetUserIdentities.mockResolvedValue({ data: { identities: [googleId] }, error: null })
    const listRes = await getUserIdentities()
    expect(listRes.data).toHaveLength(1)

    mockLinkIdentity.mockResolvedValue({ data: { url: 'https://accounts.google.com' }, error: null })
    await linkGoogleIdentity()
    expect(mockLinkIdentity).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'http://localhost:5173/auth/callback' },
    })

    mockUnlinkIdentity.mockResolvedValue({ data: {}, error: null })
    await unlinkUserIdentity(googleId)
    expect(mockUnlinkIdentity).toHaveBeenCalledWith(googleId)
  })

  it('mapAuthError, validatePasswordPolicy, getPasswordStrength và getSafeRedirectPath hoạt động chính xác', () => {
    expect(mapAuthError({ code: 'invalid_credentials' }, 'login')).toBe('Email hoặc mật khẩu không đúng.')
    expect(mapAuthError({ message: 'User not found' }, 'login')).toBe('Email hoặc mật khẩu không đúng.')
    expect(mapAuthError({ code: 'email_not_confirmed' }, 'login')).toContain('chưa được xác thực')
    expect(mapAuthError({ code: 'otp_expired' }, 'reset')).toContain('hết hạn')

    expect(validatePasswordPolicy('abc123').valid).toBe(false)
    expect(validatePasswordPolicy('Abcdef12').valid).toBe(true)
    expect(getPasswordStrength('Abcdef12!').score).toBe(4)

    expect(getSafeRedirectPath('/wallets')).toBe('/wallets')
    expect(getSafeRedirectPath('https://evil.com')).toBe('/')
    expect(getSafeRedirectPath('//evil.com')).toBe('/')
    expect(getSafeRedirectPath('/login')).toBe('/')
  })
})
