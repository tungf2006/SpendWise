import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  BarChart3,
  Compass,
  Download,
  LayoutDashboard,
  Menu,
  PieChart,
  QrCode,
  ReceiptText,
  Repeat,
  Sparkles,
  Tags,
  Target,
  User,
  WalletCards,
  X
} from 'lucide-react'

const MORE_ROUTES = [
  { path: '/categories', label: 'Danh mục', icon: Tags },
  { path: '/reports', label: 'Báo cáo', icon: BarChart3 },
  { path: '/goals', label: 'Tiết kiệm', icon: Target },
  { path: '/recurring', label: 'Định kỳ', icon: Repeat },
  { path: '/bill-split', label: 'Chia tiền QR', icon: QrCode },
  { path: '/profile', label: 'Hồ sơ cá nhân', icon: User },
]

export const BottomNav = ({
  onOpenQuickEntry = () => {},
  onOpenOnboarding = () => {},
  showInstallApp = false,
  onOpenInstallApp = () => {},
}) => {
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  const tabs = [
    { path: '/', label: 'Tổng quan', icon: LayoutDashboard },
    { path: '/transactions', label: 'Giao dịch', icon: ReceiptText },
    { id: 'quick', label: 'Nhập nhanh', icon: Sparkles, isPrimary: true },
    { path: '/budgets', label: 'Ngân sách', icon: PieChart },
    { path: '/wallets', label: 'Ví tiền', icon: WalletCards },
  ]

  const isMoreActive = MORE_ROUTES.some((item) => location.pathname.startsWith(item.path))

  return (
    <>
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#061310]/60 backdrop-blur-sm animate-fade-in flex items-end justify-center p-3 pb-24"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu mở rộng"
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#10171E] p-4 shadow-2xl border border-[#0F1A17]/[0.1] dark:border-white/[0.1] animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3.5">
              <span className="font-display font-bold text-sm text-[#0F1A17] dark:text-[#F1F5F3]">
                Kế hoạch &amp; Tiện ích
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Đóng menu"
                className="w-8 h-8 rounded-xl bg-[#ECEEE8] dark:bg-[#16202A] hover:bg-[#E0E4DA] dark:hover:bg-[#1E2B38] text-[#52605B] dark:text-[#90A39C] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {MORE_ROUTES.map((item) => {
                const Icon = item.icon
                const active = location.pathname.startsWith(item.path)
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex flex-col items-center justify-center gap-1.5 min-h-[72px] p-3 rounded-2xl border text-center transition-colors ${
                      active
                        ? 'bg-[#07221B] dark:bg-brand-600 text-white border-[#07221B] dark:border-brand-500 shadow-soft-sm'
                        : 'bg-[#F4F5F0] dark:bg-[#16202A] text-[#3F4E49] dark:text-[#C7D3CE] border-[#0F1A17]/[0.07] dark:border-white/[0.07] hover:bg-[#ECEEE8] dark:hover:bg-[#1E2B38]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[11px] font-semibold leading-tight">{item.label}</span>
                  </Link>
                )
              })}
            </div>

            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false)
                  onOpenOnboarding()
                }}
                className="w-full h-11 px-4 rounded-2xl border border-brand-600/20 dark:border-brand-500/30 bg-brand-50/75 dark:bg-brand-950/40 hover:bg-brand-100/80 dark:hover:bg-brand-900/50 text-brand-800 dark:text-brand-200 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Compass className="w-4 h-4 text-brand-700 dark:text-brand-400 shrink-0" />
                  <span className="truncate">Hướng dẫn thiết lập</span>
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/85 dark:bg-brand-900/80 text-brand-700 dark:text-brand-300 shrink-0">
                  3 bước
                </span>
              </button>

              {showInstallApp && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false)
                    onOpenInstallApp()
                  }}
                  className="w-full h-11 px-4 rounded-2xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-soft-sm transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-brand-300 dark:text-white shrink-0" />
                  <span>Cài đặt SpendWise như App thật</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <nav aria-label="Điều hướng di động" className="lg:hidden fixed bottom-dock-safe left-3 right-3 z-40">
        <div className="bg-[#07221B]/95 dark:bg-[#10171E]/95 text-white backdrop-blur-2xl border border-white/12 rounded-2xl px-2 py-1.5 shadow-2xl flex items-center justify-around">
          {tabs.map((tab) => {
            const Icon = tab.icon

            if (tab.isPrimary) {
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false)
                    onOpenQuickEntry()
                  }}
                  className="flex flex-col items-center -my-3 group active:scale-95 transition-transform cursor-pointer"
                  title={tab.label}
                  aria-label={tab.label}
                >
                  <div className="w-12 h-12 rounded-2xl bg-brand-500 hover:bg-brand-400 text-[#041812] flex items-center justify-center shadow-glow-emerald ring-4 ring-[#07221B] dark:ring-[#090D11]">
                    <Icon className="w-5 h-5" strokeWidth={2.2} />
                  </div>
                </button>
              )
            }

            const isActive = tab.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(tab.path)

            return (
              <Link
                key={tab.path}
                to={tab.path}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setDrawerOpen(false)}
                className={`flex flex-col items-center justify-center min-w-[48px] min-h-[44px] py-1 px-1.5 rounded-xl transition-colors ${
                  isActive ? 'text-white' : 'text-emerald-100/55 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className={`text-[10px] tracking-tight ${isActive ? 'font-semibold text-brand-300' : 'font-normal'}`}>
                  {tab.label}
                </span>
              </Link>
            )
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            className={`flex flex-col items-center justify-center min-w-[48px] min-h-[44px] py-1 px-1.5 rounded-xl transition-colors cursor-pointer ${
              drawerOpen || isMoreActive ? 'text-white' : 'text-emerald-100/55 hover:text-white'
            }`}
          >
            <Menu className="w-4 h-4 mb-0.5" strokeWidth={drawerOpen || isMoreActive ? 2.2 : 1.75} />
            <span className={`text-[10px] tracking-tight ${drawerOpen || isMoreActive ? 'font-semibold text-brand-300' : 'font-normal'}`}>
              Thêm
            </span>
          </button>
        </div>
      </nav>
    </>
  )
}
