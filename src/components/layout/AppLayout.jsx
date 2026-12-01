import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Navbar } from './Navbar'
import { BottomNav } from './BottomNav'
import { AiChatWidget } from '@/components/ai/AiChatWidget'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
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
        onOpenAiChat={() => setShowAiChat(true)}
      />

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          onOpenAiChat={() => setShowAiChat(true)}
          onOpenQuickEntry={handleOpenQuickEntry}
        />

        <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 py-5 sm:py-7 pb-28 lg:pb-12">
          <ErrorBoundary resetKey={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      {/* Mobile Floating Dock Navigation */}
      <BottomNav onOpenQuickEntry={handleOpenQuickEntry} />

      {/* Trợ lý AI Gemini Widget */}
      <AiChatWidget
        isOpen={showAiChat}
        onClose={() => setShowAiChat(false)}
      />
    </div>
  )
}

export default AppLayout
