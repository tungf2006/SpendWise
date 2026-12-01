import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '@/context/useAuth'
import { getUserInitials } from '@/components/common/userInitials'
import { NAV_GROUPS } from './navItems'

export const Sidebar = ({
  collapsed = false,
  onToggleCollapse = () => {},
  dbStatus = { checking: false, connected: true },
  onOpenAiChat = () => {},
}) => {
  const { user, profile } = useAuth()
  const location = useLocation()

  const rawName = profile?.full_name || user?.user_metadata?.full_name || ''
  const displayName = rawName.trim() || user?.email?.split('@')[0] || 'Người dùng'
  const initials = getUserInitials(rawName, user?.email, 'SW')

  const isActivePath = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <aside
      aria-label="Thanh điều hướng chính"
      className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-white/95 dark:bg-[#0D131A]/95 border-r border-[#0F1A17]/[0.08] dark:border-white/[0.08] transition-[width] duration-200 ease-apple z-30 ${
        collapsed ? 'w-[76px]' : 'w-[248px]'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`h-16 flex items-center border-b border-[#0F1A17]/[0.07] dark:border-white/[0.07] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link
          to="/"
          className="flex items-center gap-2.5 group min-w-0"
          title="SpendWise"
        >
          <div className="w-9 h-9 rounded-xl bg-[#07221B] dark:bg-brand-600 flex items-center justify-center text-white shadow-sm ring-1 ring-brand-500/30 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="w-5 h-5 text-brand-300 dark:text-white"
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
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-display font-bold text-[17px] tracking-tight text-[#0F1A17] dark:text-[#F1F5F3] block leading-none">
                SpendWise
              </span>
              <span className="text-[11px] text-[#52605B] dark:text-[#90A39C] block mt-0.5 truncate">
                Quản lý tài chính
              </span>
            </div>
          )}
        </Link>

        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Thu gọn thanh điều hướng"
            title="Thu gọn thanh điều hướng"
            className="w-8 h-8 rounded-lg text-[#52605B] dark:text-[#90A39C] hover:text-[#0F1A17] dark:hover:text-white hover:bg-[#ECEEE8] dark:hover:bg-[#16202A] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <div className="px-3 pt-3 flex justify-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Mở rộng thanh điều hướng"
            title="Mở rộng thanh điều hướng"
            className="w-10 h-9 rounded-xl text-[#52605B] dark:text-[#90A39C] hover:text-[#0F1A17] dark:hover:text-white hover:bg-[#ECEEE8] dark:hover:bg-[#16202A] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-none">
        {NAV_GROUPS.map((group) => (
          <div key={group.id}>
            {!collapsed && (
              <div className="px-3 mb-2 text-[11px] font-semibold text-[#64746E] dark:text-[#7D918A]">
                {group.label}
              </div>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = isActivePath(item.path)
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    title={collapsed ? item.label : undefined}
                    className={`group relative flex items-center rounded-xl transition-all duration-150 ${
                      collapsed ? 'justify-center h-11 px-0' : 'gap-3 px-3 py-2.5'
                    } ${
                      isActive
                        ? 'bg-[#07221B] dark:bg-brand-600 text-white shadow-soft-sm font-semibold'
                        : 'text-[#3F4E49] dark:text-[#B6C5BF] hover:bg-[#ECEEE8]/80 dark:hover:bg-[#16202A] hover:text-[#0F1A17] dark:hover:text-white font-medium'
                    }`}
                  >
                    {isActive && !collapsed && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-brand-400 dark:bg-white/90"
                      />
                    )}
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                        isActive
                          ? 'text-brand-300 dark:text-white'
                          : 'text-[#64746E] dark:text-[#82968F] group-hover:text-[#0B6E57] dark:group-hover:text-brand-400'
                      }`}
                    />
                    {!collapsed && (
                      <span className="text-[13.5px] leading-none truncate">{item.label}</span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* AI Quick Access + Profile Footer */}
      <div className="p-3 border-t border-[#0F1A17]/[0.07] dark:border-white/[0.07] space-y-2">
        <button
          type="button"
          onClick={onOpenAiChat}
          title={collapsed ? 'Trợ lý AI Gemini' : undefined}
          className={`w-full flex items-center rounded-xl border border-brand-600/20 dark:border-brand-500/30 bg-brand-50/80 dark:bg-brand-950/50 hover:bg-brand-100/80 dark:hover:bg-brand-900/50 text-brand-800 dark:text-brand-200 transition-colors cursor-pointer ${
            collapsed ? 'justify-center h-10 px-0' : 'justify-between px-3 py-2.5'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-brass-600 dark:text-brass-400 shrink-0" />
            {!collapsed && (
              <span className="text-xs font-semibold truncate">Hỏi Trợ lý Gemini</span>
            )}
          </span>
          {!collapsed && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-white/80 dark:bg-brand-900/80 text-brand-700 dark:text-brand-300">
              AI
            </span>
          )}
        </button>

        <Link
          to="/profile"
          title={collapsed ? displayName : undefined}
          className={`flex items-center rounded-xl hover:bg-[#ECEEE8]/80 dark:hover:bg-[#16202A] transition-colors ${
            collapsed ? 'justify-center p-1.5' : 'gap-2.5 p-2'
          } ${
            location.pathname.startsWith('/profile')
              ? 'bg-[#ECEEE8] dark:bg-[#16202A]'
              : ''
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-[#07221B] dark:bg-brand-600 text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
            {initials}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[#0F1A17] dark:text-[#F1F5F3] truncate">
                {displayName}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#52605B] dark:text-[#90A39C]">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    dbStatus.checking
                      ? 'bg-slate-400 animate-pulse'
                      : dbStatus.connected
                        ? 'bg-brand-500'
                        : 'bg-rose-500'
                  }`}
                />
                <span className="truncate">
                  {dbStatus.checking
                    ? 'Đang đồng bộ...'
                    : dbStatus.connected
                      ? 'Đã kết nối dữ liệu'
                      : 'Mất kết nối'}
                </span>
              </div>
            </div>
          )}
        </Link>
      </div>
    </aside>
  )
}

export default Sidebar
