import React, { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, LazyMotion, MotionConfig, domMax } from 'motion/react'
import * as m from 'motion/react-m'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { useTheme } from '@/context/useTheme'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { GuestRoute } from '@/components/common/GuestRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import { EASE_OUT, SPRING_TACTILE } from '@/utils/motionTokens'
import { Moon, Sun, Wallet } from 'lucide-react'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function PublicLayout() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <div className="relative min-h-[100dvh] bg-[var(--sw-bg-l0)] text-[var(--sw-text-primary)] transition-[background-color,color] duration-300">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 sw-ambient-bg" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 sw-noise-overlay" />

      <m.button
        type="button"
        onClick={toggleTheme}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.94 }}
        transition={SPRING_TACTILE}
        aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
        title={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
        className="fixed top-4 right-4 z-50 w-11 h-11 rounded-full sw-glass bg-[var(--sw-surface-glass)] backdrop-blur-md border border-[var(--sw-border-hairline)] text-[var(--sw-text-primary)] shadow-[var(--sw-shadow-elevated)] flex items-center justify-center cursor-pointer transition-[background-color,border-color] duration-200 hover:bg-[var(--sw-surface-l3)]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={isDark ? 'sun' : 'moon'}
            initial={{ opacity: 0, rotate: -30, scale: 0.75 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 30, scale: 0.75 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className="flex items-center justify-center"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </m.span>
        </AnimatePresence>
      </m.button>

      <div className="relative z-10">
        <Outlet />
      </div>
    </div>
  )
}

const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const TransactionPage = lazy(() => import('@/pages/TransactionPage'))
const WalletPage = lazy(() => import('@/pages/WalletPage'))
const CategoryPage = lazy(() => import('@/pages/CategoryPage'))
const BudgetPage = lazy(() => import('@/pages/BudgetPage'))
const ReportPage = lazy(() => import('@/pages/ReportPage'))
const GoalPage = lazy(() => import('@/pages/GoalPage'))
const RecurringPage = lazy(() => import('@/pages/RecurringPage'))
const BillSplitVietQR = lazy(() => import('@/pages/BillSplitVietQR'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const SecuritySettingsPage = lazy(() => import('@/pages/SecuritySettingsPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/pages/ResetPasswordPage'))
const AuthCallbackPage = lazy(() => import('@/pages/AuthCallbackPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60dvh] flex items-center justify-center px-4 bg-transparent"
    >
      <div className="bezel-outer">
        <div className="bezel-inner px-5 py-3.5 flex items-center gap-3 border border-[var(--sw-border-hairline)]">
          <m.div
            animate={{ opacity: [0.65, 1, 0.65], scale: [0.96, 1.02, 0.96] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: EASE_OUT }}
            className="w-8 h-8 rounded-full bg-[var(--sw-accent-soft)] border border-[var(--sw-accent-border)] text-[var(--sw-accent)] flex items-center justify-center"
          >
            <Wallet className="w-4 h-4" />
          </m.div>
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[var(--sw-text-primary)]">
              Đang tải giao diện...
            </span>
            <div className="h-1.5 w-28 rounded-full sw-shimmer" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function App() {
  return (
    <ErrorBoundary fullScreen>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domMax} strict>
            <AuthProvider>
              <BrowserRouter>
                <ScrollToTop />
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Public Routes (Có nút chuyển đổi Dark/Light nổi) */}
                    <Route element={<PublicLayout />}>
                      <Route
                        path="/login"
                        element={
                          <GuestRoute>
                            <LoginPage />
                          </GuestRoute>
                        }
                      />
                      <Route
                        path="/register"
                        element={
                          <GuestRoute>
                            <RegisterPage />
                          </GuestRoute>
                        }
                      />
                      <Route
                        path="/forgot-password"
                        element={
                          <GuestRoute>
                            <ForgotPasswordPage />
                          </GuestRoute>
                        }
                      />
                      <Route path="/auth/callback" element={<AuthCallbackPage />} />
                      <Route path="/reset-password" element={<ResetPasswordPage />} />
                    </Route>

                    {/* Protected Routes (Bắt buộc đăng nhập, nằm trong AppLayout) */}
                    <Route
                      element={
                        <ProtectedRoute>
                          <AppLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<DashboardPage />} />
                      <Route path="transactions" element={<TransactionPage />} />
                      <Route path="wallets" element={<WalletPage />} />
                      <Route path="categories" element={<CategoryPage />} />
                      <Route path="budgets" element={<BudgetPage />} />
                      <Route path="reports" element={<ReportPage />} />
                      <Route path="goals" element={<GoalPage />} />
                      <Route path="recurring" element={<RecurringPage />} />
                      <Route path="bill-split" element={<BillSplitVietQR />} />
                      <Route path="profile" element={<ProfilePage />} />
                      <Route path="settings/security" element={<SecuritySettingsPage />} />
                    </Route>

                    {/* 404 Catch-all (Có nút chuyển đổi Dark/Light nổi) */}
                    <Route element={<PublicLayout />}>
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </AuthProvider>
          </LazyMotion>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App
