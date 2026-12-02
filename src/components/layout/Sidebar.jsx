import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
} from 'lucide-react'
import { useAuth } from '@/context/useAuth'
import { getUserInitials } from '@/components/common/userInitials'
import { NAV_GROUPS } from './navItems'

const SIDEBAR_EXTRAS_KEY = 'spendwise_sidebar_extras_open'

export const Sidebar = ({
  collapsed = false,
  onToggleCollapse = () => {},
  dbStatus = { checking: false, connected: true },
  onOpenOnboarding = () => {},
  showInstallApp = false,
  onOpenInstallApp = () => {},
}) => {
  const { user, profile } = useAuth()
  const location = useLocation()

  const isPathInGroup = (group) =>
    group.items.some((item) =>
      item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path)
    )

  const [extrasOpen, setExtrasOpen] = useState(() => {
    const planningGroup = NAV_GROUPS.find((g) => g.collapsible)
    if (planningGroup && isPathInGroup(planningGroup)) return true
    try {
      const saved = window.localStorage.getItem(SIDEBAR_EXTRAS_KEY)
      if (saved === 'true') return true
      if (saved === 'false') return false
    } catch {
      // ignore storage errors
    }
    return false
  })

  useEffect(() => {
    const planningGroup = NAV_GROUPS.find((g) => g.collapsible)
    if (planningGroup && isPathInGroup(planningGroup)) {
      setExtrasOpen(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  const handleToggleExtras = () => {
    setExtrasOpen((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(SIDEBAR_EXTRAS_KEY, String(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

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
        {NAV_GROUPS.map((group) => {
          const isGroupExpanded = collapsed || !group.collapsible || extrasOpen
          return (
            <div key={group.id}>
              {!collapsed && (
                group.collapsible ? (
                  <button
                    type="button"
                    onClick={handleToggleExtras}
                    aria-expanded={isGroupExpanded}
                    className="w-full px-3 mb-2 flex items-center justify-between text-[11px] font-semibold text-[#64746E] dark:text-[#7D918A] hover:text-[#0F1A17] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <span>
                      {group.label} ({group.items.length})
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isGroupExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                ) : (
                  <div className="px-3 mb-2 text-[11px] font-semibold text-[#64746E] dark:text-[#7D918A]">
                    {group.label}
                  </div>
                )
              )}

              <div className={isGroupExpanded ? 'space-y-1' : 'hidden'}>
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
          )
        })}
      </nav>

      {/* Setup Guide Trigger + Install App + Profile Footer */}
      <div className="p-3 border-t border-[#0F1A17]/[0.07] dark:border-white/[0.07] space-y-2">
        {showInstallApp && (
          <button
            type="button"
            onClick={onOpenInstallApp}
            title={collapsed ? 'Cài đặt ứng dụng' : undefined}
            className={`w-full flex items-center rounded-xl border border-[#0F1A17]/[0.09] dark:border-white/[0.1] bg-[#F4F5F0] dark:bg-[#16202A] hover:bg-[#E7ECE8] dark:hover:bg-[#1D2B38] text-[#0F1A17] dark:text-[#F1F5F3] transition-colors cursor-pointer ${
              collapsed ? 'justify-center h-10 px-0' : 'justify-between px-3 py-2.5'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Download className="w-4 h-4 text-brand-700 dark:text-brand-400 shrink-0" />
              {!collapsed && (
                <span className="text-xs font-semibold truncate">Cài đặt ứng dụng</span>
              )}
            </span>
            {!collapsed && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-white/90 dark:bg-[#0D131A] text-brand-700 dark:text-brand-300 border border-[#0F1A17]/[0.06] dark:border-white/[0.06]">
                App
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenOnboarding}
          title={collapsed ? 'Hướng dẫn thiết lập' : undefined}
          className={`w-full flex items-center rounded-xl border border-brand-600/20 dark:border-brand-500/30 bg-brand-50/70 dark:bg-brand-950/40 hover:bg-brand-100/80 dark:hover:bg-brand-900/50 text-brand-800 dark:text-brand-200 transition-colors cursor-pointer ${
            collapsed ? 'justify-center h-10 px-0' : 'justify-between px-3 py-2.5'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Compass className="w-4 h-4 text-brand-700 dark:text-brand-400 shrink-0" />
            {!collapsed && (
              <span className="text-xs font-semibold truncate">Hướng dẫn thiết lập</span>
            )}
          </span>
          {!collapsed && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-white/80 dark:bg-brand-900/80 text-brand-700 dark:text-brand-300">
              3 bước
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
