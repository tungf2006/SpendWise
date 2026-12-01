import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabaseClient'
import { exchangeCodeForSession, verifyOtpTokenHash } from '@/services/authService'
import { mapAuthError } from '@/utils/authErrors'
import { consumePostAuthRedirect, getSafeRedirectPath } from '@/utils/redirectUtils'
import { SurfaceCard } from '@/components/ui/SurfaceCard'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'

/**
 * Trang xử lý OAuth / Email Link Callback (/auth/callback)
 * - Đổi PKCE `code` lấy session (Google OAuth hoặc link xác thực email)
 * - Xác thực `token_hash` + `type` nếu email template dùng token_hash
 * - An toàn với React 19 StrictMode: dùng 1 promise duy nhất trong ref để không gọi
 *   exchangeCodeForSession 2 lần và vẫn hoàn tất điều hướng sau khi StrictMode remount.
 */
export default function AuthCallbackPage() {
  const [status, setStatus] = useState('processing') // 'processing' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('')
  const navigate = useNavigate()
  const callbackPromiseRef = useRef(null)

  useEffect(() => {
    let active = true
    let redirectTimer = null

    if (!callbackPromiseRef.current) {
      callbackPromiseRef.current = (async () => {
        const searchParams = new URLSearchParams(window.location.search)
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))

        const urlError =
          searchParams.get('error_description') ||
          hashParams.get('error_description') ||
          searchParams.get('error') ||
          hashParams.get('error')

        const code = searchParams.get('code')
        const tokenHash = searchParams.get('token_hash')
        const type = searchParams.get('type') || hashParams.get('type')
        const nextParam = searchParams.get('next')

        if (urlError && !code && !tokenHash) {
          return {
            ok: false,
            errorMessage: mapAuthError(
              { code: searchParams.get('error_code') || '', message: urlError },
              'callback'
            ),
          }
        }

        try {
          // Nếu Supabase client (detectSessionInUrl) đã tự đổi code thành session
          const { data: existing } = await supabase.auth.getSession()

          if (!existing?.session) {
            if (code) {
              const { data, error } = await exchangeCodeForSession(code)
              if (error || !data?.session) {
                throw error || new Error('Liên kết xác thực không hợp lệ hoặc đã hết hạn.')
              }
            } else if (tokenHash && type) {
              const { data, error } = await verifyOtpTokenHash({ tokenHash, type })
              if (error || !data?.session) {
                throw error || new Error('Liên kết xác thực không hợp lệ hoặc đã hết hạn.')
              }
            } else {
              throw new Error('Không tìm thấy mã xác thực hợp lệ trong đường dẫn.')
            }
          }

          // Xóa code/token_hash khỏi thanh địa chỉ để tránh lộ hoặc dùng lại khi refresh
          window.history.replaceState(window.history.state, '', window.location.pathname)

          if (type === 'recovery') {
            return { ok: true, target: '/reset-password' }
          }

          const storedTarget = consumePostAuthRedirect('/')
          const target = nextParam
            ? getSafeRedirectPath(nextParam, '/')
            : storedTarget
          return { ok: true, target }
        } catch (err) {
          return {
            ok: false,
            errorMessage:
              mapAuthError(err, 'callback') ||
              'Liên kết xác thực không hợp lệ hoặc đã hết hạn.',
          }
        }
      })()
    }

    callbackPromiseRef.current.then((result) => {
      if (!active) return
      if (result.ok) {
        setStatus('success')
        redirectTimer = setTimeout(() => {
          if (active) {
            navigate(result.target, { replace: true })
          }
        }, 300)
      } else {
        setStatus('error')
        setErrorMessage(result.errorMessage)
      }
    })

    return () => {
      active = false
      if (redirectTimer) clearTimeout(redirectTimer)
    }
  }, [navigate])

  return (
    <PageTransition className="min-h-[100dvh] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans overflow-x-clip">
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        <SurfaceCard variant="bezel" className="rounded-[2rem]" innerClassName="p-6 sm:p-8 text-center">
          {status === 'processing' ? (
            <div className="py-6 space-y-4" role="status" aria-live="polite">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--sw-accent)] mx-auto" />
              <div className="space-y-1">
                <h1 className="font-heading font-bold text-lg text-[var(--sw-text-primary)]">
                  Đang hoàn tất xác thực...
                </h1>
                <p className="text-xs text-[var(--sw-text-muted)]">
                  Vui lòng đợi trong giây lát, hệ thống đang thiết lập phiên đăng nhập an toàn.
                </p>
              </div>
            </div>
          ) : status === 'success' ? (
            <div className="py-6 space-y-4" role="status" aria-live="polite">
              <div className="w-12 h-12 mx-auto rounded-full bg-[var(--sw-income-bg)] border border-[var(--sw-accent-border)] text-[var(--sw-income)] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h1 className="font-heading font-bold text-lg text-[var(--sw-text-primary)]">
                  Xác thực thành công!
                </h1>
                <p className="text-xs text-[var(--sw-text-muted)]">
                  Đang chuyển hướng vào SpendWise...
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5 text-left">
              <div
                role="alert"
                className="p-4 rounded-2xl bg-[var(--sw-expense-bg)] border border-[var(--sw-border-hairline)] flex items-start gap-2.5 text-[var(--sw-expense)] text-xs sm:text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold mb-1">Không thể hoàn tất xác thực</p>
                  <p>{errorMessage}</p>
                </div>
              </div>

              <Link
                to="/login"
                className="w-full min-h-[48px] group py-3 px-5 rounded-full bg-[var(--sw-accent)] hover:bg-[var(--sw-accent-hover)] text-[var(--sw-on-accent)] font-medium text-xs sm:text-sm flex items-center justify-between shadow-[var(--sw-shadow-card)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
              >
                <span className="font-semibold">Quay lại trang đăng nhập</span>
                <span className="w-7 h-7 rounded-full bg-black/15 flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          )}
        </SurfaceCard>
      </div>
    </PageTransition>
  )
}
