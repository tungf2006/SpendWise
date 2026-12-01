import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { resetPasswordForEmail } from '@/services/authService'
import {
  Mail,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2
} from 'lucide-react'
import { AuthShell } from '@/components/auth/AuthShell'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.localStorage.getItem('spendwise_theme') === 'dark'
    ) {
      document.documentElement.classList.add('dark')
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setErrorMessage('Vui lòng nhập địa chỉ email.')
      return
    }

    setLoading(true)
    setMessage('')
    setErrorMessage('')

    try {
      const { error } = await resetPasswordForEmail(trimmedEmail)

      if (error) throw error

      setMessage(
        'Nếu email này đã được đăng ký, hãy kiểm tra hộp thư để nhận liên kết đặt lại mật khẩu.'
      )
    } catch (error) {
      setErrorMessage(
        error.message || 'Không thể gửi yêu cầu. Vui lòng thử lại.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Quên mật khẩu"
      subtitle="Nhập địa chỉ email đã đăng ký để nhận liên kết đặt lại mật khẩu."
      footer={
        <p className="text-xs text-[#52605B] dark:text-[#90A39C]">
          Nhớ lại mật khẩu?{' '}
          <Link to="/login" className="font-semibold text-brand-700 dark:text-brand-400 hover:underline">
            Quay lại đăng nhập
          </Link>
        </p>
      }
    >
      {message && (
        <div
          role="status"
          className="mb-5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 flex items-start gap-2.5 text-emerald-700 dark:text-emerald-300 text-xs"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{message}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/60 flex items-start gap-2.5 text-rose-700 dark:text-rose-300 text-xs"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="recovery-email"
            className="block text-xs font-semibold text-[#23332E] dark:text-[#D5DFDB] mb-1.5"
          >
            Địa chỉ email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8A84]">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="recovery-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ban@example.com"
              className="w-full h-11 pl-10 pr-4 bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] rounded-xl text-sm text-[#0F1A17] dark:text-[#F1F5F3] placeholder:text-[#7B8A84] focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-600 transition-all"
            />
          </div>
        </div>

        <div className="pt-1">
          <button
            type="submit"
            disabled={loading}
            className="w-full group h-11 px-4 rounded-xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 text-white font-semibold text-sm flex items-center justify-between shadow-soft-md active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
          >
            <span>{loading ? 'Đang gửi...' : 'Gửi liên kết đặt lại'}</span>
            <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center transition-transform group-hover:translate-x-0.5">
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5 text-white" />
              )}
            </span>
          </button>
        </div>
      </form>
    </AuthShell>
  )
}
