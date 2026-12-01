import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/useAuth'
import { Loader2 } from 'lucide-react'

/**
 * Màn hình chờ dùng chung khi khôi phục phiên đăng nhập (tránh nháy giao diện).
 */
export function AuthLoadingScreen({ message = 'Đang xác thực phiên đăng nhập...' }) {
  return (
    <div className="relative min-h-[100dvh] flex flex-col items-center justify-center bg-[var(--sw-bg-l0)] text-[var(--sw-text-primary)] overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 sw-ambient-bg" />
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-12 h-12 rounded-full bg-[var(--sw-accent)] text-[var(--sw-on-accent)] flex items-center justify-center shadow-[var(--sw-shadow-elevated)] ring-4 ring-[var(--sw-accent-soft)] mb-4 animate-bounce">
          <span className="font-heading font-black text-sm">SW</span>
        </div>
        <div className="flex items-center gap-2 text-[var(--sw-text-secondary)] text-sm font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--sw-accent)]" />
          <span>{message}</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Route guard bảo vệ các tuyến đường yêu cầu đăng nhập.
 * Nếu chưa đăng nhập -> chuyển hướng sang /login?redirect=<path_hiện_tại>.
 */
export const ProtectedRoute = ({ children }) => {
  const { user, loading, accountDisabled } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (!user) {
    const currentPath = `${location.pathname || '/'}${location.search || ''}${location.hash || ''}`
    const params = new URLSearchParams()
    if (currentPath && currentPath !== '/') {
      params.set('redirect', currentPath)
    }
    if (accountDisabled) {
      params.set('reason', 'disabled')
    }
    const query = params.toString()
    return (
      <Navigate
        to={`/login${query ? `?${query}` : ''}`}
        state={{ from: location }}
        replace
      />
    )
  }

  return children
}
