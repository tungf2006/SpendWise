// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OnboardingWizardModal } from '../OnboardingWizardModal'

const { mockCreateWallet, mockUpdateWallet, mockSetBudget, mockCreateTransaction } = vi.hoisted(
  () => ({
    mockCreateWallet: vi.fn(),
    mockUpdateWallet: vi.fn(),
    mockSetBudget: vi.fn(),
    mockCreateTransaction: vi.fn(),
  })
)

vi.mock('@/services/walletService', () => ({
  createWallet: (...args) => mockCreateWallet(...args),
  updateWallet: (...args) => mockUpdateWallet(...args),
}))

vi.mock('@/services/budgetService', () => ({
  setBudget: (...args) => mockSetBudget(...args),
}))

vi.mock('@/services/transactionService', () => ({
  createTransaction: (...args) => mockCreateTransaction(...args),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

async function flushMicrotasks(rounds = 6) {
  for (let i = 0; i < rounds; i += 1) {
    await Promise.resolve()
  }
}

describe('OnboardingWizardModal - Step 1 default wallet sync', () => {
  let container
  let root

  beforeEach(() => {
    vi.clearAllMocks()
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    await act(async () => {
      root.unmount()
    })
    container.remove()
    document.body.innerHTML = ''
  })

  it('tự chọn sẵn ví Tiền mặt mặc định (0 đ) và gọi updateWallet thay vì tạo trùng', async () => {
    const defaultCashWallet = {
      id: 'wallet-default-cash',
      name: 'Tiền mặt',
      type: 'cash',
      balance: 0,
      icon: 'wallet',
      color: '#10B981',
      is_archived: false,
    }

    mockUpdateWallet.mockResolvedValue({
      data: { ...defaultCashWallet, balance: 2000000 },
      error: null,
    })

    const onDataChanged = vi.fn().mockResolvedValue(undefined)

    await act(async () => {
      root.render(
        <OnboardingWizardModal
          isOpen
          initialStep={1}
          existingWallets={[defaultCashWallet]}
          categories={[{ id: 'cat-food', name: 'Ăn uống', type: 'expense', color: '#10B981' }]}
          userName="Người dùng mới"
          onClose={vi.fn()}
          onComplete={vi.fn()}
          onDataChanged={onDataChanged}
        />
      )
    })

    expect(document.body.textContent).toContain('SpendWise đã tạo sẵn ví Tiền mặt mặc định')

    const buttons = Array.from(document.querySelectorAll('button'))
    const twoMillionBtn = buttons.find((btn) => btn.textContent?.trim() === '2tr')
    expect(twoMillionBtn).toBeTruthy()

    await act(async () => {
      twoMillionBtn.click()
    })

    const saveNextBtn = Array.from(document.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes('Lưu ví & Tiếp tục')
    )
    expect(saveNextBtn).toBeTruthy()

    await act(async () => {
      saveNextBtn.click()
      await flushMicrotasks()
    })

    expect(mockUpdateWallet).toHaveBeenCalledWith('wallet-default-cash', {
      name: 'Tiền mặt',
      type: 'cash',
      balance: 2000000,
    })
    expect(mockCreateWallet).not.toHaveBeenCalled()
    expect(onDataChanged).toHaveBeenCalledTimes(1)
    expect(document.body.textContent).toContain('2. Tháng này bạn dự định chi tối đa bao nhiêu?')
  })
})
