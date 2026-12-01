import React from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/context/useAuth'
import { AuthLoadingScreen } from './ProtectedRoute'
import { getSafeRedirectPath } from '@/utils/redirectUtils'

/**
 * Route guard cho các trang dành riêng cho khách (Login, Register, ForgotPassword).
 * Người dùng đã đăng nhập (không ở trạng thái PASSWORD_RECOVERY) sẽ tự động điều hướng vào hệ thống.
 */
export const GuestRoute = ({ children }) => {
  const { user, loading, isRecovery } = useAuth()
  const [searchParams] = useSearchParams()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (user && !isRecovery) {
    const target = getSafeRedirectPath(searchParams.get('redirect'), '/')
    return <Navigate to={target} replace />
  }

  return children
}
