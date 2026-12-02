import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/useAuth'
import {
  exchangeCodeForSession,
  verifyOtpTokenHash,
  updatePassword,
  signOut,
} from '@/services/authService'
import { mapAuthError } from '@/utils/authErrors'
import { validatePasswordPolicy } from '@/utils/passwordStrength'
import { SurfaceCard } from '@/components/ui/SurfaceCard'
import { FormField } from '@/components/ui/FormControls'
import { PageTransition, TactileButton } from '@/components/ui/MotionPrimitives'
import { PasswordInput } from '@/components/auth/PasswordInput'
import { PasswordStrengthMeter } from '@/components/auth/PasswordStrengthMeter'
import {
  KeyRound,
  ArrowRight,
  Loader2,
  AlertCircle,
} from 'lucide-react'

const EXPIRED_LINK_MESSAGE =
  'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu liên kết mới.'

export default function ResetPasswordPage() {
  const { isRecovery } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(() => !isRecovery)
  const [errorMessage, setErrorMessage] = useState('')
  const [recoveryReady, setRecoveryReady] = useState(false)
  const mountedRef = useRef(false)
  const handledUrlRef = useRef(false)
  const hasRecoveredRef = useRef(false)
  const recoveryOutcomeRef = useRef(null)

  const effectiveRecoveryReady = recoveryReady || isRecovery
  const effectiveVerifying = verifying && !isRecovery

  useEffect(() => {
    mountedRef.current = true

    if (recoveryOutcomeRef.current) {
      const outcome = recoveryOutcomeRef.current
      if (outcome.ready) {
        setRecoveryReady(true)
        setErrorMessage('')
      } else {
        setRecoveryReady(false)
        setErrorMessage(outcome.errorMessage)
      }
      setVerifying(false)
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (!mountedRef.current) return
      if (event === 'PASSWORD_RECOVERY') {
        hasRecoveredRef.current = true
        recoveryOutcomeRef.current = { ready: true, errorMessage: '' }
        setRecoveryReady(true)
        setErrorMessage('')
        setVerifying(false)
      } else if (event === 'SIGNED_OUT') {
        hasRecoveredRef.current = false
        setRecoveryReady(false)
      }
    })

    return () => {
      mountedRef.current = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (handledUrlRef.current) return undefined
    handledUrlRef.current = true

    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const searchParams = new URLSearchParams(window.location.search)
    const rawUrlError =
      hashParams.get('error_description') ||
      searchParams.get('error_description') ||
      hashParams.get('error') ||
      searchParams.get('error')

    const code = searchParams.get('code')
    const tokenHash = searchParams.get('token_hash')
    const type = searchParams.get('type') || hashParams.get('type')
    const hasHashToken = Boolean(hashParams.get('access_token')) && type === 'recovery'
    const hasRecoveryCredential =
      Boolean(code) || (Boolean(tokenHash) && type === 'recovery') || hasHashToken
    const hasUrlErrorOnly = Boolean(rawUrlError) && !hasRecoveryCredential

    const markRecoveryReady = () => {
      hasRecoveredRef.current = true
      recoveryOutcomeRef.current = { ready: true, errorMessage: '' }
      if (!mountedRef.current) return
      setRecoveryReady(true)
      setErrorMessage('')
      setVerifying(false)
    }

    const markRecoveryFailed = (message = EXPIRED_LINK_MESSAGE) => {
      if (hasRecoveredRef.current) return
      recoveryOutcomeRef.current = { ready: false, errorMessage: message }
      if (!mountedRef.current) return
      setRecoveryReady(false)
      setErrorMessage(message)
      setVerifying(false)
    }

    const cleanUrlWithoutParams = (...keysToRemove) => {
      const cleanSearch = new URLSearchParams(window.location.search)
      for (const key of keysToRemove) {
        cleanSearch.delete(key)
      }
      const searchString = cleanSearch.toString()
      const cleanUrl = `${window.location.pathname}${
        searchString ? `?${searchString}` : ''
      }`
      window.history.replaceState(window.history.state, '', cleanUrl)
    }

    const resolveRecoverySession = async () => {
      try {
        if (hasUrlErrorOnly) {
          markRecoveryFailed(EXPIRED_LINK_MESSAGE)
          return
        }

        if (isRecovery) {
          markRecoveryReady()
          return
        }

        if (code) {
          const { data: sessionData } = await supabase.auth.getSession()
          if (sessionData?.session) {
            cleanUrlWithoutParams('code')
            markRecoveryReady()
            return
          }

          const { data: exchangeData, error: exchangeError } =
            await exchangeCodeForSession(code)
          if (!exchangeError && exchangeData?.session) {
            cleanUrlWithoutParams('code')
            markRecoveryReady()
            return
          }
          markRecoveryFailed(EXPIRED_LINK_MESSAGE)
          return
        }

        if (tokenHash && type === 'recovery') {
          const { data: otpData, error: otpError } = await verifyOtpTokenHash({
            tokenHash,
            type: 'recovery',
          })
          if (!otpError && otpData?.session) {
            cleanUrlWithoutParams('token_hash', 'type')
            markRecoveryReady()
            return
          }
          markRecoveryFailed(EXPIRED_LINK_MESSAGE)
          return
        }

        if (hasHashToken) {
          const { data: sessionData } = await supabase.auth.getSession()
          if (sessionData?.session) {
            cleanUrlWithoutParams()
            markRecoveryReady()
            return
          }
        }

        markRecoveryFailed(EXPIRED_LINK_MESSAGE)
      } catch {
        markRecoveryFailed(EXPIRED_LINK_MESSAGE)
      }
    }

    void resolveRecoverySession()
    return undefined
  }, [isRecovery])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    if (!effectiveRecoveryReady) {
      setErrorMessage('Vui lòng mở liên kết đặt lại mật khẩu mới nhất từ email.')
      return
    }

    const policy = validatePasswordPolicy(password)
    if (!policy.valid) {
      setErrorMessage(policy.message)
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp.')
      return
    }

    setLoading(true)

    try {
      const { error } = await updatePassword(password)
      if (error) throw error

      // Đăng xuất khỏi mọi thiết bị sau khi đặt lại mật khẩu để vô hiệu hóa phiên cũ
      await signOut({ scope: 'global' })
      setPassword('')
      setConfirmPassword('')
      navigate('/login?reset=success', { replace: true })
    } catch (error) {
      setErrorMessage(mapAuthError(error, 'reset'))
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
          Đặt lại mật khẩu Spend<span className="text-[var(--sw-accent)]">Wise</span>
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[var(--sw-text-muted)]">
          Thiết lập mật khẩu mới để bảo vệ tài khoản của bạn
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <SurfaceCard variant="bezel" className="rounded-[2rem] dark:ring-white/10" innerClassName="p-6 sm:p-8">
          {effectiveVerifying ? (
            <div className="py-8 text-center space-y-3" role="status">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--sw-accent)] mx-auto" />
              <p className="text-xs sm:text-sm font-medium text-[var(--sw-text-muted)]">
                Đang xác thực liên kết đặt lại mật khẩu...
              </p>
            </div>
          ) : !effectiveRecoveryReady ? (
            <div className="space-y-5">
              <div
                role="alert"
                className="p-3.5 rounded-2xl bg-[var(--sw-expense-bg)] border border-[var(--sw-border-hairline)] flex items-start gap-2.5 text-[var(--sw-expense)] text-xs sm:text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage || EXPIRED_LINK_MESSAGE}</span>
              </div>

              <Link
                to="/forgot-password"
                className="w-full min-h-[48px] group py-3 px-5 rounded-full bg-[var(--sw-accent)] hover:bg-[var(--sw-accent-hover)] text-[var(--sw-on-accent)] font-medium text-xs sm:text-sm flex items-center justify-between shadow-[var(--sw-shadow-card)] active:scale-[0.98] transition-[background-color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] focus-visible:ring-offset-2"
              >
                <span className="font-semibold">Yêu cầu liên kết mới</span>
                <div className="w-7 h-7 rounded-full bg-black/15 flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>

              <div className="text-center text-xs text-[var(--sw-text-muted)]">
                Nhớ lại mật khẩu?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[var(--sw-accent)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
                >
                  Quay lại đăng nhập
                </Link>
              </div>
            </div>
          ) : (
            <>
              {errorMessage ? (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-2xl bg-[var(--sw-expense-bg)] border border-[var(--sw-border-hairline)] flex items-start gap-2.5 text-[var(--sw-expense)] text-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-2" noValidate>
                <FormField id="new-password" label="Mật khẩu mới" required>
                  <PasswordInput
                    id="new-password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Tối thiểu 8 ký tự"
                    disabled={loading}
                  />
                </FormField>

                <PasswordStrengthMeter password={password} />

                <FormField id="confirm-password" label="Xác nhận mật khẩu mới" required>
                  <PasswordInput
                    id="confirm-password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                    disabled={loading}
                    leftIcon={<KeyRound className="w-4 h-4" />}
                  />
                </FormField>

                <div className="pt-2">
                  <TactileButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading}
                    disabled={loading}
                    className="w-full justify-between"
                    trailingIcon={
                      loading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5" />
                      )
                    }
                  >
                    {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                  </TactileButton>
                </div>
              </form>

              <div className="mt-6 flex items-center justify-between text-xs text-[var(--sw-text-muted)]">
                <Link
                  to="/forgot-password"
                  className="font-semibold text-[var(--sw-accent)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
                >
                  Yêu cầu liên kết mới
                </Link>
                <Link
                  to="/login"
                  className="font-semibold text-[var(--sw-accent)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
                >
                  Quay lại đăng nhập
                </Link>
              </div>
            </>
          )}
        </SurfaceCard>
      </div>
    </PageTransition>
  )
}
