import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, Sparkles, TrendingUp, Zap } from 'lucide-react'

/**
 * Khung Split-Screen Neo-Banking Editorial cho nhóm trang xác thực (Auth)
 */
export const AuthShell = ({
  title,
  subtitle,
  children,
  footer = null,
}) => {
  return (
    <div className="min-h-screen bg-[#F4F5F0] dark:bg-[#090D11] text-[#0F1A17] dark:text-[#F1F5F3] grid grid-cols-1 lg:grid-cols-12 font-sans">
      {/* Left Editorial Showcase (Desktop >= lg) */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative vault-surface text-white p-10 xl:p-14 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 vault-grid-pattern pointer-events-none" aria-hidden="true" />

        {/* Brand */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="w-5 h-5 text-brand-300">
                <path
                  d="M4 15.5C6.5 15.5 7.5 8.5 11 8.5C14.5 8.5 13.5 15.5 17 15.5C18.8 15.5 19.6 13.5 20.5 11.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="19.5" cy="7.5" r="2" fill="#F59E0B" />
              </svg>
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white">
              SpendWise
            </span>
          </Link>
          <span className="text-xs font-medium text-emerald-200/75 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            Tài chính cá nhân thông minh
          </span>
        </div>

        {/* Center Hero Preview */}
        <div className="relative z-10 my-auto py-10 max-w-lg">
          <h1 className="font-display font-bold text-3xl xl:text-[40px] leading-[1.12] tracking-tight text-white">
            Biết chính xác hôm nay bạn có thể tiêu bao nhiêu.
          </h1>
          <p className="mt-4 text-sm xl:text-[15px] text-emerald-100/75 leading-relaxed">
            Ghi chép giao dịch bằng câu tiếng Việt tự nhiên, tự động tính hạn mức Safe-to-spend theo ngày và hỏi đáp trực tiếp với Trợ lý AI Gemini.
          </p>

          {/* Live-style Financial Card Preview */}
          <div className="mt-8 rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/12 p-5 shadow-vault">
            <div className="flex items-center justify-between text-xs text-emerald-200/80 mb-3">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-brass-400" />
                Safe-to-spend hôm nay
              </span>
              <span className="px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 font-semibold text-[11px]">
                Nhịp chi an toàn
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-display font-extrabold text-3xl xl:text-4xl text-white num-tabular tracking-tight">
                385.000 ₫
              </span>
              <span className="text-xs text-emerald-200/70">/ ngày</span>
            </div>

            <div className="mt-4 h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full w-[64%] rounded-full bg-gradient-to-r from-brand-400 to-emerald-300" />
            </div>

            <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-emerald-100/70">Nhập nhanh: &quot;cafe 35k hôm qua momo&quot;</span>
              <span className="text-brand-300 font-semibold">Đã nhận diện 4/4</span>
            </div>
          </div>
        </div>

        {/* Bottom 3 Highlights */}
        <div className="relative z-10 grid grid-cols-3 gap-4 pt-6 border-t border-white/10 text-xs">
          <div className="flex items-start gap-2">
            <Zap className="w-4 h-4 text-brass-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-white">Gõ 1 dòng</div>
              <div className="text-emerald-100/65 mt-0.5">Tự tách tiền, ví, danh mục</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <TrendingUp className="w-4 h-4 text-brand-300 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-white">Kiểm soát dòng tiền</div>
              <div className="text-emerald-100/65 mt-0.5">Ngân sách 3 ngưỡng rõ ràng</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-300 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-white">Bảo mật RLS</div>
              <div className="text-emerald-100/65 mt-0.5">Dữ liệu riêng tư từng tài khoản</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="w-full max-w-[440px] mx-auto">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-[#07221B] dark:bg-brand-600 flex items-center justify-center text-white shadow-sm">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="w-5 h-5 text-brand-300 dark:text-white">
                <path
                  d="M4 15.5C6.5 15.5 7.5 8.5 11 8.5C14.5 8.5 13.5 15.5 17 15.5C18.8 15.5 19.6 13.5 20.5 11.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="19.5" cy="7.5" r="2" fill="#F59E0B" />
              </svg>
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-[#0F1A17] dark:text-[#F1F5F3]">
              SpendWise
            </span>
          </div>

          <div className="mb-6">
            <h2 className="font-display font-bold text-2xl sm:text-[28px] tracking-tight text-[#0F1A17] dark:text-[#F1F5F3]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1.5 text-sm text-[#52605B] dark:text-[#90A39C] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="rounded-[2rem] bg-white dark:bg-[#10171E] p-6 sm:p-7 border border-[#0F1A17]/[0.09] dark:border-white/[0.09] shadow-soft-md">
            {children}
          </div>

          {footer && <div className="mt-6 text-center">{footer}</div>}
        </div>
      </div>
    </div>
  )
}

export default AuthShell
