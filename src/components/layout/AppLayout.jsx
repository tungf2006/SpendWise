import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Download, X } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { Navbar } from './Navbar'
import { BottomNav } from './BottomNav'
import { AiChatWidget } from '@/components/ai/AiChatWidget'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { PwaInstallModal } from '@/components/pwa/PwaInstallModal'
import { NetworkStatusBanner } from '@/components/pwa/NetworkStatusBanner'
import { usePwaInstall } from '@/hooks/usePwaInstall'
import { supabase } from '@/lib/supabaseClient'
import { checkAndGenerateRecurringTransactions } from '@/services/recurringService'
import { startNotificationAutoSync } from '@/services/notificationService'

const SIDEBAR_STORAGE_KEY = 'spendwise_sidebar_collapsed'

/**
 * Layout chung của toàn bộ ứng dụng SpendWise (AppLayout)
 * Kiến trúc: Collapsible Sidebar Rail (Desktop) + Minimal Top Command Bar + Floating Bottom Dock (Mobile)
 */
export const AppLayout = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [dbStatus, setDbStatus] = useState({ checking: true, connected: false, message: '' })
  const [showAiChat, setShowAiChat] = useState(false)
  const [showInstallModal, setShowInstallModal] = useState(false)
  const {
    isInstalled,
    canPromptInstall,
    installing,
    isIos,
    isIosSafari,
    shouldShowBanner,
    promptInstall,
    dismissBanner,
  } = usePwaInstall()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })

  const quickEntryTimerRef = useRef(null)
  const quickEntryRafRef = useRef(null)

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }, [])

  useEffect(() => {
    return () => {
      if (quickEntryRafRef.current !== null) {
        window.cancelAnimationFrame(quickEntryRafRef.current)
      }
      if (quickEntryTimerRef.current) {
        window.clearTimeout(quickEntryTimerRef.current)
      }
    }
  }, [])

  const handleOpenQuickEntry = useCallback(() => {
    navigate('/#quick-entry')
    window.dispatchEvent(new Event('spendwise:focus-quick-entry'))

    if (quickEntryRafRef.current !== null) {
      window.cancelAnimationFrame(quickEntryRafRef.current)
      quickEntryRafRef.current = null
    }
    if (quickEntryTimerRef.current) {
      window.clearTimeout(quickEntryTimerRef.current)
      quickEntryTimerRef.current = null
    }

    let attempts = 0
    const tryFocusQuickEntry = () => {
      quickEntryRafRef.current = null
      const inputEl = document.getElementById('quick-entry-input')
      const sectionEl = inputEl || document.getElementById('quick-entry')
      if (sectionEl) {
        sectionEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
        if (inputEl instanceof HTMLInputElement || inputEl instanceof HTMLTextAreaElement) {
          inputEl.focus()
        }
        quickEntryTimerRef.current = null
        return
      }
      if (attempts < 15) {
        attempts += 1
        quickEntryTimerRef.current = window.setTimeout(tryFocusQuickEntry, 50)
      } else {
        quickEntryTimerRef.current = null
      }
    }

    quickEntryRafRef.current = window.requestAnimationFrame(tryFocusQuickEntry)
  }, [navigate])

  const handleOpenOnboarding = useCallback(() => {
    if (location.pathname !== '/') {
      navigate('/?setup=1')
    }
    window.dispatchEvent(new Event('spendwise:open-onboarding'))
  }, [location.pathname, navigate])

  // Global keyboard shortcut Ctrl+K / Cmd+K for Quick Entry
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        handleOpenQuickEntry()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleOpenQuickEntry])

  useEffect(() => {
    async function testConnection() {
      try {
        const { error } = await supabase.from('categories').select('count', { count: 'exact', head: true })
        if (error) throw error
        setDbStatus({
          checking: false,
          connected: true,
          message: 'Supabase Connected'
        })
      } catch (err) {
        setDbStatus({
          checking: false,
          connected: false,
          message: err.message || 'Supabase Connection Error'
        })
      }
    }

    testConnection()
  }, [])

  useEffect(() => {
    const checkRecurring = async () => {
      const { data, error } = await checkAndGenerateRecurringTransactions()

      if (error) {
        console.error('Lỗi giao dịch định kỳ:', error)
        return
      }

      if (data?.generatedCount > 0) {
        window.dispatchEvent(new Event('spendwise:finance-updated')) // SPENDWISE_UC24_UC25_P0_FIX:layout
        console.log(`Đã tạo ${data.generatedCount} giao dịch định kỳ`)
      }
    }

    checkRecurring()

    const intervalId = setInterval(checkRecurring, 60 * 60 * 1000)

    const handleVisibilityChange = () => {
      if (!document.hidden) checkRecurring()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  useEffect(() => startNotificationAutoSync({ intervalMs: 300000, daysAhead: 3 }), [])

  return (
    <div className="min-h-screen bg-[#F4F5F0] dark:bg-[#090D11] text-[#0F1A17] dark:text-[#F1F5F3] flex font-sans selection:bg-brand-600 selection:text-white transition-colors overflow-x-clip">
      {/* Desktop Collapsible Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
        dbStatus={dbStatus}
        onOpenOnboarding={handleOpenOnboarding}
        showInstallApp={!isInstalled}
        onOpenInstallApp={() => setShowInstallModal(true)}
      />

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          onOpenAiChat={() => setShowAiChat(true)}
          onOpenQuickEntry={handleOpenQuickEntry}
        />

        <NetworkStatusBanner />

        {shouldShowBanner && (
          <div className="bg-[#07221B] dark:bg-[#10171E] text-white border-b border-white/10">
            <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 text-xs">
                <Download className="w-4 h-4 text-brand-400 shrink-0" />
                <span className="truncate">
                  Cài đặt <strong>SpendWise</strong> ra màn hình chính để mở toàn màn hình như ứng dụng thật.
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowInstallModal(true)}
                  className="px-3 py-1 rounded-lg bg-brand-500 hover:bg-brand-400 text-[#041812] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cài đặt
                </button>
                <button
                  type="button"
                  onClick={dismissBanner}
                  aria-label="Ẩn gợi ý cài đặt ứng dụng"
                  className="w-7 h-7 rounded-lg hover:bg-white/10 text-emerald-100/75 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 py-5 sm:py-7 pb-mobile-dock lg:pb-12">
          <ErrorBoundary resetKey={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      {/* Mobile Floating Dock Navigation */}
      <BottomNav
        onOpenQuickEntry={handleOpenQuickEntry}
        onOpenOnboarding={handleOpenOnboarding}
        showInstallApp={!isInstalled}
        onOpenInstallApp={() => setShowInstallModal(true)}
      />

      {/* Hộp thoại cài đặt PWA */}
      <PwaInstallModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
        canPromptInstall={canPromptInstall}
        isInstalled={isInstalled}
        installing={installing}
        isIos={isIos}
        isIosSafari={isIosSafari}
        onInstall={promptInstall}
      />

      {/* Trợ lý AI Gemini Widget */}
      <AiChatWidget
        isOpen={showAiChat}
        onClose={() => setShowAiChat(false)}
      />
    </div>
  )
}

export default AppLayout
