import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { signIn } from '@/services/authService'
import { Mail, Lock, ArrowRight, Loader2, AlertCircle, Zap } from 'lucide-react'
import { AuthShell } from '@/components/auth/AuthShell'

/**
 * Trang Đăng nhập (LoginPage)
 * Phụ trách: TV1 (Trương Bích Vân) - Nhóm chức năng AUTH (UC02)
 */
export const LoginPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from

  const redirectPath = from
    ? `${from.pathname || '/'}${from.search || ''}${from.hash || ''}`
    : '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      setErrorMsg('Vui lòng điền đầy đủ email và mật khẩu')
      return
    }

    setLoading(true)
    setErrorMsg('')

    try {
      const { data, error } = await signIn(email, password)
      if (error) throw error

      if (data?.user) {
        navigate(redirectPath, { replace: true })
      }
    } catch (err) {
      if (err.code === 'email_not_confirmed') {
        setErrorMsg('Email này chưa được xác thực. Vui lòng kiểm tra hộp thư hoặc tắt "Confirm email" trong Supabase.')
      } else if (err.code === 'invalid_credentials') {
        setErrorMsg('Email hoặc mật khẩu không chính xác.')
      } else {
        setErrorMsg(err.message || 'Email hoặc mật khẩu không chính xác.')
      }
    } finally {
      setLoading(false)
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

    try {
      const { data, error } = await signIn(demoEmail, demoPass)

      if (error) throw error

      if (data?.user) {
        navigate(redirectPath, { replace: true })
      } else {
        setErrorMsg('Không thể đăng nhập tài khoản demo.')
      }
    } catch (error) {
      if (error.code === 'email_not_confirmed') {
        setErrorMsg('Tài khoản demo chưa được xác thực email.')
      } else if (error.code === 'invalid_credentials') {
        setErrorMsg('Email hoặc mật khẩu của tài khoản demo không chính xác.')
      } else {
        setErrorMsg(error.message || 'Không thể đăng nhập tài khoản demo.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Đăng nhập"
      subtitle="Quay lại bảng điều khiển tài chính cá nhân của bạn."
      footer={
        <p className="text-xs text-[#52605B] dark:text-[#90A39C]">
          Chưa có tài khoản SpendWise?{' '}
          <Link to="/register" className="font-semibold text-brand-700 dark:text-brand-400 hover:underline">
            Tạo tài khoản mới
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold text-[#23332E] dark:text-[#D5DFDB] mb-1.5">
            Địa chỉ email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8A84]">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="login-email"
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
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#23332E] dark:text-[#D5DFDB]">
              Mật khẩu
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-brand-700 dark:text-brand-400 hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8A84]">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu của bạn"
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
            <span>{loading ? 'Đang xác thực...' : 'Đăng nhập'}</span>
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

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#0F1A17]/[0.08] dark:border-white/[0.08]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white dark:bg-[#10171E] px-3 text-[#7B8A84]">
            Hoặc trải nghiệm nhanh
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => handleDemoLogin()}
          disabled={loading}
          className="w-full h-11 px-4 rounded-xl bg-brand-50 dark:bg-brand-950/60 hover:bg-brand-100 dark:hover:bg-brand-900/60 text-brand-800 dark:text-brand-200 border border-brand-600/25 dark:border-brand-500/35 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer disabled:opacity-60"
        >
          <Zap className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
          <span>Đăng nhập 1-Click tài khoản Demo</span>
        </button>
        <p className="text-center text-[11px] text-[#7B8A84]">
          Dùng sẵn tài khoản mẫu <span className="font-medium text-[#3F4E49] dark:text-[#C7D3CE]">demo@spendwise.vn</span>
        </p>
      </div>
    </AuthShell>
  )
}
export default LoginPage
