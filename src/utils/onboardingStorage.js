const ONBOARDING_DISMISSED_PREFIX = 'spendwise_onboarding_dismissed_'
const CHECKLIST_HIDDEN_PREFIX = 'spendwise_checklist_hidden_'

function getSafeStorage(storage) {
  if (storage !== undefined) return storage
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function getOnboardingStorageKey(userId) {
  return `${ONBOARDING_DISMISSED_PREFIX}${userId || 'guest'}`
}

export function getChecklistHiddenKey(userId) {
  return `${CHECKLIST_HIDDEN_PREFIX}${userId || 'guest'}`
}

export function isOnboardingDismissed(userId, storage) {
  const target = getSafeStorage(storage)
  if (!target || typeof target.getItem !== 'function') return false
  try {
    return target.getItem(getOnboardingStorageKey(userId)) === 'true'
  } catch {
    return false
  }
}

export function markOnboardingDismissed(userId, storage) {
  const target = getSafeStorage(storage)
  if (!target || typeof target.setItem !== 'function') return false
  try {
    target.setItem(getOnboardingStorageKey(userId), 'true')
    return true
  } catch {
    return false
  }
}

export function resetOnboardingDismissed(userId, storage) {
  const target = getSafeStorage(storage)
  if (!target || typeof target.removeItem !== 'function') return false
  try {
    target.removeItem(getOnboardingStorageKey(userId))
    return true
  } catch {
    return false
  }
}

export function isChecklistHidden(userId, storage) {
  const target = getSafeStorage(storage)
  if (!target || typeof target.getItem !== 'function') return false
  try {
    return target.getItem(getChecklistHiddenKey(userId)) === 'true'
  } catch {
    return false
  }
}

export function markChecklistHidden(userId, storage) {
  const target = getSafeStorage(storage)
  if (!target || typeof target.setItem !== 'function') return false
  try {
    target.setItem(getChecklistHiddenKey(userId), 'true')
    return true
  } catch {
    return false
  }
}

/**
 * Kiểm tra xem danh sách ví hiện tại có phải chỉ gồm đúng 1 ví mặc định
 * do trigger DB tạo ra (Tiền mặt, số dư 0 đ) hay không.
 * @param {Array<{ name?: string, type?: string, balance?: number, is_archived?: boolean }>} wallets
 * @returns {boolean}
 */
export function isUntouchedDefaultWalletOnly(wallets = []) {
  const activeWallets = (Array.isArray(wallets) ? wallets : []).filter(
    (w) => w && !w.is_archived
  )
  if (activeWallets.length !== 1) return false
  const [onlyWallet] = activeWallets
  const numericBalance = Number(onlyWallet.balance || 0)
  return (
    numericBalance === 0 &&
    onlyWallet.type === 'cash' &&
    normalizeLabel(onlyWallet.name) === 'tien mat'
  )
}

/**
 * Xác định có nên tự động mở hộp thoại Hướng dẫn thiết lập 3 bước khi người dùng vào Dashboard lần đầu hay không.
 * Kết hợp trạng thái đồng bộ trên DB (profiles.onboarding_completed_at), localStorage và dữ liệu tài chính thực tế.
 */
export function shouldAutoOpenOnboarding({
  userId,
  profile,
  wallets = [],
  recentTransactions = [],
  totalBudget = 0,
  storage,
} = {}) {
  if (!userId || !profile) return false
  if (profile.onboarding_completed_at) return false
  if (isOnboardingDismissed(userId, storage)) return false

  const activeWallets = (Array.isArray(wallets) ? wallets : []).filter(
    (w) => w && !w.is_archived
  )
  const hasTransactions = Array.isArray(recentTransactions) && recentTransactions.length > 0
  const hasBudget = Number(totalBudget || 0) > 0
  const hasConfiguredWallet =
    activeWallets.length > 1 ||
    activeWallets.some((w) => Number(w.balance || 0) !== 0)

  if (hasTransactions || hasBudget || hasConfiguredWallet) {
    return false
  }

  return true
}

function normalizeLabel(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim()
}

const ALLOCATION_BUCKETS = [
  { key: 'food', weight: 0.45, patterns: ['an uong', 'thuc an', 'do an', 'cafe', 'food'] },
  { key: 'bills', weight: 0.25, patterns: ['hoa don', 'nha o', 'tien nha', 'dien nuoc', 'sinh hoat', 'bill'] },
  { key: 'transport', weight: 0.15, patterns: ['di chuyen', 'xang', 'di lai', 'giao thong', 'transport'] },
  { key: 'shopping', weight: 0.15, patterns: ['mua sam', 'giai tri', 'ca nhan', 'khac', 'shopping'] },
]

/**
 * Chia tổng ngân sách tháng gợi ý sang tối đa 4 danh mục chi tiêu có sẵn trong DB.
 * Đảm bảo tổng các mục sau khi làm tròn luôn khớp chính xác 100% totalAmount.
 * @param {number} totalAmount
 * @param {Array<{ id: string, name: string, type?: string, color?: string }>} categories
 * @returns {Array<{ categoryId: string, name: string, color: string, amount: number }>}
 */
export function buildSuggestedBudgetAllocations(totalAmount, categories = []) {
  const numericTotal = Math.round(Number(totalAmount) || 0)
  const expenseCategories = (Array.isArray(categories) ? categories : []).filter(
    (cat) => cat && cat.id && (!cat.type || cat.type === 'expense')
  )

  if (numericTotal <= 0 || expenseCategories.length === 0) {
    return []
  }

  const picked = []
  const usedIds = new Set()

  for (const bucket of ALLOCATION_BUCKETS) {
    const matched = expenseCategories.find((cat) => {
      if (usedIds.has(cat.id)) return false
      const normalized = normalizeLabel(cat.name)
      return bucket.patterns.some((pattern) => normalized.includes(pattern))
    })
    if (matched) {
      usedIds.add(matched.id)
      picked.push({ category: matched, weight: bucket.weight })
    }
  }

  for (const cat of expenseCategories) {
    if (picked.length >= 4) break
    if (usedIds.has(cat.id)) continue
    usedIds.add(cat.id)
    picked.push({ category: cat, weight: 0.2 })
  }

  if (picked.length === 0) return []

  const totalWeight = picked.reduce((sum, item) => sum + item.weight, 0)
  const roundingStep = numericTotal >= 1000000 ? 50000 : numericTotal >= 100000 ? 10000 : 1000

  let allocatedSum = 0
  const allocations = picked.map((item, idx) => {
    let amount
    if (idx === picked.length - 1) {
      amount = Math.max(0, numericTotal - allocatedSum)
    } else {
      const raw = (numericTotal * item.weight) / totalWeight
      amount = Math.max(0, Math.round(raw / roundingStep) * roundingStep)
      if (allocatedSum + amount > numericTotal) {
        amount = Math.max(0, numericTotal - allocatedSum)
      }
      allocatedSum += amount
    }
    return {
      categoryId: item.category.id,
      name: item.category.name,
      color: item.category.color || '#10B981',
      amount,
    }
  })

  // Nếu làm tròn khiến mục cuối = 0 khi còn tổng dương và có nhiều hơn 1 mục, cân bằng lại nhỏ
  const nonZero = allocations.filter((item) => item.amount > 0)
  if (nonZero.length === 0) {
    allocations[0].amount = numericTotal
    return [allocations[0]]
  }

  return nonZero
}
