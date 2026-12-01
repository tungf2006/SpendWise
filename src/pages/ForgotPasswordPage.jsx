import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { resetPasswordForEmail } from '@/services/authService'
import { mapAuthError } from '@/utils/authErrors'
import { SurfaceCard } from '@/components/ui/SurfaceCard'
import { FormField, TextInput } from '@/components/ui/FormControls'
import { PageTransition, TactileButton } from '@/components/ui/MotionPrimitives'
import {
  Mail,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

const NEUTRAL_RECOVERY_MESSAGE =
  'Nếu email này đã được đăng ký trong hệ thống, hãy kiểm tra hộp thư đến (hoặc thư rác) để nhận liên kết đặt lại mật khẩu.'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmedEmail = email.trim()

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Vui lòng nhập địa chỉ email hợp lệ.')
      return
    }

    setLoading(true)
    setMessage('')
    setErrorMessage('')

    try {
      const { error } = await resetPasswordForEmail(trimmedEmail)

      if (error) {
        const code = typeof error.code === 'string' ? error.code.toLowerCase() : ''
        if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') {
          setErrorMessage(mapAuthError(error, 'recovery'))
          return
        }
      }

      // LUÔN hiển thị cùng một thông báo trung lập để không lộ email có tồn tại hay không
      setMessage(NEUTRAL_RECOVERY_MESSAGE)
    } catch {
      setMessage(NEUTRAL_RECOVERY_MESSAGE)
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
          Quên mật khẩu Spend<span className="text-[var(--sw-accent)]">Wise</span>
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[var(--sw-text-muted)]">
          Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <SurfaceCard variant="bezel" className="rounded-[2rem] dark:ring-white/10" innerClassName="p-6 sm:p-8">
          {message ? (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-2xl bg-[var(--sw-income-bg)] border border-[var(--sw-accent-border)] flex items-start gap-2.5 text-[var(--sw-income)] text-xs"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{message}</span>
            </div>
          ) : null}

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
            <FormField id="recovery-email" label="Địa chỉ Email" required>
              <TextInput
                id="recovery-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ban@example.com"
                disabled={loading}
                leftIcon={<Mail className="w-4 h-4" />}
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
                {loading ? 'Đang gửi...' : 'Gửi liên kết đặt lại mật khẩu'}
              </TactileButton>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-[var(--sw-text-muted)]">
            Nhớ lại mật khẩu?{' '}
            <Link
              to="/login"
              className="font-semibold text-[var(--sw-accent)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
            >
              Quay lại đăng nhập
            </Link>
          </div>
        </SurfaceCard>
      </div>
    </PageTransition>
  )
}
