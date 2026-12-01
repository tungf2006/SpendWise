import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { signIn, signInWithGoogle, resendConfirmationEmail } from '@/services/authService'
import { mapAuthError } from '@/utils/authErrors'
import { getSafeRedirectPath } from '@/utils/redirectUtils'
import { SurfaceCard } from '@/components/ui/SurfaceCard'
import { FormField, TextInput } from '@/components/ui/FormControls'
import { PageTransition, TactileButton } from '@/components/ui/MotionPrimitives'
import { PasswordInput } from '@/components/auth/PasswordInput'
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton'
import {
  Mail,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'

/**
 * Trang Đăng nhập (LoginPage)
 * Phụ trách: TV1 (Trương Bích Vân) - Nhóm chức năng AUTH (UC02)
 */
export const LoginPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [showResendHint, setShowResendHint] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [infoMsg, setInfoMsg] = useState('')

  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const from = location.state?.from
  const fromPath = from
    ? `${from.pathname || '/'}${from.search || ''}${from.hash || ''}`
    : '/'
  const redirectPath = getSafeRedirectPath(
    searchParams.get('redirect') || fromPath,
    '/'
  )

  const resetSuccess = searchParams.get('reset') === 'success'
  const disabledReason = searchParams.get('reason') === 'disabled'
  const isBusy = loading || oauthLoading

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setErrorMsg('Vui lòng điền đầy đủ email và mật khẩu.')
      return
    }

    setLoading(true)
    setErrorMsg('')
    setInfoMsg('')
    setShowResendHint(false)

    try {
      const { data, error } = await signIn(email.trim(), password)
      if (error) throw error

      if (data?.user) {
        navigate(redirectPath, { replace: true })
      }
    } catch (err) {
      const code = typeof err?.code === 'string' ? err.code.toLowerCase() : ''
      const msg = typeof err?.message === 'string' ? err.message.toLowerCase() : ''
      if (code === 'email_not_confirmed' || msg.includes('email not confirmed')) {
        setShowResendHint(true)
      }
      setErrorMsg(mapAuthError(err, 'login'))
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

  const handleGoogleLogin = async () => {
    setOauthLoading(true)
    setErrorMsg('')
    setInfoMsg('')

    try {
      const { data, error } = await signInWithGoogle(redirectPath)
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
          'Không thể chuyển hướng sang trang đăng nhập Google từ khung xem trước này. Vui lòng mở ứng dụng bằng trình duyệt ngoài (Chrome/Edge) hoặc dùng nút Đăng nhập 1-Click tài khoản Demo.'
        )
      }, 3500)
    } catch (err) {
      setErrorMsg(mapAuthError(err, 'oauth'))
      setOauthLoading(false)
    }
  }

  const handleResendConfirmation = async () => {
    if (!email.trim() || resending) return
    setResending(true)
    setErrorMsg('')
    setInfoMsg('')

    try {
      const { error } = await resendConfirmationEmail(email.trim())
      if (error) throw error
      setInfoMsg('Đã gửi lại email xác thực. Vui lòng kiểm tra hộp thư đến hoặc thư rác.')
      setShowResendHint(false)
    } catch (err) {
      setErrorMsg(mapAuthError(err, 'register'))
    } finally {
      setResending(false)
    }
  }

  /**
   * Đăng nhập 1-Click với tài khoản Demo chuẩn của SpendWise
   */
  const handleDemoLogin = async (
    demoEmail = 'demo@spendwise.vn',
    demoPass = '123456'
  ) => {
    setEmail(demoEmail)
    setPassword(demoPass)
    setLoading(true)
    setErrorMsg('')
    setInfoMsg('')
    setShowResendHint(false)

    try {
      const { data, error } = await signIn(demoEmail, demoPass)
      if (error) throw error

      if (data?.user) {
        navigate(redirectPath, { replace: true })
      } else {
        setErrorMsg('Không thể đăng nhập tài khoản demo.')
      }
    } catch (error) {
      setErrorMsg(mapAuthError(error, 'login'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition className="min-h-[100dvh] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans overflow-x-clip">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-[var(--sw-accent)] text-[var(--sw-on-accent)] flex items-center justify-center shadow-[var(--sw-shadow-elevated)] ring-4 ring-[var(--sw-accent-soft)] mb-3">
          <span className="font-heading font-black text-sm tracking-tighter">SW</span>
        </div>
        <h1 className="font-heading font-black text-2xl sm:text-3xl tracking-tight text-[var(--sw-text-primary)]">
          Đăng nhập vào Spend<span className="text-[var(--sw-accent)]">Wise</span>
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[var(--sw-text-muted)]">
          Hệ thống quản lý chi tiêu cá nhân thông minh &amp; tinh gọn
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <SurfaceCard variant="bezel" className="rounded-[2rem] dark:ring-white/10" innerClassName="p-6 sm:p-8">
          {resetSuccess && !errorMsg ? (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-2xl bg-[var(--sw-income-bg)] border border-[var(--sw-accent-border)] flex items-start gap-2.5 text-[var(--sw-income)] text-xs"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Đặt lại mật khẩu thành công! Vui lòng đăng nhập lại bằng mật khẩu mới.</span>
            </div>
          ) : null}

          {disabledReason && !errorMsg ? (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-2xl bg-[var(--sw-expense-bg)] border border-[var(--sw-border-hairline)] flex items-start gap-2.5 text-[var(--sw-expense)] text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Tài khoản của bạn đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên.</span>
            </div>
          ) : null}

          {infoMsg ? (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-2xl bg-[var(--sw-income-bg)] border border-[var(--sw-accent-border)] flex items-start gap-2.5 text-[var(--sw-income)] text-xs"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          ) : null}

          {errorMsg ? (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-2xl bg-[var(--sw-expense-bg)] border border-[var(--sw-border-hairline)] space-y-2 text-[var(--sw-expense)] text-xs"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              {showResendHint && email.trim() ? (
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={resending}
                  className="ml-6 font-semibold underline hover:opacity-80 disabled:opacity-50"
                >
                  {resending ? 'Đang gửi lại email xác thực...' : 'Gửi lại email xác thực ngay'}
                </button>
              ) : null}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-2" noValidate>
            <FormField id="login-email" label="Địa chỉ Email" required>
              <TextInput
                id="login-email"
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

            <FormField id="login-password" label="Mật khẩu" required>
              <PasswordInput
                id="login-password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isBusy}
              />
            </FormField>

            <div className="text-right pb-2">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[var(--sw-accent)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
              >
                Quên mật khẩu?
              </Link>
            </div>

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
              {loading ? 'Đang xác thực...' : 'Đăng nhập ngay'}
            </TactileButton>
          </form>

          {/* Phân cách Hoặc */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--sw-border-hairline)]" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-[var(--sw-surface-l2)] px-3 text-[var(--sw-text-muted)] font-semibold">
                Hoặc tiếp tục với
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <GoogleSignInButton
              onClick={handleGoogleLogin}
              loading={oauthLoading}
              disabled={isBusy}
            />

            <TactileButton
              type="button"
              variant="secondary"
              size="md"
              onClick={() => handleDemoLogin()}
              disabled={isBusy}
              className="w-full px-3.5 text-xs sm:text-sm border-[var(--sw-accent-border)] bg-[var(--sw-accent-soft)] text-brand-700 dark:text-brand-300 hover:bg-[var(--sw-accent)] hover:text-white dark:hover:text-[#032219]"
            >
              <Sparkles className="w-4 h-4 shrink-0 inline mr-1.5" />
              <span>Đăng nhập 1-Click tài khoản Demo</span>
            </TactileButton>
            <p className="text-center text-[11px] text-[var(--sw-text-muted)]">
              Dùng sẵn tài khoản trải nghiệm{' '}
              <span className="font-medium text-[var(--sw-text-secondary)]">demo@spendwise.vn</span>
            </p>
          </div>

          <div className="mt-6 text-center text-xs text-[var(--sw-text-muted)]">
            Chưa có tài khoản SpendWise?{' '}
            <Link
              to="/register"
              className="font-semibold text-[var(--sw-accent)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
            >
              Đăng ký tài khoản mới
            </Link>
          </div>
        </SurfaceCard>
      </div>
    </PageTransition>
  )
}

export default LoginPage
