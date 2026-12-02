import { describe, it, expect } from 'vitest'
import {
  getOnboardingStorageKey,
  getChecklistHiddenKey,
  isOnboardingDismissed,
  markOnboardingDismissed,
  resetOnboardingDismissed,
  isChecklistHidden,
  markChecklistHidden,
  buildSuggestedBudgetAllocations,
} from '../onboardingStorage'

function createMockStorage() {
  const store = new Map()
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
  }
}

describe('onboardingStorage', () => {
  it('tách riêng khóa localStorage theo từng userId để không xung đột giữa các tài khoản', () => {
    const storage = createMockStorage()

    expect(getOnboardingStorageKey('user-a')).toBe('spendwise_onboarding_dismissed_user-a')
    expect(getChecklistHiddenKey('user-a')).toBe('spendwise_checklist_hidden_user-a')

    expect(isOnboardingDismissed('user-a', storage)).toBe(false)
    expect(isOnboardingDismissed('user-b', storage)).toBe(false)

    markOnboardingDismissed('user-a', storage)
    expect(isOnboardingDismissed('user-a', storage)).toBe(true)
    expect(isOnboardingDismissed('user-b', storage)).toBe(false)

    resetOnboardingDismissed('user-a', storage)
    expect(isOnboardingDismissed('user-a', storage)).toBe(false)
  })

  it('lưu và đọc trạng thái ẩn Checklist an toàn kể cả khi storage bị lỗi', () => {
    const storage = createMockStorage()
    expect(isChecklistHidden('user-1', storage)).toBe(false)
    expect(markChecklistHidden('user-1', storage)).toBe(true)
    expect(isChecklistHidden('user-1', storage)).toBe(true)

    const brokenStorage = {
      getItem: () => {
        throw new Error('Blocked')
      },
      setItem: () => {
        throw new Error('Blocked')
      },
    }
    expect(isChecklistHidden('user-1', brokenStorage)).toBe(false)
    expect(markChecklistHidden('user-1', brokenStorage)).toBe(false)
  })

  it('buildSuggestedBudgetAllocations chia tổng ngân sách khớp 100% vào các danh mục chi tiêu', () => {
    const categories = [
      { id: 'c-food', name: 'Ăn uống', type: 'expense', color: '#10B981' },
      { id: 'c-move', name: 'Di chuyển', type: 'expense', color: '#3B82F6' },
      { id: 'c-bill', name: 'Hóa đơn & Nhà ở', type: 'expense', color: '#F59E0B' },
      { id: 'c-shop', name: 'Mua sắm', type: 'expense', color: '#8B5CF6' },
      { id: 'c-inc', name: 'Lương', type: 'income', color: '#22C55E' },
    ]

    const result = buildSuggestedBudgetAllocations(5000000, categories)
    expect(result).toHaveLength(4)
    expect(result.every((item) => item.categoryId !== 'c-inc')).toBe(true)

    const sum = result.reduce((acc, item) => acc + item.amount, 0)
    expect(sum).toBe(5000000)
  })

  it('buildSuggestedBudgetAllocations trả mảng rỗng khi không có danh mục chi tiêu hoặc số tiền <= 0', () => {
    expect(buildSuggestedBudgetAllocations(0, [{ id: '1', name: 'Ăn uống', type: 'expense' }])).toEqual([])
    expect(buildSuggestedBudgetAllocations(5000000, [{ id: '1', name: 'Lương', type: 'income' }])).toEqual([])
    expect(buildSuggestedBudgetAllocations(5000000, [])).toEqual([])
  })
})
