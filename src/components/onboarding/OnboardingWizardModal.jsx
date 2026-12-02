import React, { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Landmark,
  Loader2,
  PieChart,
  Plus,
  ReceiptText,
  Smartphone,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from 'lucide-react'
import { createWallet, updateWallet } from '@/services/walletService'
import { setBudget } from '@/services/budgetService'
import { createTransaction } from '@/services/transactionService'
import { formatCurrency, formatMoneyInput, parseMoneyInput } from '@/utils/formatCurrency'
import { getLocalDateString } from '@/utils/date'
import {
  buildSuggestedBudgetAllocations,
  isUntouchedDefaultWalletOnly,
} from '@/utils/onboardingStorage'

const WALLET_PRESETS = [
  {
    key: 'cash',
    name: 'Tiền mặt',
    subtitle: 'Tiền trong bóp/túi hằng ngày',
    type: 'cash',
    icon: 'banknote',
    color: '#10B981',
    BadgeIcon: Banknote,
  },
  {
    key: 'bank',
    name: 'Ngân hàng',
    subtitle: 'Thẻ ATM, tài khoản nhận lương',
    type: 'bank',
    icon: 'landmark',
    color: '#0284C7',
    BadgeIcon: Landmark,
  },
  {
    key: 'ewallet',
    name: 'MoMo',
    subtitle: 'Ví điện tử MoMo / ZaloPay',
    type: 'ewallet',
    icon: 'smartphone',
    color: '#A21CAF',
    BadgeIcon: Smartphone,
  },
]

const QUICK_BALANCE_AMOUNTS = [500000, 2000000, 5000000]

const BUDGET_PRESETS = [
  { label: '3 triệu', hint: 'Sinh viên', amount: 3000000 },
  { label: '5 triệu', hint: 'Tiết kiệm', amount: 5000000 },
  { label: '8 triệu', hint: 'Đi làm', amount: 8000000 },
  { label: '12 triệu', hint: 'Gia đình', amount: 12000000 },
]

const FIRST_TXN_SAMPLES = [
  { key: 'coffee', label: 'Cà phê sáng', amount: 30000, keywords: ['an uong', 'cafe', 'do an'] },
  { key: 'lunch', label: 'Ăn trưa', amount: 45000, keywords: ['an uong', 'do an'] },
  { key: 'fuel', label: 'Đổ xăng', amount: 50000, keywords: ['di chuyen', 'xang'] },
]

function normalizeName(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim()
}

function toMoneyNumber(raw) {
  const cleaned = parseMoneyInput(raw)
  return cleaned ? Number(cleaned) || 0 : 0
}

function findMatchingExpenseCategory(expenseCategories, keywords = []) {
  if (!expenseCategories.length) return null
  const found = expenseCategories.find((cat) => {
    const normalized = normalizeName(cat.name)
    return keywords.some((kw) => normalized.includes(kw))
  })
  return found || expenseCategories[0]
}

function findMatchingExistingWallet(preset, existingWallets = []) {
  if (!Array.isArray(existingWallets) || !existingWallets.length) return null
  const presetNormalizedName = normalizeName(preset.name)
  return (
    existingWallets.find(
      (wallet) =>
        wallet &&
        !wallet.is_archived &&
        wallet.type === preset.type &&
        normalizeName(wallet.name) === presetNormalizedName
    ) || null
  )
}

export const OnboardingWizardModal = (props) => {
  if (!props.isOpen) return null
  return <OnboardingWizardDialog key={`step-${props.initialStep || 1}`} {...props} />
}

const OnboardingWizardDialog = ({
  initialStep = 1,
  existingWallets = [],
  categories = [],
  userName = '',
  onClose = () => {},
  onComplete = () => {},
  onDataChanged = () => {},
}) => {
  const expenseCategories = useMemo(
    () => (Array.isArray(categories) ? categories.filter((c) => c.type === 'expense') : []),
    [categories]
  )

  const [step, setStep] = useState(initialStep)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Step 1: Wallet setup (tự nhận diện ví mặc định sẵn có để cập nhật số dư, tránh tạo trùng)
  const hasOnlyDefaultCashWallet = useMemo(
    () => isUntouchedDefaultWalletOnly(existingWallets),
    [existingWallets]
  )
  const [walletDrafts, setWalletDrafts] = useState(() => {
    const isDefaultCashOnly = isUntouchedDefaultWalletOnly(existingWallets)
    return WALLET_PRESETS.map((preset, idx) => {
      const matchedExisting = findMatchingExistingWallet(preset, existingWallets)
      return {
        id: preset.key,
        selected:
          existingWallets.length === 0
            ? idx === 0
            : isDefaultCashOnly
              ? Boolean(matchedExisting)
              : false,
        name: matchedExisting?.name || preset.name,
        subtitle: matchedExisting
          ? Number(matchedExisting.balance || 0) === 0
            ? 'Đã tạo sẵn mặc định · Nhập số dư hiện có'
            : `Ví sẵn có (${formatCurrency(matchedExisting.balance)}) · Có thể chỉnh lại số dư`
          : preset.subtitle,
        type: preset.type,
        icon: matchedExisting?.icon || preset.icon,
        color: matchedExisting?.color || preset.color,
        balanceInput:
          matchedExisting && Number(matchedExisting.balance || 0) > 0
            ? formatMoneyInput(matchedExisting.balance)
            : '',
        existingWalletId: matchedExisting?.id || null,
        createdWalletId: null,
        savedInSession: false,
      }
    })
  })
  const [createdWalletsInSession, setCreatedWalletsInSession] = useState([])

  // Step 2: Budget setup
  const [budgetTotalInput, setBudgetTotalInput] = useState(() => formatMoneyInput(5000000))
  const [budgetAllocations, setBudgetAllocations] = useState(() =>
    buildSuggestedBudgetAllocations(5000000, expenseCategories).map((item) => ({
      ...item,
      amountInput: formatMoneyInput(item.amount),
    }))
  )

  // Step 3: First transaction (optional)
  const [txnNote, setTxnNote] = useState(FIRST_TXN_SAMPLES[0].label)
  const [txnAmountInput, setTxnAmountInput] = useState(() =>
    formatMoneyInput(FIRST_TXN_SAMPLES[0].amount)
  )
  const [txnWalletId, setTxnWalletId] = useState(() => existingWallets[0]?.id || '')
  const [txnCategoryId, setTxnCategoryId] = useState(
    () => findMatchingExpenseCategory(expenseCategories, FIRST_TXN_SAMPLES[0].keywords)?.id || ''
  )

  const allAvailableWallets = useMemo(() => {
    const byId = new Map()
    ;(existingWallets || []).forEach((w) => {
      if (w?.id) byId.set(w.id, w)
    })
    createdWalletsInSession.forEach((w) => {
      if (w?.id) byId.set(w.id, w)
    })
    return Array.from(byId.values())
  }, [existingWallets, createdWalletsInSession])

  const effectiveTxnWalletId = txnWalletId || allAvailableWallets[0]?.id || ''
  const effectiveTxnCategoryId =
    txnCategoryId ||
    findMatchingExpenseCategory(expenseCategories, FIRST_TXN_SAMPLES[0].keywords)?.id ||
    ''

  // Escape key closes modal safely
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSubmitting, onClose])

  const toggleWalletDraft = (draftId) => {
    setErrorMessage('')
    setWalletDrafts((prev) =>
      prev.map((item) =>
        item.id === draftId ? { ...item, selected: !item.selected } : item
      )
    )
  }

  const updateWalletDraft = (draftId, field, value) => {
    setErrorMessage('')
    setWalletDrafts((prev) =>
      prev.map((item) => (item.id === draftId ? { ...item, [field]: value } : item))
    )
  }

  const addCustomWalletDraft = () => {
    setErrorMessage('')
    const customId = `custom-${Date.now()}`
    setWalletDrafts((prev) => [
      ...prev,
      {
        id: customId,
        selected: true,
        isCustom: true,
        name: '',
        subtitle: 'Ví tùy chỉnh của bạn',
        type: 'cash',
        icon: 'wallet',
        color: '#0B6E57',
        balanceInput: '',
        existingWalletId: null,
        createdWalletId: null,
        savedInSession: false,
      },
    ])
  }

  const removeCustomWalletDraft = (draftId) => {
    setWalletDrafts((prev) => prev.filter((item) => item.id !== draftId))
  }

  const handleApplyTotalBudget = (rawValue) => {
    setErrorMessage('')
    const formatted = formatMoneyInput(rawValue)
    setBudgetTotalInput(formatted)
    const numeric = toMoneyNumber(formatted)
    if (numeric > 0 && expenseCategories.length > 0) {
      setBudgetAllocations(
        buildSuggestedBudgetAllocations(numeric, expenseCategories).map((item) => ({
          ...item,
          amountInput: formatMoneyInput(item.amount),
        }))
      )
    } else if (numeric === 0) {
      setBudgetAllocations((prev) => prev.map((item) => ({ ...item, amount: 0, amountInput: '' })))
    }
  }

  const handleAllocationChange = (categoryId, rawValue) => {
    setErrorMessage('')
    const formatted = formatMoneyInput(rawValue)
    const amount = toMoneyNumber(formatted)
    setBudgetAllocations((prev) => {
      const next = prev.map((item) =>
        item.categoryId === categoryId ? { ...item, amount, amountInput: formatted } : item
      )
      const nextSum = next.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
      setBudgetTotalInput(nextSum > 0 ? formatMoneyInput(nextSum) : '')
      return next
    })
  }

  const handleSelectSampleTxn = (sample) => {
    setErrorMessage('')
    setTxnNote(sample.label)
    setTxnAmountInput(formatMoneyInput(sample.amount))
    const matchedCat = findMatchingExpenseCategory(expenseCategories, sample.keywords)
    if (matchedCat) setTxnCategoryId(matchedCat.id)
  }

  // Submit Step 1 -> update existing linked wallets or create selected new wallets
  const handleStep1Submit = async () => {
    setErrorMessage('')
    const selectedToSave = walletDrafts.filter((w) => w.selected && !w.savedInSession)

    if (selectedToSave.length === 0) {
      if (allAvailableWallets.length > 0) {
        setStep(2)
        return
      }
      setErrorMessage('Vui lòng chọn ít nhất 1 ví (ví dụ: Tiền mặt) để bắt đầu theo dõi chi tiêu.')
      return
    }

    for (const draft of selectedToSave) {
      if (!draft.name.trim()) {
        setErrorMessage('Vui lòng nhập tên cho ví bạn vừa thêm.')
        return
      }
    }

    setIsSubmitting(true)
    const savedInBatch = []

    try {
      for (const draft of selectedToSave) {
        const balance = toMoneyNumber(draft.balanceInput)
        const isUpdatingExisting = Boolean(draft.existingWalletId)
        const { data, error } = isUpdatingExisting
          ? await updateWallet(draft.existingWalletId, {
              name: draft.name.trim(),
              type: draft.type,
              balance,
            })
          : await createWallet({
              name: draft.name.trim(),
              type: draft.type,
              balance,
              icon: draft.icon,
              color: draft.color,
            })

        if (error || !data) {
          throw new Error(
            error?.message ||
              (isUpdatingExisting
                ? `Không thể cập nhật ví "${draft.name}". Vui lòng thử lại.`
                : `Không thể tạo ví "${draft.name}". Vui lòng thử lại.`)
          )
        }

        savedInBatch.push(data)
        setWalletDrafts((prev) =>
          prev.map((item) =>
            item.id === draft.id
              ? {
                  ...item,
                  existingWalletId: data.id,
                  createdWalletId: isUpdatingExisting ? item.createdWalletId : data.id,
                  savedInSession: true,
                }
              : item
          )
        )
      }

      if (savedInBatch.length > 0) {
        setCreatedWalletsInSession((prev) => {
          const byId = new Map(prev.map((w) => [w.id, w]))
          savedInBatch.forEach((w) => byId.set(w.id, w))
          return Array.from(byId.values())
        })
        setTxnWalletId((prev) => prev || savedInBatch[0].id)
        await onDataChanged()
      }

      setStep(2)
    } catch (err) {
      if (savedInBatch.length > 0) {
        setCreatedWalletsInSession((prev) => {
          const byId = new Map(prev.map((w) => [w.id, w]))
          savedInBatch.forEach((w) => byId.set(w.id, w))
          return Array.from(byId.values())
        })
        await onDataChanged()
      }
      setErrorMessage(err?.message || 'Đã xảy ra lỗi khi lưu ví. Vui lòng kiểm tra kết nối mạng.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Submit Step 2 -> save monthly budgets
  const handleStep2Submit = async () => {
    setErrorMessage('')
    const activeItems = budgetAllocations.filter((item) => toMoneyNumber(item.amountInput) > 0)

    if (activeItems.length === 0) {
      setErrorMessage('Nhập số tiền dự kiến tháng này hoặc bấm "Bỏ qua bước này" để tiếp tục.')
      return
    }

    setIsSubmitting(true)
    const now = new Date()
    const currentMonth = now.getMonth() + 1
    const currentYear = now.getFullYear()

    try {
      for (const item of activeItems) {
        const limit = toMoneyNumber(item.amountInput)
        const { error } = await setBudget({
          category_id: item.categoryId,
          month: currentMonth,
          year: currentYear,
          amount_limit: limit,
        })
        if (error) {
          throw new Error(error.message || `Không thể lưu ngân sách cho mục "${item.name}".`)
        }
      }
      await onDataChanged()
      setStep(3)
    } catch (err) {
      setErrorMessage(err?.message || 'Không thể lưu ngân sách lúc này. Bạn có thể bấm "Bỏ qua bước này" để cài đặt sau.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Submit Step 3 -> save optional first transaction & finish
  const handleStep3Submit = async () => {
    setErrorMessage('')
    const amount = toMoneyNumber(txnAmountInput)

    if (amount <= 0) {
      setErrorMessage('Vui lòng nhập số tiền lớn hơn 0 hoặc bấm "Bỏ qua, vào trang chủ".')
      return
    }
    if (!effectiveTxnWalletId) {
      setErrorMessage('Chưa có ví nào để ghi nhận giao dịch. Hãy quay lại Bước 1 tạo ví trước nhé.')
      return
    }
    if (!effectiveTxnCategoryId) {
      setErrorMessage('Vui lòng chọn 1 danh mục chi tiêu.')
      return
    }

    setIsSubmitting(true)
    try {
      const { error } = await createTransaction({
        type: 'expense',
        amount,
        wallet_id: effectiveTxnWalletId,
        category_id: effectiveTxnCategoryId,
        transaction_date: getLocalDateString(),
        note: txnNote.trim() || 'Giao dịch đầu tiên',
      })
      if (error) {
        throw new Error(error.message || 'Không thể lưu giao dịch đầu tiên.')
      }
      await onComplete({ savedFirstTransaction: true })
    } catch (err) {
      setErrorMessage(err?.message || 'Không thể lưu giao dịch. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const totalAllocated = budgetAllocations.reduce(
    (sum, item) => sum + toMoneyNumber(item.amountInput),
    0
  )

  const stepsMeta = [
    { num: 1, label: 'Tạo ví tiền', icon: Wallet },
    { num: 2, label: 'Đặt ngân sách', icon: PieChart },
    { num: 3, label: 'Ghi khoản đầu', icon: ReceiptText },
  ]

  const greetingName = userName ? `, ${userName}` : ''

  const modalMarkup = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061310]/65 backdrop-blur-sm p-3 sm:p-5 animate-fade-in"
      onClick={() => {
        if (!isSubmitting) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-wizard-title"
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-[2rem] bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-5 sm:px-7 pt-5 pb-4 bg-[#F4F5F0] dark:bg-[#0D131A] border-b border-[#0F1A17]/[0.07] dark:border-white/[0.07]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800/60 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
                <Sparkles className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
                <span>Thiết lập nhanh trong 1 phút</span>
              </div>
              <h2
                id="onboarding-wizard-title"
                className="mt-2 font-display font-bold text-xl sm:text-2xl text-[#0F1A17] dark:text-[#F1F5F3]"
              >
                Chào mừng{greetingName} đến với SpendWise
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#52605B] dark:text-[#90A39C]">
                Làm theo 3 bước đơn giản dưới đây để ứng dụng khớp ngay với tiền thực tế của bạn.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Đóng hướng dẫn thiết lập"
              className="w-9 h-9 rounded-xl bg-white dark:bg-[#16202A] hover:bg-[#ECEEE8] dark:hover:bg-[#1E2B38] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] text-[#52605B] dark:text-[#90A39C] flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 3-step Progress Indicator */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {stepsMeta.map((s) => {
              const Icon = s.icon
              const isActive = step === s.num
              const isDone = step > s.num
              return (
                <button
                  key={s.num}
                  type="button"
                  disabled={isSubmitting || (s.num === 3 && allAvailableWallets.length === 0)}
                  onClick={() => {
                    setErrorMessage('')
                    setStep(s.num)
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                    isActive
                      ? 'bg-[#07221B] dark:bg-brand-600 text-white border-[#07221B] dark:border-brand-500 shadow-soft-sm'
                      : isDone
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                        : 'bg-white dark:bg-[#16202A] text-[#52605B] dark:text-[#90A39C] border-[#0F1A17]/[0.08] dark:border-white/[0.08]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#F4F5F0] dark:bg-[#0D131A] text-[#52605B] dark:text-[#90A39C]'
                    }`}
                  >
                    {isDone ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] opacity-75 leading-none">Bước {s.num}</div>
                    <div className="text-xs font-semibold truncate mt-0.5">{s.label}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-4">
          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-200 text-xs sm:text-sm flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* STEP 1: WALLETS */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#0F1A17] dark:text-[#F1F5F3]">
                  1. Hiện bạn đang giữ tiền ở đâu?
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#52605B] dark:text-[#90A39C]">
                  Chọn những nơi bạn hay dùng để thanh toán và nhập số tiền hiện có (có thể để trống nếu là 0 đ).
                </p>
              </div>

              {allAvailableWallets.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      {hasOnlyDefaultCashWallet && createdWalletsInSession.length === 0
                        ? 'SpendWise đã tạo sẵn ví Tiền mặt mặc định — bạn chỉ cần nhập số dư hiện có hoặc chọn thêm ví bên dưới:'
                        : `Bạn đã có ${allAvailableWallets.length} ví sẵn sàng:`}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {allAvailableWallets.map((wallet) => (
                      <span
                        key={wallet.id}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#10171E] border border-emerald-200/80 dark:border-emerald-800/60 text-xs font-medium text-[#0F1A17] dark:text-[#F1F5F3] num-tabular"
                      >
                        {wallet.name}: {formatCurrency(wallet.balance)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {walletDrafts.map((draft) => {
                  const preset = WALLET_PRESETS.find((p) => p.key === draft.id)
                  const BadgeIcon = preset?.BadgeIcon || Wallet
                  const alreadySaved = Boolean(draft.savedInSession)
                  const isLinkedExisting = Boolean(draft.existingWalletId) && !alreadySaved

                  return (
                    <div
                      key={draft.id}
                      className={`rounded-2xl border p-4 transition-all ${
                        draft.selected
                          ? 'bg-brand-50/50 dark:bg-brand-950/30 border-brand-500/60 dark:border-brand-500/50 shadow-soft-sm'
                          : 'bg-[#F8F9F6] dark:bg-[#16202A]/60 border-[#0F1A17]/[0.08] dark:border-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          disabled={alreadySaved || isSubmitting}
                          onClick={() => toggleWalletDraft(draft.id)}
                          className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer disabled:cursor-default"
                        >
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              draft.selected
                                ? 'bg-[#07221B] dark:bg-brand-600 border-[#07221B] dark:border-brand-500 text-white'
                                : 'bg-white dark:bg-[#10171E] border-[#0F1A17]/20 dark:border-white/20'
                            }`}
                          >
                            {draft.selected && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: draft.color }}
                          >
                            <BadgeIcon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="font-semibold text-sm text-[#0F1A17] dark:text-[#F1F5F3] truncate">
                              {draft.name || 'Ví mới'}
                              {alreadySaved && (
                                <span className="ml-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                                  (Đã lưu)
                                </span>
                              )}
                              {isLinkedExisting && (
                                <span className="ml-2 text-[11px] font-medium text-brand-700 dark:text-brand-300">
                                  (Ví sẵn có)
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#52605B] dark:text-[#90A39C] truncate">
                              {draft.subtitle}
                            </div>
                          </div>
                        </button>

                        {draft.isCustom && !alreadySaved && (
                          <button
                            type="button"
                            onClick={() => removeCustomWalletDraft(draft.id)}
                            aria-label="Xóa dòng ví này"
                            className="w-8 h-8 rounded-lg text-[#52605B] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {draft.selected && !alreadySaved && (
                        <div className="mt-3.5 pt-3.5 border-t border-[#0F1A17]/[0.07] dark:border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#52605B] dark:text-[#90A39C] mb-1">
                              Tên ví hiển thị
                            </label>
                            <input
                              type="text"
                              value={draft.name}
                              onChange={(e) => updateWalletDraft(draft.id, 'name', e.target.value)}
                              placeholder="Ví dụ: Tiền mặt, VCB..."
                              className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.12] dark:border-white/[0.12] text-sm text-[#0F1A17] dark:text-[#F1F5F3] outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#52605B] dark:text-[#90A39C] mb-1">
                              Số tiền hiện có (₫)
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={draft.balanceInput}
                              onChange={(e) =>
                                updateWalletDraft(
                                  draft.id,
                                  'balanceInput',
                                  formatMoneyInput(e.target.value)
                                )
                              }
                              placeholder="0"
                              className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.12] dark:border-white/[0.12] text-sm font-display font-bold num-tabular text-[#0F1A17] dark:text-[#F1F5F3] outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20"
                            />
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {QUICK_BALANCE_AMOUNTS.map((amt) => (
                                <button
                                  key={amt}
                                  type="button"
                                  onClick={() =>
                                    updateWalletDraft(
                                      draft.id,
                                      'balanceInput',
                                      formatMoneyInput(amt)
                                    )
                                  }
                                  className="px-2 py-0.5 rounded-md bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] hover:border-brand-500 text-[11px] font-medium text-[#3F4E49] dark:text-[#C7D3CE] transition-colors cursor-pointer num-tabular"
                                >
                                  {amt >= 1000000 ? `${amt / 1000000}tr` : `${amt / 1000}k`}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={addCustomWalletDraft}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-[#0F1A17]/20 dark:border-white/20 hover:border-brand-600 text-xs font-semibold text-[#3F4E49] dark:text-[#C7D3CE] hover:text-brand-700 dark:hover:text-brand-300 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm ví khác</span>
              </button>
            </div>
          )}

          {/* STEP 2: MONTHLY BUDGET */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#0F1A17] dark:text-[#F1F5F3]">
                  2. Tháng này bạn dự định chi tối đa bao nhiêu?
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#52605B] dark:text-[#90A39C]">
                  SpendWise sẽ chia mức này theo số ngày còn lại trong tháng để báo{' '}
                  <strong className="text-[#0F1A17] dark:text-white">Hôm nay được tiêu bao nhiêu</strong> cho an toàn.
                </p>
              </div>

              {expenseCategories.length === 0 ? (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
                  Chưa tìm thấy danh mục chi tiêu để gán ngân sách. Bạn có thể bấm{' '}
                  <strong>Bỏ qua bước này</strong> và tạo danh mục sau.
                </div>
              ) : (
                <>
                  <div className="p-4 rounded-2xl bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] space-y-3">
                    <label className="block text-xs font-semibold text-[#3F4E49] dark:text-[#C7D3CE]">
                      Chọn nhanh hoặc nhập tổng hạn mức tháng này (₫)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {BUDGET_PRESETS.map((preset) => {
                        const isSelected = toMoneyNumber(budgetTotalInput) === preset.amount
                        return (
                          <button
                            key={preset.amount}
                            type="button"
                            onClick={() => handleApplyTotalBudget(preset.amount)}
                            className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#07221B] dark:bg-brand-600 text-white border-[#07221B] dark:border-brand-500 shadow-soft-sm'
                                : 'bg-white dark:bg-[#10171E] text-[#0F1A17] dark:text-[#F1F5F3] border-[#0F1A17]/[0.1] dark:border-white/[0.1] hover:border-brand-500'
                            }`}
                          >
                            <div className="font-display font-bold text-sm num-tabular">
                              {preset.label}
                            </div>
                            <div
                              className={`text-[11px] ${
                                isSelected
                                  ? 'text-emerald-100/85'
                                  : 'text-[#52605B] dark:text-[#90A39C]'
                              }`}
                            >
                              {preset.hint}
                            </div>
                          </button>
                        )
                      })}
                    </div>

                    <input
                      type="text"
                      inputMode="numeric"
                      value={budgetTotalInput}
                      onChange={(e) => handleApplyTotalBudget(e.target.value)}
                      placeholder="Ví dụ: 5.000.000"
                      className="w-full h-11 px-4 rounded-xl bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.12] dark:border-white/[0.12] font-display font-bold text-base num-tabular text-[#0F1A17] dark:text-[#F1F5F3] outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>

                  {/* Suggested Breakdown */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#52605B] dark:text-[#90A39C]">
                      <span className="font-semibold">Gợi ý chia vào các nhóm chính (chỉnh được):</span>
                      <span className="font-display font-bold text-[#0F1A17] dark:text-[#F1F5F3] num-tabular">
                        Tổng: {formatCurrency(totalAllocated)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {budgetAllocations.map((item) => (
                        <div
                          key={item.categoryId}
                          className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-[#16202A]/70 border border-[#0F1A17]/[0.08] dark:border-white/[0.08]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="text-xs sm:text-sm font-medium text-[#0F1A17] dark:text-[#F1F5F3] truncate">
                              {item.name}
                            </span>
                          </div>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={item.amountInput}
                            onChange={(e) =>
                              handleAllocationChange(item.categoryId, e.target.value)
                            }
                            aria-label={`Ngân sách cho ${item.name}`}
                            className="w-28 h-9 px-2.5 rounded-lg bg-[#F4F5F0] dark:bg-[#10171E] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] text-right font-display font-bold text-xs sm:text-sm num-tabular text-[#0F1A17] dark:text-[#F1F5F3] outline-none focus:border-brand-600"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* STEP 3: FIRST TRANSACTION (OPTIONAL) */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#0F1A17] dark:text-[#F1F5F3]">
                  3. Ghi thử 1 khoản chi đầu tiên (Không bắt buộc)
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#52605B] dark:text-[#90A39C]">
                  Bấm 1 mẫu có sẵn hoặc tự gõ khoản bạn vừa tiêu hôm nay để xem biểu đồ hoạt động ngay.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {FIRST_TXN_SAMPLES.map((sample) => {
                  const active =
                    txnNote === sample.label && toMoneyNumber(txnAmountInput) === sample.amount
                  return (
                    <button
                      key={sample.key}
                      type="button"
                      onClick={() => handleSelectSampleTxn(sample)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer num-tabular ${
                        active
                          ? 'bg-[#07221B] dark:bg-brand-600 text-white border-[#07221B] dark:border-brand-500 shadow-soft-sm'
                          : 'bg-[#F4F5F0] dark:bg-[#16202A] text-[#23332E] dark:text-[#D5DFDB] border-[#0F1A17]/[0.08] dark:border-white/[0.08] hover:border-brand-500'
                      }`}
                    >
                      {sample.label} · {formatCurrency(sample.amount)}
                    </button>
                  )
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.08] dark:border-white/[0.08]">
                <div>
                  <label className="block text-[11px] font-semibold text-[#52605B] dark:text-[#90A39C] mb-1">
                    Số tiền đã chi (₫)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={txnAmountInput}
                    onChange={(e) => {
                      setErrorMessage('')
                      setTxnAmountInput(formatMoneyInput(e.target.value))
                    }}
                    placeholder="30.000"
                    className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.12] dark:border-white/[0.12] font-display font-bold text-base num-tabular text-[#0F1A17] dark:text-[#F1F5F3] outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#52605B] dark:text-[#90A39C] mb-1">
                    Trừ từ ví nào?
                  </label>
                  <select
                    value={effectiveTxnWalletId}
                    onChange={(e) => setTxnWalletId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.12] dark:border-white/[0.12] text-sm text-[#0F1A17] dark:text-[#F1F5F3] outline-none focus:border-brand-600"
                  >
                    {allAvailableWallets.length === 0 ? (
                      <option value="">Chưa có ví nào</option>
                    ) : (
                      allAvailableWallets.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name} ({formatCurrency(w.balance)})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#52605B] dark:text-[#90A39C] mb-1">
                    Danh mục
                  </label>
                  <select
                    value={effectiveTxnCategoryId}
                    onChange={(e) => setTxnCategoryId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.12] dark:border-white/[0.12] text-sm text-[#0F1A17] dark:text-[#F1F5F3] outline-none focus:border-brand-600"
                  >
                    {expenseCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#52605B] dark:text-[#90A39C] mb-1">
                    Ghi chú
                  </label>
                  <input
                    type="text"
                    value={txnNote}
                    onChange={(e) => setTxnNote(e.target.value)}
                    placeholder="Ví dụ: Cà phê sáng"
                    className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.12] dark:border-white/[0.12] text-sm text-[#0F1A17] dark:text-[#F1F5F3] outline-none focus:border-brand-600"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-7 py-4 bg-[#F4F5F0] dark:bg-[#0D131A] border-t border-[#0F1A17]/[0.07] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
          <div>
            {step === 1 ? (
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="h-10 px-3.5 rounded-xl text-xs sm:text-sm font-semibold text-[#52605B] dark:text-[#90A39C] hover:text-[#0F1A17] dark:hover:text-white hover:bg-white/70 dark:hover:bg-[#16202A] transition-colors cursor-pointer disabled:opacity-50"
              >
                Để sau, tự khám phá
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setErrorMessage('')
                  setStep((prev) => Math.max(1, prev - 1))
                }}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white dark:bg-[#16202A] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] text-xs sm:text-sm font-semibold text-[#3F4E49] dark:text-[#C7D3CE] hover:bg-[#ECEEE8] dark:hover:bg-[#1E2B38] transition-colors cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step === 2 && (
              <button
                type="button"
                onClick={() => {
                  setErrorMessage('')
                  setStep(3)
                }}
                disabled={isSubmitting}
                className="h-10 px-3.5 rounded-xl text-xs sm:text-sm font-semibold text-[#52605B] dark:text-[#90A39C] hover:text-[#0F1A17] dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                Bỏ qua bước này
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={() => onComplete({ savedFirstTransaction: false })}
                disabled={isSubmitting}
                className="h-10 px-3.5 rounded-xl text-xs sm:text-sm font-semibold text-[#52605B] dark:text-[#90A39C] hover:text-[#0F1A17] dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                Bỏ qua, vào trang chủ
              </button>
            )}

            {step === 1 && (
              <button
                type="button"
                onClick={handleStep1Submit}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 text-white text-xs sm:text-sm font-semibold shadow-soft-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Lưu ví &amp; Tiếp tục</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={handleStep2Submit}
                disabled={isSubmitting || expenseCategories.length === 0}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 text-white text-xs sm:text-sm font-semibold shadow-soft-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Lưu ngân sách &amp; Tiếp tục</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={handleStep3Submit}
                disabled={isSubmitting || allAvailableWallets.length === 0}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 text-white text-xs sm:text-sm font-semibold shadow-soft-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Lưu &amp; Hoàn tất</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modalMarkup, document.body) : modalMarkup
}

export default OnboardingWizardModal
