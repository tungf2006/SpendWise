import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Toast } from '@/components/common/Toast'
import { OnboardingWizardModal } from '@/components/onboarding/OnboardingWizardModal'
import { GettingStartedChecklist } from '@/components/onboarding/GettingStartedChecklist'
import { LoggingStreakBadge } from '@/components/dashboard/LoggingStreakBadge'
import { getLoggingStreak } from '@/services/pushReminderService'
import { useAuth } from '@/context/useAuth'
import { formatCurrency, formatMoneyInput, parseMoneyInput } from '@/utils/formatCurrency'
import { getLocalDateString } from '@/utils/date'
import {
  isChecklistHidden,
  isUntouchedDefaultWalletOnly,
  markChecklistHidden,
  markOnboardingDismissed,
  shouldAutoOpenOnboarding,
} from '@/utils/onboardingStorage'
import { completeUserOnboarding } from '@/services/authService'
import { parseQuickEntry, resolveQuickWallet, normalizeQuickText } from '@/services/quickEntryParser'
import { calculateSafeToSpend } from '@/services/safeToSpendService'
import { getWallets, transferFunds } from '@/services/walletService'
import { getTransactions, createTransaction } from '@/services/transactionService'
import { getCategories } from '@/services/categoryService'
import { getFinancialSummary, getCategoryExpenseBreakdown } from '@/services/reportService'
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle,
  ChevronRight,
  CreditCard,
  HelpCircle,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Wallet,
  X
} from 'lucide-react'

ChartJS.register(ArcElement, Tooltip, Legend)

/**
 * Trang Dashboard Tổng quan (DashboardPage)
 * Phụ trách: TV2 (Hồ Nguyên Văn) - Nhóm chức năng DASH (UC16) & Smart UI (UC18 - UC20)
 */
export const DashboardPage = () => {
  const [wallets, setWallets] = useState([])
  const [recentTransactions, setRecentTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [stsData, setStsData] = useState({
    safeToSpendToday: 0,
    remainingBudget: 0,
    upcomingRecurring: 0,
    daysLeft: 1,
    totalBudget: 0,
    totalSpent: 0
  })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [monthlySummary, setMonthlySummary] = useState({ totalIncome: 0, totalExpense: 0, netSavings: 0 })
  const [categoryExpense, setCategoryExpense] = useState({ labels: [], datasets: [], rawData: [] })
  const [streakInfo, setStreakInfo] = useState({ streak: 0, loggedToday: false, lastLoggedDate: null })

  // Quick Entry & Preview Modal (UC18 / UC19) + Onboarding state
  const { user, profile, refreshProfile } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [quickInput, setQuickInput] = useState('')
  const [showFormulaModal, setShowFormulaModal] = useState(false)
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [previewModalMode, setPreviewModalMode] = useState('quick')
  const [showOnboardingWizard, setShowOnboardingWizard] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(1)
  const [onboardingClosedUserId, setOnboardingClosedUserId] = useState(null)
  const [dismissedChecklistUserId, setDismissedChecklistUserId] = useState(null)
  const [previewForm, setPreviewForm] = useState({
    type: 'expense',
    amount: '',
    transaction_date: getLocalDateString(),
    wallet_id: '',
    to_wallet_id: '',
    category_id: '',
    note: ''
  })
  const [previewError, setPreviewError] = useState('')
  const [dateWasInvalid, setDateWasInvalid] = useState(false)
  const [isSavingQuick, setIsSavingQuick] = useState(false)
  const [quickSaveSuccess, setQuickSaveSuccess] = useState(false)
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' })
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  )
  const requestIdRef = useRef(0)
  const quickEntrySectionRef = useRef(null)
  const quickEntryInputRef = useRef(null)
  const pendingQuickEntryRef = useRef(false)

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined
    const root = document.documentElement
    const syncTheme = () => setIsDark(root.classList.contains('dark'))
    syncTheme()
    const observer = new MutationObserver(syncTheme)
    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  const activeWallets = useMemo(
    () => wallets.filter((w) => w && !w.is_archived),
    [wallets]
  )

  const parsedData = useMemo(
    () => parseQuickEntry(quickInput, { categories, wallets: activeWallets }),
    [quickInput, categories, activeWallets]
  )

  const quickResolution = useMemo(() => {
    const matchedWallet = parsedData?.walletKeyword
      ? resolveQuickWallet(activeWallets, parsedData.walletKeyword)
      : null
    const matchedToWallet =
      parsedData?.type === 'transfer' && parsedData?.toWalletKeyword
        ? resolveQuickWallet(activeWallets, parsedData.toWalletKeyword)
        : null
    const matchedCategory =
      parsedData?.type !== 'transfer' && parsedData?.categoryName
        ? categories.find(
            (c) =>
              c.type === parsedData.type &&
              normalizeQuickText(c.name) === normalizeQuickText(parsedData.categoryName)
          ) || null
        : null

    const isAmountValid = Number.isFinite(Number(parsedData?.amount)) && Number(parsedData.amount) > 0
    const isWalletValid = Boolean(matchedWallet)
    const isToWalletValid =
      parsedData?.type !== 'transfer' ||
      (Boolean(matchedToWallet) && matchedToWallet.id !== matchedWallet?.id)
    const isCategoryValid = parsedData?.type === 'transfer' || Boolean(matchedCategory)
    const isDateValid = Boolean(parsedData?.date)
    const hasUnrecognizedFields =
      !parsedData ||
      !isAmountValid ||
      !isWalletValid ||
      !isToWalletValid ||
      !isCategoryValid

    return {
      matchedWallet,
      matchedToWallet,
      matchedCategory,
      isAmountValid,
      isWalletValid,
      isToWalletValid,
      isCategoryValid,
      isDateValid,
      hasUnrecognizedFields
    }
  }, [parsedData, activeWallets, categories])

  const doughnutData = useMemo(() => {
    if (!categoryExpense?.datasets?.length) return categoryExpense
    return {
      ...categoryExpense,
      datasets: categoryExpense.datasets.map((dataset) => ({
        ...dataset,
        borderColor: isDark ? '#0F172A' : '#ffffff'
      }))
    }
  }, [categoryExpense, isDark])

  const doughnutOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 9,
            boxHeight: 9,
            font: { size: 9 },
            color: isDark ? '#CBD5E1' : '#475569'
          }
        },
        tooltip: {
          backgroundColor: '#0F172A',
          titleColor: '#F8FAFC',
          bodyColor: '#E2E8F0',
          borderColor: isDark ? '#334155' : 'transparent',
          borderWidth: isDark ? 1 : 0
        }
      },
      cutout: '65%'
    }),
    [isDark]
  )

  const fetchAllDashboardData = useCallback(async () => {
    const reqId = ++requestIdRef.current
    try {
      const now = new Date()
      const month = now.getMonth() + 1
      const year = now.getFullYear()
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`
      const endDate = `${year}-${String(month).padStart(2, '0')}-${String(new Date(year, month, 0).getDate()).padStart(2, '0')}`

      const [walletsRes, txnsRes, catsRes, stsRes, summaryRes, categoryRes, streakRes] = await Promise.all([
        getWallets(),
        getTransactions({ limit: 5 }),
        getCategories(),
        calculateSafeToSpend(),
        getFinancialSummary(startDate, endDate),
        getCategoryExpenseBreakdown(month, year),
        getLoggingStreak(user?.id)
      ])

      if (reqId !== requestIdRef.current) return

      const firstError =
        walletsRes?.error ||
        txnsRes?.error ||
        catsRes?.error ||
        stsRes?.error ||
        summaryRes?.error ||
        categoryRes?.error

      if (firstError) {
        setLoadError(firstError.message || 'Một số dữ liệu Dashboard chưa tải được đầy đủ.')
      } else {
        setLoadError('')
      }

      const loadedWallets = walletsRes?.data || []
      setWallets(loadedWallets)
      setRecentTransactions(txnsRes?.data || [])
      setCategories(catsRes?.data || [])
      if (stsRes) setStsData(stsRes)
      if (summaryRes && !summaryRes.error) setMonthlySummary(summaryRes)
      if (categoryRes && !categoryRes.error) setCategoryExpense(categoryRes)
      if (streakRes) setStreakInfo(streakRes)
    } catch (err) {
      if (reqId !== requestIdRef.current) return
      console.error('Lỗi khi tải dữ liệu Dashboard:', err)
      setLoadError(err?.message || 'Không thể tải dữ liệu Dashboard. Vui lòng thử lại.')
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [user])

  const handleRetryDashboard = () => {
    setLoading(true)
    void fetchAllDashboardData()
  }

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      void fetchAllDashboardData()
    }, 0)
    // SPENDWISE_UC24_UC25_P0_FIX:dashboard – cập nhật Safe-to-spend khi finance thay đổi.
    const onFinanceUpdated = () => { void fetchAllDashboardData() }
    window.addEventListener('spendwise:finance-updated', onFinanceUpdated)
    return () => {
      window.clearTimeout(initTimer)
      window.removeEventListener('spendwise:finance-updated', onFinanceUpdated)
    }
  }, [fetchAllDashboardData])

  useEffect(() => {
    if (!quickSaveSuccess) return undefined
    const timer = setTimeout(() => setQuickSaveSuccess(false), 3000)
    return () => clearTimeout(timer)
  }, [quickSaveSuccess])

  useEffect(() => {
    if (!showFormulaModal && !showPreviewModal) return undefined
    const handleKeyDown = (e) => {
      if (e.key !== 'Escape') return
      if (showPreviewModal && !isSavingQuick) {
        setShowPreviewModal(false)
        return
      }
      if (showFormulaModal) {
        setShowFormulaModal(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showFormulaModal, showPreviewModal, isSavingQuick])

  useEffect(() => {
    if (location.hash !== '#quick-entry') return undefined
    pendingQuickEntryRef.current = true
    let innerFrame = 0
    const outerFrame = window.requestAnimationFrame(() => {
      innerFrame = window.requestAnimationFrame(() => {
        const target = quickEntryInputRef.current || quickEntrySectionRef.current
        target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        quickEntryInputRef.current?.focus({ preventScroll: true })
      })
    })
    return () => {
      window.cancelAnimationFrame(outerFrame)
      window.cancelAnimationFrame(innerFrame)
    }
  }, [location.hash, location.key])

  useEffect(() => {
    if (!pendingQuickEntryRef.current || loading || location.hash !== '#quick-entry') return undefined
    const frame = window.requestAnimationFrame(() => {
      const target = quickEntryInputRef.current || quickEntrySectionRef.current
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      quickEntryInputRef.current?.focus({ preventScroll: true })
      pendingQuickEntryRef.current = false
    })
    return () => window.cancelAnimationFrame(frame)
  }, [loading, location.hash])

  const currentUserKey = user?.id || 'guest'
  const checklistDismissed =
    dismissedChecklistUserId === currentUserKey || isChecklistHidden(user?.id)
  const hasSetupQuery = useMemo(
    () => new URLSearchParams(location.search).get('setup') === '1',
    [location.search]
  )
  const shouldAutoOpenNow =
    !loading &&
    !loadError &&
    onboardingClosedUserId !== currentUserKey &&
    shouldAutoOpenOnboarding({
      userId: user?.id,
      profile,
      wallets,
      recentTransactions,
      totalBudget: stsData.totalBudget,
    })
  const isOnboardingOpen =
    showOnboardingWizard || (!loading && hasSetupQuery) || shouldAutoOpenNow
  const effectiveOnboardingStep =
    showOnboardingWizard || hasSetupQuery ? onboardingStep : 1

  // Lắng nghe sự kiện mở lại Hướng dẫn thiết lập từ Sidebar
  useEffect(() => {
    const handleOpenWizardEvent = () => {
      const currentBudgetTotal = Number(stsData.totalBudget || 0)
      const needsWalletSetup =
        activeWallets.length === 0 || isUntouchedDefaultWalletOnly(activeWallets)
      setOnboardingStep(needsWalletSetup ? 1 : currentBudgetTotal <= 0 ? 2 : 1)
      setShowOnboardingWizard(true)
    }
    window.addEventListener('spendwise:open-onboarding', handleOpenWizardEvent)
    return () => window.removeEventListener('spendwise:open-onboarding', handleOpenWizardEvent)
  }, [activeWallets, stsData.totalBudget])

  const openOnboardingAtStep = (stepNumber = 1) => {
    setOnboardingStep(stepNumber)
    setShowOnboardingWizard(true)
  }

  const persistOnboardingCompletion = useCallback(async () => {
    if (!user?.id || profile?.onboarding_completed_at) return
    const { error } = await completeUserOnboarding(user.id)
    if (error) {
      console.error('Không thể lưu trạng thái hoàn tất hướng dẫn lên DB:', error)
      return
    }
    await refreshProfile().catch(() => {})
  }, [user, profile, refreshProfile])

  const handleCloseOnboarding = () => {
    markOnboardingDismissed(user?.id)
    setOnboardingClosedUserId(currentUserKey)
    setShowOnboardingWizard(false)
    if (hasSetupQuery) {
      navigate('/', { replace: true })
    }
    void persistOnboardingCompletion()
  }

  const handleCompleteOnboarding = async ({ savedFirstTransaction = false } = {}) => {
    markOnboardingDismissed(user?.id)
    setOnboardingClosedUserId(currentUserKey)
    setShowOnboardingWizard(false)
    if (hasSetupQuery) {
      navigate('/', { replace: true })
    }
    await Promise.all([persistOnboardingCompletion(), fetchAllDashboardData()])
    window.dispatchEvent(new Event('spendwise:finance-updated'))
    setToast({
      show: true,
      message: savedFirstTransaction
        ? 'Thiết lập xong! Số liệu và giao dịch đầu tiên của bạn đã sẵn sàng.'
        : 'Thiết lập hoàn tất! Bạn đã sẵn sàng theo dõi chi tiêu cùng SpendWise.',
      type: 'success',
    })
  }

  const handleDismissChecklist = () => {
    markChecklistHidden(user?.id)
    setDismissedChecklistUserId(currentUserKey)
  }

  const handleQuickInputChange = (e) => {
    setQuickInput(e.target.value)
  }

  const openQuickPreviewModal = () => {
    if (isSavingQuick) return
    const trimmed = quickInput.trim()
    const invalidDateInput = Boolean(trimmed && !parsedData)
    setDateWasInvalid(invalidDateInput)
    setPreviewError('')
    setPreviewModalMode('quick')
    setPreviewForm({
      type: parsedData?.type || 'expense',
      amount: parsedData?.amount ? String(parsedData.amount) : '',
      transaction_date: parsedData?.date || getLocalDateString(),
      wallet_id: quickResolution.matchedWallet?.id || '',
      to_wallet_id: quickResolution.matchedToWallet?.id || '',
      category_id: quickResolution.matchedCategory?.id || '',
      note: parsedData?.rawText || trimmed
    })
    setShowPreviewModal(true)
  }

  const openManualTransactionModal = () => {
    if (isSavingQuick) return
    if (activeWallets.length === 0) {
      setToast({
        show: true,
        message: 'Hãy tạo ít nhất 1 ví trước để ghi nhận giao dịch nhé!',
        type: 'info',
      })
      openOnboardingAtStep(1)
      return
    }
    const defaultExpenseCat = categories.find((c) => c.type === 'expense')
    setDateWasInvalid(false)
    setPreviewError('')
    setPreviewModalMode('manual')
    setPreviewForm({
      type: 'expense',
      amount: '',
      transaction_date: getLocalDateString(),
      wallet_id: activeWallets[0]?.id || '',
      to_wallet_id: activeWallets[1]?.id || '',
      category_id: defaultExpenseCat?.id || '',
      note: '',
    })
    setShowPreviewModal(true)
  }

  const persistQuickTransaction = async ({
    type,
    amount,
    transaction_date,
    wallet_id,
    to_wallet_id,
    category_id,
    note
  }) => {
    setIsSavingQuick(true)
    try {
      let response
      if (type === 'transfer') {
        response = await transferFunds({
          fromWalletId: wallet_id,
          toWalletId: to_wallet_id,
          amount,
          date: transaction_date,
          note
        })
      } else {
        response = await createTransaction({
          wallet_id,
          category_id: category_id || null,
          type,
          amount,
          transaction_date,
          note
        })
      }
      if (response.error) throw response.error
      setShowPreviewModal(false)
      setPreviewError('')
      setQuickSaveSuccess(true)
      setQuickInput('')
      setToast({ show: true, message: 'Đã lưu nhanh giao dịch thành công!', type: 'success' })
      window.dispatchEvent(new Event('spendwise:finance-updated'))
      await fetchAllDashboardData()
    } catch (err) {
      const message = 'Không thể lưu giao dịch: ' + (err?.message || 'Lỗi không xác định')
      setPreviewError(message)
      setToast({ show: true, message, type: 'error' })
    } finally {
      setIsSavingQuick(false)
    }
  }

  const handleQuickSave = async () => {
    if (isSavingQuick || !quickInput.trim()) return
    if (loading || quickResolution.hasUnrecognizedFields) {
      openQuickPreviewModal()
      return
    }

    await persistQuickTransaction({
      type: parsedData.type,
      amount: parsedData.amount,
      transaction_date: parsedData.date,
      wallet_id: quickResolution.matchedWallet.id,
      to_wallet_id: quickResolution.matchedToWallet?.id || '',
      category_id: quickResolution.matchedCategory?.id || '',
      note: parsedData.rawText
    })
  }

  const handlePreviewSubmit = async (e) => {
    e.preventDefault()
    if (isSavingQuick) return

    const numericAmount = Number(previewForm.amount)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setPreviewError('Vui lòng nhập số tiền hợp lệ lớn hơn 0.')
      return
    }
    if (!previewForm.transaction_date) {
      setPreviewError('Vui lòng chọn ngày giao dịch.')
      return
    }
    if (!previewForm.wallet_id) {
      setPreviewError('Vui lòng chọn ví giao dịch.')
      return
    }
    if (previewForm.type === 'transfer') {
      if (!previewForm.to_wallet_id) {
        setPreviewError('Vui lòng chọn ví đích cho giao dịch chuyển tiền.')
        return
      }
      if (previewForm.to_wallet_id === previewForm.wallet_id) {
        setPreviewError('Ví nguồn và ví đích không được trùng nhau.')
        return
      }
    }

    setPreviewError('')
    await persistQuickTransaction({
      type: previewForm.type,
      amount: numericAmount,
      transaction_date: previewForm.transaction_date,
      wallet_id: previewForm.wallet_id,
      to_wallet_id: previewForm.type === 'transfer' ? previewForm.to_wallet_id : '',
      category_id: previewForm.type === 'transfer' ? '' : previewForm.category_id,
      note: previewForm.note.trim()
    })
  }

  const previewCategories = useMemo(
    () => categories.filter((c) => c.type === previewForm.type),
    [categories, previewForm.type]
  )

  const totalBalance = activeWallets.reduce((sum, w) => sum + Number(w.balance || 0), 0)

  const totalBudget = Number(stsData.totalBudget || 0)
  const totalSpent = Number(stsData.totalSpent || 0)
  const usedBudgetRatio = totalBudget > 0 ? Math.min(100, Math.max(0, Math.round((totalSpent / totalBudget) * 100))) : 0
  const remainingBudgetRatio = totalBudget > 0 ? Math.max(0, 100 - usedBudgetRatio) : 0

  const stsHealth = totalBudget <= 0
    ? { label: 'Chưa thiết lập ngân sách', tone: 'neutral', stroke: '#34D399' }
    : usedBudgetRatio >= 100
      ? { label: 'Đã vượt ngân sách tháng', tone: 'danger', stroke: '#FB7185' }
      : usedBudgetRatio >= 80
        ? { label: 'Sắp chạm ngưỡng ngân sách', tone: 'warning', stroke: '#F59E0B' }
        : { label: 'Nhịp chi tiêu an toàn', tone: 'safe', stroke: '#34D399' }

  // Semi-arc gauge geometry (radius 58, semi-circle length = PI * 58 ≈ 182.21)
  const gaugeArcLength = 182.21
  const gaugeFillRatio = totalBudget > 0 ? remainingBudgetRatio / 100 : 0.72
  const gaugeDashOffset = gaugeArcLength * (1 - gaugeFillRatio)

  const savingsRate = monthlySummary.totalIncome > 0
    ? Math.round((monthlySummary.netSavings / monthlySummary.totalIncome) * 100)
    : null

  const quickExamples = useMemo(() => {
    if (activeWallets.length === 0) return []
    const primaryWallet = activeWallets[0].name.toLowerCase()
    const secondaryWallet = (activeWallets[1]?.name || activeWallets[0].name).toLowerCase()
    return [
      `cafe 35k hôm nay ${primaryWallet}`,
      `ăn trưa 45k hôm nay ${primaryWallet}`,
      `lương 10tr hôm nay ${secondaryWallet}`,
    ]
  }, [activeWallets])

  const displayName = (
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    ''
  ).trim()

  const topCategories = useMemo(() => {
    const raw = Array.isArray(categoryExpense.rawData) ? categoryExpense.rawData : []
    const total = raw.reduce((acc, item) => acc + Number(item.total || item.amount || 0), 0)
    return raw.slice(0, 4).map((item, idx) => {
      const value = Number(item.total || item.amount || 0)
      const pct = total > 0 ? Math.round((value / total) * 100) : 0
      const bgColors = doughnutData?.datasets?.[0]?.backgroundColor || []
      return {
        name: item.name || item.categoryName || categoryExpense.labels?.[idx] || 'Khác',
        value,
        pct,
        color: bgColors[idx] || '#0B6E57',
      }
    })
  }, [categoryExpense, doughnutData])

  const walletTypeLabel = (type) => {
    if (type === 'cash') return 'Tiền mặt'
    if (type === 'bank') return 'Ngân hàng'
    if (type === 'ewallet') return 'Ví điện tử'
    return type || 'Ví'
  }

  return (
    <div className="space-y-6">
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />

      {loadError && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 px-4 py-3 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={handleRetryDashboard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#10171E] border border-rose-200 dark:border-rose-700/70 text-rose-700 dark:text-rose-200 font-semibold hover:bg-rose-100 dark:hover:bg-rose-950/80 transition-colors shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {/* Top Action Bar: Friendly Greeting + Primary Manual Transaction CTA */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#0F1A17] dark:text-[#F1F5F3]">
            {displayName ? `Xin chào, ${displayName}` : 'Tổng quan tài chính'}
          </h1>
          <p className="text-xs sm:text-sm text-[#52605B] dark:text-[#90A39C] mt-0.5">
            {loading
              ? 'Đang tải tình hình tài chính của bạn...'
              : activeWallets.length === 0
                ? 'Hãy thiết lập ví đầu tiên để bắt đầu theo dõi tiền của bạn.'
                : `Tổng tài sản hiện có: ${formatCurrency(totalBalance)} trên ${activeWallets.length} ví`}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          {!loading && (
            <LoggingStreakBadge
              streak={streakInfo.streak}
              loggedToday={streakInfo.loggedToday}
              onQuickLog={() => {
                const inputEl = document.getElementById('quick-entry-input')
                if (inputEl) {
                  inputEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  inputEl.focus()
                } else {
                  openManualTransactionModal()
                }
              }}
            />
          )}
          <button
            type="button"
            onClick={openManualTransactionModal}
            className="h-11 px-4 sm:px-5 rounded-xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-soft-sm transition-all active:scale-[0.99] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ghi giao dịch</span>
          </button>
        </div>
      </section>

      {/* Getting Started Checklist (Auto-hides once user has Wallet + Budget + Transaction) */}
      {!loading && !checklistDismissed && (
        <GettingStartedChecklist
          hasWallet={activeWallets.length > 0}
          hasBudget={totalBudget > 0}
          hasTransaction={recentTransactions.length > 0}
          onOpenWizardStep={openOnboardingAtStep}
          onOpenManualTransaction={openManualTransactionModal}
          onDismiss={handleDismissChecklist}
        />
      )}

      {/* BENTO ROW 1: Safe-to-Spend Emerald Vault Hero (7 cols) + Quick Entry Command Deck (5 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* 1A. Signature Hero Vault Card */}
        <div className="xl:col-span-7 vault-surface rounded-[2.25rem] p-6 sm:p-7 text-white relative overflow-hidden shadow-vault flex flex-col justify-between">
          <div className="absolute inset-0 vault-grid-pattern pointer-events-none" aria-hidden="true" />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-2.5 sm:gap-4">
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-white/[0.08] border border-white/12 text-xs text-emerald-100 font-medium max-w-full">
                <Sparkles className="w-3.5 h-3.5 text-brass-400 shrink-0" />
                <span className="truncate">Hôm nay được tiêu</span>
                <span className="hidden sm:inline text-[10px] text-emerald-200/75 font-normal shrink-0">· Safe-to-spend</span>
              </div>
              <p className="mt-2.5 text-xs sm:text-sm text-emerald-100/75">
                Số tiền an toàn có thể chi trong hôm nay để không vượt ngân sách tháng
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowFormulaModal(true)}
              className="shrink-0 inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/10 text-emerald-100 hover:text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Cách tính?</span>
            </button>
          </div>

          {/* Center: Big Tabular Amount + SVG Semi-Arc Gauge */}
          <div className="relative z-10 my-6 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="font-display font-extrabold text-4xl sm:text-[46px] leading-none tracking-tight text-white num-tabular">
                  {loading ? '...' : formatCurrency(stsData.safeToSpendToday)}
                </span>
                <span className="text-sm text-emerald-200/70 font-medium">/ ngày</span>
              </div>

              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    stsHealth.tone === 'danger'
                      ? 'bg-rose-500/20 text-rose-200 border-rose-400/30'
                      : stsHealth.tone === 'warning'
                        ? 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                        : 'bg-brand-500/20 text-brand-200 border-brand-400/30'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      stsHealth.tone === 'danger'
                        ? 'bg-rose-400'
                        : stsHealth.tone === 'warning'
                          ? 'bg-amber-400'
                          : 'bg-brand-400'
                    }`}
                  />
                  {stsHealth.label}
                </span>
                {totalBudget > 0 ? (
                  <span className="text-xs text-emerald-100/65 num-tabular">
                    Đã dùng {usedBudgetRatio}% ngân sách tháng
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => openOnboardingAtStep(2)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white text-[#07221B] hover:bg-emerald-50 text-xs font-bold shadow-soft-sm transition-colors cursor-pointer"
                  >
                    <span>Đặt ngân sách ngay</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* SVG Semi-Arc Health Gauge */}
            <div className="shrink-0 flex flex-col items-center sm:items-end">
              <div className="relative w-[150px] h-[84px]">
                <svg viewBox="0 0 140 80" className="w-full h-full overflow-visible" aria-hidden="true">
                  <path
                    d="M 12 72 A 58 58 0 0 1 128 72"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 12 72 A 58 58 0 0 1 128 72"
                    fill="none"
                    stroke={stsHealth.stroke}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={gaugeArcLength}
                    strokeDashoffset={gaugeDashOffset}
                    className="transition-all duration-500 ease-apple"
                  />
                </svg>
                <div className="absolute inset-x-0 bottom-1 text-center">
                  <div className="font-display font-bold text-lg text-white num-tabular leading-none">
                    {totalBudget > 0 ? `${remainingBudgetRatio}%` : '--'}
                  </div>
                  <div className="text-[10px] text-emerald-200/70 mt-0.5">
                    Còn lại tháng
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 3 Metrics Strip */}
          <div className="relative z-10 grid grid-cols-3 gap-3 pt-5 border-t border-white/10">
            <div>
              <span className="text-[11px] text-emerald-200/65 block">Ngân sách còn lại</span>
              <span className="font-display font-bold text-sm sm:text-base text-white num-tabular mt-0.5 block">
                {loading ? '...' : formatCurrency(stsData.remainingBudget)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-emerald-200/65 block">Định kỳ sắp tới</span>
              <span className="font-display font-bold text-sm sm:text-base text-rose-300 num-tabular mt-0.5 block">
                -{loading ? '...' : formatCurrency(stsData.upcomingRecurring)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-emerald-200/65 block">Số ngày còn lại</span>
              <span className="font-display font-bold text-sm sm:text-base text-brass-400 num-tabular mt-0.5 block">
                {stsData.daysLeft} ngày
              </span>
            </div>
          </div>
        </div>

        {/* 1B. Quick Entry Command Deck (UC18 / UC19) */}
        <div
          id="quick-entry"
          ref={quickEntrySectionRef}
          className="xl:col-span-5 editorial-card p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-600 dark:bg-brand-400" />
                <h2 className="font-display font-bold text-base text-[#0F1A17] dark:text-[#F1F5F3]">
                  Nhập nhanh câu tự nhiên
                </h2>
              </div>
              <span className="text-[11px] text-[#7B8A84]">Enter để lưu</span>
            </div>

            <div className="space-y-2.5">
              <input
                id="quick-entry-input"
                ref={quickEntryInputRef}
                type="text"
                value={quickInput}
                onChange={handleQuickInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    void handleQuickSave()
                  }
                }}
                placeholder="Gõ: bún bò 45k hôm nay tiền mặt..."
                className="w-full h-12 bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 rounded-xl px-4 text-sm text-[#0F1A17] dark:text-[#F1F5F3] placeholder:text-[#7B8A84] transition-all outline-none font-medium"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openQuickPreviewModal}
                  disabled={isSavingQuick}
                  className="flex-1 h-10 px-3.5 rounded-xl bg-[#ECEEE8] hover:bg-[#E1E5DC] dark:bg-[#16202A] dark:hover:bg-[#1E2B38] text-[#23332E] dark:text-[#D5DFDB] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors active:scale-[0.99] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Xem trước &amp; Sửa</span>
                </button>
                <button
                  type="button"
                  onClick={handleQuickSave}
                  disabled={isSavingQuick || !quickInput.trim()}
                  className="flex-1 h-10 px-4 rounded-xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-soft-sm transition-colors active:scale-[0.99] cursor-pointer whitespace-nowrap"
                >
                  {isSavingQuick ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>Lưu</span>
                </button>
              </div>
            </div>

            {quickSaveSuccess && (
              <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2 border border-emerald-200 dark:border-emerald-800/60">
                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Đã lưu giao dịch thành công!</span>
              </div>
            )}

            {/* Live Parsed Badges */}
            {quickInput.trim() && !parsedData && (
              <div className="mt-4 pt-3.5 border-t border-[#0F1A17]/[0.07] dark:border-white/[0.07]">
                <span className="inline-block px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/70">
                  Ngày không hợp lệ hoặc chưa nhận diện được — nhấn &quot;Xem trước &amp; Sửa&quot; để kiểm tra.
                </span>
              </div>
            )}

            {parsedData && (
              <div className="mt-4 pt-3.5 border-t border-[#0F1A17]/[0.07] dark:border-white/[0.07] flex flex-wrap items-center gap-1.5 text-xs">
                <span className={`px-2.5 py-1 rounded-lg font-display font-semibold num-tabular border ${
                  quickResolution.isAmountValid
                    ? 'bg-brand-50 dark:bg-brand-950/50 text-brand-800 dark:text-brand-200 border-brand-200 dark:border-brand-700/60'
                    : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/70'
                }`}>
                  {quickResolution.isAmountValid ? formatCurrency(parsedData.amount) : 'Thiếu số tiền'}
                </span>

                <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F0] dark:bg-[#16202A] text-[#3F4E49] dark:text-[#C7D3CE] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] font-medium">
                  {parsedData.type === 'transfer' ? 'Chuyển tiền' : parsedData.type === 'income' ? 'Thu nhập' : 'Chi tiêu'}
                </span>

                <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F0] dark:bg-[#16202A] text-[#3F4E49] dark:text-[#C7D3CE] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] font-medium num-tabular">
                  {parsedData.date}
                </span>

                <span className={`px-2.5 py-1 rounded-lg font-medium border ${
                  parsedData.type === 'transfer'
                    ? 'bg-[#F4F5F0] dark:bg-[#16202A] text-[#52605B] dark:text-[#90A39C] border-[#0F1A17]/[0.08] dark:border-white/[0.08]'
                    : quickResolution.isCategoryValid
                      ? 'bg-brand-50/70 dark:bg-brand-950/40 text-brand-800 dark:text-brand-300 border-brand-200/80 dark:border-brand-800/60'
                      : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/70'
                }`}>
                  {parsedData.type === 'transfer'
                    ? 'Không cần danh mục'
                    : (quickResolution.matchedCategory?.name || 'Thiếu danh mục')}
                </span>

                <span className={`px-2.5 py-1 rounded-lg font-medium border ${
                  quickResolution.isWalletValid && quickResolution.isToWalletValid
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                    : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/70'
                }`}>
                  {parsedData.type === 'transfer'
                    ? `${quickResolution.matchedWallet?.name || '?'} → ${quickResolution.matchedToWallet?.name || '?'}`
                    : (quickResolution.matchedWallet?.name || 'Thiếu ví')}
                </span>
              </div>
            )}
          </div>

          {/* Clickable Quick Example Samples */}
          <div className="mt-4 pt-3 border-t border-[#0F1A17]/[0.06] dark:border-white/[0.06]">
            {quickExamples.length > 0 ? (
              <>
                <div className="text-[11px] text-[#7B8A84] mb-1.5">
                  Bấm thử mẫu theo ví của bạn (hoặc dùng nút &quot;Ghi giao dịch&quot; ở trên):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {quickExamples.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setQuickInput(sample)}
                      className="px-2.5 py-1 rounded-lg bg-[#F4F5F0] dark:bg-[#16202A] hover:bg-[#E6EAE2] dark:hover:bg-[#1E2B38] text-[11px] text-[#3F4E49] dark:text-[#B6C5BF] transition-colors cursor-pointer"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F5F0] dark:bg-[#16202A] px-3 py-2.5 text-xs text-[#52605B] dark:text-[#90A39C]">
                <span>Tạo ví đầu tiên để ghi nhanh chỉ bằng một câu tiếng Việt.</span>
                <button
                  type="button"
                  onClick={() => openOnboardingAtStep(1)}
                  className="shrink-0 font-semibold text-brand-700 dark:text-brand-400 hover:underline cursor-pointer"
                >
                  Tạo ví ngay →
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BENTO ROW 2: Monthly KPI Strip (3 Crisp Editorial Metrics) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="editorial-card p-5 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs font-medium text-[#52605B] dark:text-[#90A39C]">Tổng thu tháng này</span>
            <div className="mt-1.5 font-display font-bold text-2xl text-brand-700 dark:text-brand-400 num-tabular">
              {loading ? '...' : `+${formatCurrency(monthlySummary.totalIncome)}`}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-400 flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        <div className="editorial-card p-5 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs font-medium text-[#52605B] dark:text-[#90A39C]">Tổng chi tháng này</span>
            <div className="mt-1.5 font-display font-bold text-2xl text-rose-700 dark:text-rose-400 num-tabular">
              {loading ? '...' : `-${formatCurrency(monthlySummary.totalExpense)}`}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="editorial-card p-5 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#52605B] dark:text-[#90A39C]">Chênh lệch thu - chi</span>
              {savingsRate !== null && (
                <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold num-tabular ${
                  savingsRate >= 0
                    ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300'
                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                }`}>
                  {savingsRate >= 0 ? `Giữ ${savingsRate}%` : `${savingsRate}%`}
                </span>
              )}
            </div>
            <div className={`mt-1.5 font-display font-bold text-2xl num-tabular ${
              monthlySummary.netSavings >= 0
                ? 'text-[#0F1A17] dark:text-[#F1F5F3]'
                : 'text-rose-700 dark:text-rose-400'
            }`}>
              {loading ? '...' : formatCurrency(monthlySummary.netSavings)}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#ECEEE8] dark:bg-[#16202A] text-[#0F1A17] dark:text-[#F1F5F3] flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* BENTO ROW 3: Wallet Card Deck (7 cols) + Category Expense Breakdown (5 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* 3A. Wallet Card Deck */}
        <div className="xl:col-span-7 editorial-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#0F1A17] dark:text-[#F1F5F3]">
                Danh sách ví
              </h3>
              <p className="text-xs text-[#52605B] dark:text-[#90A39C] mt-0.5">
                Tổng tài sản hiện có:{' '}
                <strong className="font-display text-[#0F1A17] dark:text-[#F1F5F3] num-tabular">
                  {formatCurrency(totalBalance)}
                </strong>
              </p>
            </div>
            <Link
              to="/wallets"
              className="text-xs font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300 inline-flex items-center gap-1"
            >
              <span>Quản lý ví</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {loading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="rounded-2xl bg-[#F4F5F0] dark:bg-[#16202A] p-4 animate-pulse h-[108px]" />
              ))
            ) : activeWallets.length === 0 ? (
              <div className="sm:col-span-2 py-8 px-4 text-center rounded-2xl bg-[#F4F5F0] dark:bg-[#16202A] flex flex-col items-center gap-3">
                <p className="text-xs sm:text-sm text-[#52605B] dark:text-[#90A39C] max-w-sm">
                  Bạn chưa có ví nào. Hãy thêm Tiền mặt, Tài khoản ngân hàng hoặc MoMo để theo dõi số dư.
                </p>
                <button
                  type="button"
                  onClick={() => openOnboardingAtStep(1)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-soft-sm transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tạo ví đầu tiên</span>
                </button>
              </div>
            ) : (
              activeWallets.map((w) => (
                <div
                  key={w.id}
                  className="group rounded-2xl bg-[#F8F9F6] dark:bg-[#141D26] p-4 border border-[#0F1A17]/[0.08] dark:border-white/[0.08] hover:border-brand-600/40 dark:hover:border-brand-500/40 transition-colors flex flex-col justify-between min-h-[108px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 shadow-soft-sm"
                        style={{ backgroundColor: w.color || '#0B6E57' }}
                      >
                        <Wallet className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-display font-bold text-sm text-[#0F1A17] dark:text-[#F1F5F3] truncate">
                          {w.name}
                        </h4>
                        <span className="text-[11px] text-[#52605B] dark:text-[#90A39C]">
                          {walletTypeLabel(w.type)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-2.5 border-t border-[#0F1A17]/[0.06] dark:border-white/[0.06] flex items-baseline justify-between">
                    <span className="text-[11px] text-[#7B8A84]">Số dư</span>
                    <span className="font-display font-bold text-base text-[#0F1A17] dark:text-[#F1F5F3] num-tabular">
                      {formatCurrency(w.balance)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 3B. Category Expense Breakdown */}
        <div className="xl:col-span-5 editorial-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#0F1A17] dark:text-[#F1F5F3]">
                Chi tiêu theo danh mục
              </h3>
              <p className="text-xs text-[#52605B] dark:text-[#90A39C] mt-0.5">
                Phân bổ theo danh mục chi lớn nhất
              </p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400 inline-flex items-center gap-1"
            >
              <span>Chi tiết</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="h-44 flex items-center justify-center text-xs text-[#7B8A84]">
              Đang tải biểu đồ...
            </div>
          ) : categoryExpense.labels.length === 0 ? (
            <div className="h-44 rounded-2xl bg-[#F4F5F0] dark:bg-[#16202A] flex flex-col items-center justify-center gap-3 text-xs text-[#52605B] dark:text-[#90A39C] text-center px-4">
              <span>Chưa có dữ liệu chi tiêu tháng này</span>
              <button
                type="button"
                onClick={openManualTransactionModal}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-xl bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] hover:border-brand-500 text-[#0F1A17] dark:text-[#F1F5F3] font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ghi khoản chi đầu tiên</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="h-40">
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>

              {topCategories.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-[#0F1A17]/[0.07] dark:border-white/[0.07]">
                  {topCategories.map((cat) => (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-[#23332E] dark:text-[#D5DFDB] font-medium truncate">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <span className="font-display font-semibold text-[#0F1A17] dark:text-[#F1F5F3] num-tabular shrink-0 ml-2">
                          {formatCurrency(cat.value)} <span className="text-[#7B8A84] font-normal">({cat.pct}%)</span>
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#ECEEE8] dark:bg-[#16202A] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.max(4, cat.pct)}%`, backgroundColor: cat.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* BENTO ROW 4: Recent Transactions Ledger */}
      <section className="editorial-card p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-base text-[#0F1A17] dark:text-[#F1F5F3]">
              Giao dịch gần nhất
            </h3>
            <p className="text-xs text-[#52605B] dark:text-[#90A39C] mt-0.5">
              5 khoản thu chi mới nhất trong sổ giao dịch
            </p>
          </div>
          <Link
            to="/transactions"
            className="text-xs font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400 inline-flex items-center gap-1"
          >
            <span>Xem tất cả</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-[#0F1A17]/[0.07] dark:divide-white/[0.07]">
          {loading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#7B8A84]">
              <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
              <span>Đang tải giao dịch gần nhất...</span>
            </div>
          ) : recentTransactions.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#52605B] dark:text-[#90A39C]">
              Chưa có giao dịch nào được ghi lại.
            </div>
          ) : (
            recentTransactions.map((txn) => {
              const isIncome = txn.type === 'income'
              const isTransfer = txn.type === 'transfer'

              return (
                <div
                  key={txn.id}
                  className="py-3.5 px-2 -mx-2 rounded-xl hover:bg-[#F4F5F0]/80 dark:hover:bg-[#16202A]/80 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncome
                          ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-400'
                          : isTransfer
                            ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400'
                            : 'bg-[#ECEEE8] dark:bg-[#16202A] text-[#0F1A17] dark:text-[#F1F5F3]'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : isTransfer ? (
                        <CreditCard className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-[#0F1A17] dark:text-[#F1F5F3] truncate">
                        {txn.note || txn.category?.name || 'Giao dịch không tên'}
                      </h4>
                      <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-[#52605B] dark:text-[#90A39C] mt-0.5">
                        <span className="num-tabular">{txn.transaction_date}</span>
                        <span>•</span>
                        <span>{txn.wallet?.name}</span>
                        {txn.category?.name && (
                          <>
                            <span>•</span>
                            <span className="text-[#23332E] dark:text-[#D5DFDB] font-medium">
                              {txn.category.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`font-display font-bold text-sm num-tabular shrink-0 ${
                      isIncome
                        ? 'text-brand-700 dark:text-brand-400'
                        : isTransfer
                          ? 'text-sky-700 dark:text-sky-400'
                          : 'text-[#0F1A17] dark:text-[#F1F5F3]'
                    }`}
                  >
                    {isIncome ? '+' : isTransfer ? '' : '-'}
                    {formatCurrency(txn.amount)}
                  </span>
                </div>
              )
            })
          )}
        </div>
      </section>

      {/* UC19 Editable Quick Entry Preview Modal (Double-Bezel) */}
      {showPreviewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => {
            if (!isSavingQuick) setShowPreviewModal(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-preview-title"
            className="w-full max-w-lg rounded-[2rem] bg-white/85 dark:bg-slate-900/90 p-1.5 shadow-2xl ring-1 ring-slate-900/10 dark:ring-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-[calc(2rem-0.375rem)] bg-white dark:bg-slate-900 p-6 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-3 mb-2">
                <div>
                  <h4 id="quick-preview-title" className="font-display font-bold text-slate-900 dark:text-white text-base">
                    {previewModalMode === 'manual'
                      ? 'Ghi giao dịch mới'
                      : 'Xem trước & Xác nhận giao dịch (UC19)'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {previewModalMode === 'manual'
                      ? 'Điền số tiền, chọn ví và danh mục rồi bấm Xác nhận lưu.'
                      : 'Các trường tô viền vàng chưa được nhận diện rõ — vui lòng kiểm tra trước khi lưu.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!isSavingQuick) setShowPreviewModal(false)
                  }}
                  aria-label="Đóng hộp thoại xem trước"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {previewError && (
                <div
                  role="alert"
                  className="mt-3 mb-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{previewError}</span>
                </div>
              )}

              <form onSubmit={handlePreviewSubmit} className="space-y-4 mt-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Loại giao dịch
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'expense', label: 'Chi tiêu' },
                      { value: 'income', label: 'Thu nhập' },
                      { value: 'transfer', label: 'Chuyển tiền' }
                    ].map((opt) => {
                      const active = previewForm.type === opt.value
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setPreviewForm((prev) => ({
                              ...prev,
                              type: opt.value,
                              category_id: '',
                              to_wallet_id: opt.value === 'transfer' ? prev.to_wallet_id : ''
                            }))
                          }
                          className={`py-2 px-3 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900 dark:bg-brand-600 dark:border-brand-600'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="preview-amount" className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Số tiền (VNĐ)
                    </label>
                    <input
                      id="preview-amount"
                      type="text"
                      inputMode="numeric"
                      value={formatMoneyInput(previewForm.amount)}
                      onChange={(e) => setPreviewForm((prev) => ({ ...prev, amount: parseMoneyInput(e.target.value) }))}
                      placeholder="VD: 50.000"
                      className={`w-full rounded-full px-4 py-2.5 text-sm font-display font-bold num-tabular text-slate-900 dark:text-slate-100 border outline-none transition-colors ${
                        !(Number(previewForm.amount) > 0)
                          ? 'border-amber-400 bg-amber-50/60 dark:border-amber-500/80 dark:bg-amber-950/40'
                          : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80'
                      }`}
                    />
                  </div>

                  <div>
                    <label htmlFor="preview-date" className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Ngày giao dịch
                    </label>
                    <input
                      id="preview-date"
                      type="date"
                      value={previewForm.transaction_date}
                      onChange={(e) => {
                        setDateWasInvalid(false)
                        setPreviewForm((prev) => ({ ...prev, transaction_date: e.target.value }))
                      }}
                      className={`w-full rounded-full px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 border outline-none transition-colors ${
                        !previewForm.transaction_date || dateWasInvalid
                          ? 'border-amber-400 bg-amber-50/60 dark:border-amber-500/80 dark:bg-amber-950/40'
                          : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="preview-wallet" className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      {previewForm.type === 'transfer' ? 'Ví nguồn' : 'Ví thanh toán'}
                    </label>
                    <select
                      id="preview-wallet"
                      value={previewForm.wallet_id}
                      onChange={(e) => setPreviewForm((prev) => ({ ...prev, wallet_id: e.target.value }))}
                      className={`w-full rounded-full px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 border outline-none transition-colors ${
                        !previewForm.wallet_id
                          ? 'border-amber-400 bg-amber-50/60 dark:border-amber-500/80 dark:bg-amber-950/40'
                          : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80'
                      }`}
                    >
                      <option value="">-- Chọn ví --</option>
                      {activeWallets.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {previewForm.type === 'transfer' ? (
                    <div>
                      <label htmlFor="preview-to-wallet" className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Ví đích
                      </label>
                      <select
                        id="preview-to-wallet"
                        value={previewForm.to_wallet_id}
                        onChange={(e) => setPreviewForm((prev) => ({ ...prev, to_wallet_id: e.target.value }))}
                        className={`w-full rounded-full px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 border outline-none transition-colors ${
                          !previewForm.to_wallet_id || previewForm.to_wallet_id === previewForm.wallet_id
                            ? 'border-amber-400 bg-amber-50/60 dark:border-amber-500/80 dark:bg-amber-950/40'
                            : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80'
                        }`}
                      >
                        <option value="">-- Chọn ví đích --</option>
                        {activeWallets.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="preview-category" className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Danh mục
                      </label>
                      <select
                        id="preview-category"
                        value={previewForm.category_id}
                        onChange={(e) => setPreviewForm((prev) => ({ ...prev, category_id: e.target.value }))}
                        className={`w-full rounded-full px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 border outline-none transition-colors ${
                          !previewForm.category_id
                            ? 'border-amber-400 bg-amber-50/60 dark:border-amber-500/80 dark:bg-amber-950/40'
                            : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80'
                        }`}
                      >
                        <option value="">-- Chọn danh mục --</option>
                        {previewCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="preview-note" className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Ghi chú
                  </label>
                  <input
                    id="preview-note"
                    type="text"
                    value={previewForm.note}
                    onChange={(e) => setPreviewForm((prev) => ({ ...prev, note: e.target.value }))}
                    placeholder="Ghi chú giao dịch..."
                    className="w-full rounded-full px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80 outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={isSavingQuick}
                    onClick={() => setShowPreviewModal(false)}
                    className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingQuick}
                    className="px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-brand-600 dark:hover:bg-brand-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {isSavingQuick && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Xác nhận lưu</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Formula Explanation Modal (Double-Bezel) */}
      {showFormulaModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setShowFormulaModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sts-formula-title"
            className="w-full max-w-md rounded-[2rem] bg-white/80 dark:bg-slate-900/90 p-1.5 shadow-2xl ring-1 ring-slate-900/10 dark:ring-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-[calc(2rem-0.375rem)] bg-white dark:bg-slate-900 p-6 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <h4 id="sts-formula-title" className="font-display font-bold text-slate-900 dark:text-white text-base">
                  Công thức Safe-to-spend (Chức năng 9)
                </h4>
                <button
                  type="button"
                  onClick={() => setShowFormulaModal(false)}
                  aria-label="Đóng hộp thoại"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                Chỉ số cho biết số tiền an toàn bạn có thể tiêu hôm nay mà không lo bị thâm hụt ngân sách tháng hay thiếu tiền thanh toán các khoản định kỳ sắp tới.
              </p>
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200 mb-4 leading-relaxed">
                SafeToSpend = max(0, (Ngân sách còn lại - Khoản định kỳ sắp tới) / Số ngày còn lại)
              </div>
              <button
                type="button"
                onClick={() => setShowFormulaModal(false)}
                className="w-full py-2.5 rounded-full bg-slate-900 dark:bg-brand-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-brand-500 transition-colors cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Onboarding 3-Step Setup Wizard */}
      <OnboardingWizardModal
        isOpen={isOnboardingOpen}
        initialStep={effectiveOnboardingStep}
        existingWallets={activeWallets}
        categories={categories}
        userName={displayName}
        onClose={handleCloseOnboarding}
        onComplete={handleCompleteOnboarding}
        onDataChanged={fetchAllDashboardData}
      />

    </div>
  )
}
export default DashboardPage
