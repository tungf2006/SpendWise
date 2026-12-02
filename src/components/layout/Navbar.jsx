import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Moon, Search, Sparkles, Sun } from 'lucide-react'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { useAuth } from '@/context/useAuth'
import { useTheme } from '@/context/useTheme'
import { getUserInitials } from '@/components/common/userInitials'
import { ALL_NAV_ITEMS } from './navItems'

export const Navbar = ({
  onOpenAiChat = () => {},
  onOpenQuickEntry = () => {},
}) => {
  const { user, profile } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const location = useLocation()

  const rawName = profile?.full_name || user?.user_metadata?.full_name || ''
  const displayName = rawName.trim() || user?.email?.split('@')[0] || 'Người dùng'
  const initials = getUserInitials(rawName, user?.email, 'SW')

  const currentNav =
    ALL_NAV_ITEMS.find((item) =>
      item.path === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(item.path)
    ) ||
    (location.pathname.startsWith('/settings/security')
      ? { label: 'Bảo mật tài khoản' }
      : location.pathname.startsWith('/profile')
        ? { label: 'Hồ sơ cá nhân' }
        : { label: 'SpendWise' })

  return (
    <header className="sticky top-0 z-30 pt-safe bg-[#F4F5F0]/85 dark:bg-[#090D11]/85 backdrop-blur-xl border-b border-[#0F1A17]/[0.07] dark:border-white/[0.07] transition-colors">
      <div className="h-16 max-w-[1280px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Mobile Brand or Desktop Section Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/"
            className="lg:hidden flex items-center gap-2 shrink-0"
            aria-label="SpendWise Trang chủ"
          >
            <div className="w-8 h-8 rounded-xl bg-[#07221B] dark:bg-brand-600 flex items-center justify-center text-white shadow-sm ring-1 ring-brand-500/30">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="w-4 h-4 text-brand-300 dark:text-white"
              >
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
            <span className="font-display font-bold text-base tracking-tight text-[#0F1A17] dark:text-[#F1F5F3]">
              SpendWise
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-2 min-w-0">
            <span className="text-sm font-display font-semibold text-[#0F1A17] dark:text-[#F1F5F3] truncate">
              {currentNav.label}
            </span>
          </div>
        </div>

        {/* Center: Quick Entry Command Bar Trigger (Only on sub-pages to avoid duplicating Dashboard's Quick Entry card) */}
        {location.pathname !== '/' && (
          <button
            type="button"
            onClick={onOpenQuickEntry}
            className="hidden md:flex items-center justify-between gap-3 flex-1 max-w-md h-10 px-3.5 rounded-xl bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.09] dark:border-white/[0.09] hover:border-brand-600/40 dark:hover:border-brand-500/40 text-left text-xs text-[#52605B] dark:text-[#90A39C] shadow-soft-sm transition-all cursor-pointer group"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Search className="w-3.5 h-3.5 text-[#7B8A84] group-hover:text-brand-600 dark:group-hover:text-brand-400 shrink-0 transition-colors" />
              <span className="truncate">Nhập nhanh chi tiêu (VD: ăn trưa 45k)...</span>
            </span>
            <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded-md bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] text-[10px] font-semibold text-[#52605B] dark:text-[#90A39C] shrink-0">
              Ctrl K
            </kbd>
          </button>
        )}

        {/* Right: Utility Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* AI Assistant Button */}
          <button
            type="button"
            onClick={onOpenAiChat}
            className="h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-soft-sm transition-colors cursor-pointer"
            aria-label="Mở Trợ lý AI Gemini"
          >
            <Sparkles className="w-3.5 h-3.5 text-brass-400 dark:text-amber-200 shrink-0" />
            <span className="hidden sm:inline">Trợ lý AI</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-[#10171E] hover:bg-[#ECEEE8] dark:hover:bg-[#16202A] text-[#3F4E49] dark:text-[#C7D3CE] border border-[#0F1A17]/[0.09] dark:border-white/[0.09] flex items-center justify-center transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-brass-400" />
            ) : (
              <Moon className="w-4 h-4 text-[#3F4E49]" />
            )}
          </button>

          {/* Notifications */}
          <NotificationBell />

          {/* Mobile Profile Avatar */}
          <Link
            to="/profile"
            title={displayName}
            aria-label="Hồ sơ cá nhân"
            className="lg:hidden w-9 h-9 rounded-xl bg-[#07221B] dark:bg-brand-600 text-white font-display font-bold text-xs flex items-center justify-center shadow-soft-sm shrink-0"
          >
            {initials}
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Navbar
