import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signUp } from '@/services/authService'
import { Mail, Lock, User, ArrowRight, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { AuthShell } from '@/components/auth/AuthShell'

/**
 * Trang Đăng ký (RegisterPage)
 * Phụ trách: TV1 (Trương Bích Vân) - Nhóm chức năng AUTH (UC01)
 */
export const RegisterPage = () => {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const navigate = useNavigate()
  const redirectTimer = useRef(null)

  useEffect(() => {
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current)
      }
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password || !fullName.trim()) {
      setErrorMsg('Vui lòng điền đầy đủ họ tên, email và mật khẩu')
      return
    }

    if (password.length < 6) {
      setErrorMsg('Mật khẩu phải chứa ít nhất 6 ký tự')
      return
    }

    setLoading(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      const { data, error } = await signUp(
        email.trim(),
        password,
        fullName.trim()
      )
      if (error) throw error

      if (data?.session) {
        setSuccessMsg('Đăng ký tài khoản thành công! Đang chuyển hướng vào hệ thống...')
        redirectTimer.current = setTimeout(() => {
          navigate('/', { replace: true })
        }, 1200)
      } else {
        setSuccessMsg('Đăng ký tài khoản thành công! Supabase đã gửi email xác nhận. Vui lòng kiểm tra hộp thư kích hoạt (hoặc tắt "Confirm email" trong Supabase để đăng nhập ngay).')
        redirectTimer.current = setTimeout(() => {
          navigate('/login', { replace: true })
        }, 3000)
      }
    } catch (err) {
      setErrorMsg(err.message || 'Đăng ký không thành công. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Tạo tài khoản mới"
      subtitle="Thiết lập không gian theo dõi thu chi và ngân sách chỉ trong 30 giây."
      footer={
        <p className="text-xs text-[#52605B] dark:text-[#90A39C]">
          Đã có tài khoản SpendWise?{' '}
          <Link to="/login" className="font-semibold text-brand-700 dark:text-brand-400 hover:underline">
            Đăng nhập ngay
          </Link>
        </p>
      }
    >
      {errorMsg && (
        <div role="alert" className="mb-5 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/60 flex items-start gap-2.5 text-rose-700 dark:text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div role="status" className="mb-5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 flex items-start gap-2.5 text-emerald-700 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reg-fullname" className="block text-xs font-semibold text-[#23332E] dark:text-[#D5DFDB] mb-1.5">
            Họ và tên
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8A84]">
              <User className="w-4 h-4" />
            </div>
            <input
              id="reg-fullname"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn A"
              className="w-full h-11 pl-10 pr-4 bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] rounded-xl text-sm text-[#0F1A17] dark:text-[#F1F5F3] placeholder:text-[#7B8A84] focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-600 transition-all"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-semibold text-[#23332E] dark:text-[#D5DFDB] mb-1.5">
            Địa chỉ email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8A84]">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              className="w-full h-11 pl-10 pr-4 bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] rounded-xl text-sm text-[#0F1A17] dark:text-[#F1F5F3] placeholder:text-[#7B8A84] focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-600 transition-all"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-xs font-semibold text-[#23332E] dark:text-[#D5DFDB] mb-1.5">
            Mật khẩu
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8A84]">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="reg-password"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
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
            <span>{loading ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}</span>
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
export default RegisterPage
