import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  signUp,
  signInWithGoogle,
  resendConfirmationEmail,
} from '@/services/authService'
import { mapAuthError } from '@/utils/authErrors'
import { validatePasswordPolicy } from '@/utils/passwordStrength'
import { SurfaceCard } from '@/components/ui/SurfaceCard'
import { FormField, TextInput } from '@/components/ui/FormControls'
import { PageTransition, TactileButton } from '@/components/ui/MotionPrimitives'
import { PasswordInput } from '@/components/auth/PasswordInput'
import { PasswordStrengthMeter } from '@/components/auth/PasswordStrengthMeter'
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton'
import {
  Mail,
  User,
  KeyRound,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MailCheck,
  RefreshCw,
} from 'lucide-react'

const RESEND_COOLDOWN_SECONDS = 60

/**
 * Trang Đăng ký (RegisterPage)
 * Phụ trách: TV1 (Trương Bích Vân) - Nhóm chức năng AUTH (UC01)
 */
export const RegisterPage = () => {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Trạng thái sau khi đăng ký cần xác thực email
  const [pendingEmail, setPendingEmail] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const [resending, setResending] = useState(false)
  const [resendStatus, setResendStatus] = useState({ type: '', text: '' })

  const navigate = useNavigate()
  const isBusy = loading || oauthLoading

  useEffect(() => {
    if (resendCooldown <= 0) return undefined
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setErrorMsg('Vui lòng điền đầy đủ họ tên, email, mật khẩu và xác nhận mật khẩu.')
      return
    }

    const policy = validatePasswordPolicy(password)
    if (!policy.valid) {
      setErrorMsg(policy.message)
      return
    }

    if (password !== confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không khớp.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await signUp(trimmedEmail, password, trimmedName)
      if (error) throw error

      if (data?.session) {
        navigate('/', { replace: true })
        return
      }

      setPendingEmail(trimmedEmail)
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setResendStatus({ type: '', text: '' })
    } catch (err) {
      setErrorMsg(mapAuthError(err, 'register'))
    } finally {
      setLoading(false)
    }
  }

  const oauthFallbackTimerRef = useRef(null)

  useEffect(() => {
    const handlePageShow = () => {
      if (oauthFallbackTimerRef.current) {
        window.clearTimeout(oauthFallbackTimerRef.current)
        oauthFallbackTimerRef.current = null
      }
      setOauthLoading(false)
    }
    window.addEventListener('pageshow', handlePageShow)
    return () => {
      window.removeEventListener('pageshow', handlePageShow)
      if (oauthFallbackTimerRef.current) {
        window.clearTimeout(oauthFallbackTimerRef.current)
      }
    }
  }, [])

  const handleGoogleRegister = async () => {
    setOauthLoading(true)
    setErrorMsg('')

    try {
      const { data, error } = await signInWithGoogle('/')
      if (error) throw error

      const isEmbeddedPreview = (() => {
        try {
          return window.self !== window.top || window.location.protocol === 'about:'
        } catch {
          return true
        }
      })()

      if (isEmbeddedPreview && data?.url) {
        window.open(data.url, '_blank', 'noopener,noreferrer')
      }

      if (oauthFallbackTimerRef.current) {
        window.clearTimeout(oauthFallbackTimerRef.current)
      }
      oauthFallbackTimerRef.current = window.setTimeout(() => {
        setOauthLoading(false)
        setErrorMsg(
          'Không thể chuyển hướng sang Google từ khung xem trước này. Vui lòng mở ứng dụng bằng trình duyệt ngoài (Chrome/Edge) để đăng ký với Google.'
        )
      }, 3500)
    } catch (err) {
      setErrorMsg(mapAuthError(err, 'oauth'))
      setOauthLoading(false)
    }
  }

  const handleResend = async () => {
    if (!pendingEmail || resendCooldown > 0 || resending) return
    setResending(true)
    setResendStatus({ type: '', text: '' })

    try {
      const { error } = await resendConfirmationEmail(pendingEmail)
      if (error) throw error
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setResendStatus({
        type: 'success',
        text: 'Đã gửi lại email xác thực. Vui lòng kiểm tra hộp thư đến hoặc thư rác.',
      })
    } catch (err) {
      setResendStatus({
        type: 'error',
        text: mapAuthError(err, 'register'),
      })
    } finally {
      setResending(false)
    }
  }

  return (
    <PageTransition className="min-h-[100dvh] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans overflow-x-clip">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-[var(--sw-accent)] text-[var(--sw-on-accent)] flex items-center justify-center shadow-[var(--sw-shadow-elevated)] ring-4 ring-[var(--sw-accent-soft)] mb-3">
          <span className="font-heading font-black text-sm tracking-tighter">SW</span>
        </div>
        <h1 className="font-heading font-black text-2xl sm:text-3xl tracking-tight text-[var(--sw-text-primary)]">
          {pendingEmail ? (
            <>Kiểm tra email của bạn</>
          ) : (
            <>
              Tạo tài khoản Spend<span className="text-[var(--sw-accent)]">Wise</span>
            </>
          )}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[var(--sw-text-muted)]">
          {pendingEmail
            ? 'Hoàn tất bước xác thực để kích hoạt tài khoản'
            : 'Bắt đầu hành trình tự do tài chính cùng trợ lý AI cá nhân'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <SurfaceCard variant="bezel" innerClassName="p-6 sm:p-8">
          {pendingEmail ? (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--sw-accent-soft)] border border-[var(--sw-accent-border)] text-[var(--sw-accent)] flex items-center justify-center">
                <MailCheck className="w-7 h-7" />
              </div>

              <div className="space-y-2 text-xs sm:text-sm text-[var(--sw-text-secondary)]">
                <p>
                  Chúng tôi đã gửi liên kết xác thực tới địa chỉ{' '}
                  <span className="font-semibold text-[var(--sw-text-primary)] break-all">
                    {pendingEmail}
                  </span>
                  .
                </p>
                <p className="text-xs text-[var(--sw-text-muted)]">
                  Vui lòng mở hộp thư (hoặc thư mục Spam/Quảng cáo) và bấm vào liên kết để kích hoạt tài khoản.
                </p>
              </div>

              {resendStatus.text ? (
                <div
                  role={resendStatus.type === 'error' ? 'alert' : 'status'}
                  className={`p-3.5 rounded-2xl border flex items-start gap-2.5 text-left text-xs ${
                    resendStatus.type === 'success'
                      ? 'bg-[var(--sw-income-bg)] border-[var(--sw-accent-border)] text-[var(--sw-income)]'
                      : 'bg-[var(--sw-expense-bg)] border-[var(--sw-border-hairline)] text-[var(--sw-expense)]'
                  }`}
                >
                  {resendStatus.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{resendStatus.text}</span>
                </div>
              ) : null}

              <TactileButton
                type="button"
                variant="secondary"
                size="md"
                onClick={handleResend}
                disabled={resendCooldown > 0 || resending}
                className="w-full justify-center"
              >
                <span className="inline-flex items-center gap-2">
                  {resending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  <span>
                    {resending
                      ? 'Đang gửi lại...'
                      : resendCooldown > 0
                        ? `Gửi lại sau ${resendCooldown}s`
                        : 'Gửi lại email xác thực'}
                  </span>
                </span>
              </TactileButton>

              <div className="pt-2 text-xs text-[var(--sw-text-muted)]">
                Đã xác thực xong?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[var(--sw-accent)] hover:underline"
                >
                  Đến trang đăng nhập
                </Link>
              </div>
            </div>
          ) : (
            <>
              {errorMsg ? (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-2xl bg-[var(--sw-expense-bg)] border border-[var(--sw-border-hairline)] flex items-start gap-2.5 text-[var(--sw-expense)] text-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-2" noValidate>
                <FormField id="register-name" label="Họ và tên" required>
                  <TextInput
                    id="register-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    disabled={isBusy}
                    leftIcon={<User className="w-4 h-4" />}
                  />
                </FormField>

                <FormField id="register-email" label="Địa chỉ Email" required>
                  <TextInput
                    id="register-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ban@example.com"
                    disabled={isBusy}
                    leftIcon={<Mail className="w-4 h-4" />}
                  />
                </FormField>

                <FormField id="register-password" label="Mật khẩu" required>
                  <PasswordInput
                    id="register-password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 8 ký tự"
                    disabled={isBusy}
                  />
                </FormField>

                <PasswordStrengthMeter password={password} />

                <FormField id="register-confirm-password" label="Xác nhận mật khẩu" required>
                  <PasswordInput
                    id="register-confirm-password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu"
                    disabled={isBusy}
                    leftIcon={<KeyRound className="w-4 h-4" />}
                  />
                </FormField>

                <div className="pt-2">
                  <TactileButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading}
                    disabled={isBusy}
                    className="w-full justify-between"
                    trailingIcon={
                      loading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5" />
                      )
                    }
                  >
                    {loading ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}
                  </TactileButton>
                </div>
              </form>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[var(--sw-border-hairline)]" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                  <span className="bg-[var(--sw-surface-l2)] px-3 text-[var(--sw-text-muted)] font-semibold">
                    Hoặc
                  </span>
                </div>
              </div>

              <GoogleSignInButton
                onClick={handleGoogleRegister}
                loading={oauthLoading}
                disabled={isBusy}
              />

              <div className="mt-6 text-center text-xs text-[var(--sw-text-muted)]">
                Đã có tài khoản SpendWise?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[var(--sw-accent)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
                >
                  Đăng nhập tại đây
                </Link>
              </div>
            </>
          )}
        </SurfaceCard>
      </div>
    </PageTransition>
  )
}

export default RegisterPage
