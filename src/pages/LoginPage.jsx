import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { signIn } from '@/services/authService'
import { Mail, Lock, ArrowRight, Loader2, AlertCircle, Sparkles } from 'lucide-react'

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
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-slate-900 dark:bg-brand-600 text-white flex items-center justify-center shadow-lg ring-4 ring-slate-100 dark:ring-slate-800 mb-3">
          <span className="font-display font-black text-sm tracking-tighter text-transparent bg-clip-text bg-gradient-to-tr from-brand-200 to-emerald-300">
            SW
          </span>
        </div>
        <h2 className="font-display font-black text-2xl sm:text-3xl tracking-tight text-slate-900">
          Đăng nhập vào Spend<span className="text-brand-600 dark:text-brand-500">Wise</span>
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Hệ thống quản lý chi tiêu cá nhân thông minh chuẩn Apple
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Card thiết kế Double-Bezel */}
        <div className="rounded-[2rem] bg-white/70 p-2 shadow-soft-xl ring-1 ring-slate-900/5 dark:ring-white/10 backdrop-blur-xl">
          <div className="rounded-[calc(2rem-0.5rem)] bg-white p-6 sm:p-8 border border-slate-100 shadow-sm">
            
            {errorMsg && (
              <div className="mb-5 p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/60 flex items-start gap-2.5 text-rose-700 dark:text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Địa chỉ Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ban@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-full text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Mật khẩu
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-full text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              <div className="text-right">
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  Quên mật khẩu?
                </Link>
              </div>
              
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full group py-3 px-5 rounded-full bg-slate-900 dark:bg-brand-600 text-white font-medium text-xs sm:text-sm flex items-center justify-between shadow-soft-md hover:bg-slate-800 dark:hover:bg-brand-500 active:scale-[0.98] transition-all duration-300 disabled:opacity-60 cursor-pointer"
                >
                  <span className="font-semibold">
                    {loading ? 'Đang xác thực...' : 'Đăng nhập ngay'}
                  </span>
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                    {loading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-white" />
                    )}
                  </div>
                </button>
              </div>
            </form>
            {/* Phân cách Hoặc Trải nghiệm nhanh */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200/80 dark:border-slate-700" />
              </div>
              <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                <span className="bg-white dark:bg-[#111827] px-3 text-slate-400 font-semibold">
                  Hoặc trải nghiệm nhanh
                </span>
              </div>
            </div>

            {/* Nút 1-Click Demo */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleDemoLogin()}
                disabled={loading}
                className="w-full group py-2.5 px-4 rounded-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 text-emerald-200 animate-pulse" />
                <span>⚡ Đăng nhập 1-Click tài khoản Demo</span>
              </button>
              <p className="text-center text-[11px] text-slate-400">
                Dùng sẵn tài khoản trải nghiệm <span className="font-medium text-slate-500 dark:text-slate-300">demo@spendwise.vn</span>
              </p>
            </div>
            <div className="mt-6 text-center text-xs text-slate-500">
              Chưa có tài khoản SpendWise?{' '}
              <Link to="/register" className="font-semibold text-brand-600 dark:text-brand-500 hover:text-brand-700 dark:hover:text-brand-400 hover:underline">
                Đăng ký tài khoản mới
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
export default LoginPage
