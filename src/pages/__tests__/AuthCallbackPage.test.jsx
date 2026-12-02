// @vitest-environment jsdom
import React, { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LazyMotion, domMax } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { getSessionMock, exchangeCodeForSessionMock, verifyOtpTokenHashMock } = vi.hoisted(() => ({
  getSessionMock: vi.fn(),
  exchangeCodeForSessionMock: vi.fn(),
  verifyOtpTokenHashMock: vi.fn(),
}))

vi.mock('@/lib/supabaseClient', () => ({
  supabase: {
    auth: {
      getSession: getSessionMock,
    },
  },
}))

vi.mock('@/services/authService', () => ({
  exchangeCodeForSession: exchangeCodeForSessionMock,
  verifyOtpTokenHash: verifyOtpTokenHashMock,
}))

import AuthCallbackPage from '../AuthCallbackPage'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

async function flushMicrotasks(rounds = 6) {
  for (let i = 0; i < rounds; i += 1) {
    await Promise.resolve()
  }
}

describe('AuthCallbackPage under React StrictMode', () => {
  let container
  let root

  beforeEach(() => {
    vi.useFakeTimers()
    getSessionMock.mockReset()
    exchangeCodeForSessionMock.mockReset()
    verifyOtpTokenHashMock.mockReset()
    sessionStorage.clear()
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    await act(async () => {
      root.unmount()
    })
    container.remove()
    vi.useRealTimers()
  })

  function renderCallback() {
    return act(async () => {
      root.render(
        <StrictMode>
          <LazyMotion features={domMax}>
            <MemoryRouter initialEntries={['/auth/callback']}>
              <Routes>
                <Route path="/auth/callback" element={<AuthCallbackPage />} />
                <Route path="/" element={<div data-testid="dashboard">Dashboard</div>} />
                <Route path="/transactions" element={<div data-testid="txns">Transactions</div>} />
                <Route path="/login" element={<div data-testid="login">Login</div>} />
              </Routes>
            </MemoryRouter>
          </LazyMotion>
        </StrictMode>
      )
    })
  }

  it('hoàn tất xác thực và điều hướng về Dashboard khi detectSessionInUrl đã có session dưới StrictMode', async () => {
    window.history.replaceState({}, '', '/auth/callback?code=oauth-pkce-code')

    let resolveSession
    getSessionMock.mockReturnValue(
      new Promise((resolve) => {
        resolveSession = resolve
      })
    )

    await renderCallback()
    expect(container.textContent).toContain('Đang hoàn tất xác thực...')

    await act(async () => {
      resolveSession({ data: { session: { user: { id: 'user-1' } } }, error: null })
      await flushMicrotasks()
    })

    expect(window.location.pathname).toBe('/auth/callback')
    expect(window.location.search).toBe('')
    expect(container.textContent).toContain('Xác thực thành công!')
    expect(exchangeCodeForSessionMock).not.toHaveBeenCalled()

    await act(async () => {
      vi.advanceTimersByTime(450)
    })

    expect(container.querySelector('[data-testid="dashboard"]')).not.toBeNull()
  })

  it('chỉ gọi exchangeCodeForSession đúng 1 lần dưới StrictMode và điều hướng theo next', async () => {
    window.history.replaceState({}, '', '/auth/callback?code=one-time-pkce&next=%2Ftransactions')

    getSessionMock.mockResolvedValue({ data: { session: null }, error: null })
    exchangeCodeForSessionMock.mockResolvedValue({
      data: { session: { user: { id: 'user-2' } } },
      error: null,
    })

    await renderCallback()
    await act(async () => {
      await flushMicrotasks()
    })

    expect(exchangeCodeForSessionMock).toHaveBeenCalledTimes(1)
    expect(exchangeCodeForSessionMock).toHaveBeenCalledWith('one-time-pkce')
    expect(container.textContent).toContain('Xác thực thành công!')

    await act(async () => {
      vi.advanceTimersByTime(450)
    })

    expect(container.querySelector('[data-testid="txns"]')).not.toBeNull()
  })

  it('hiển thị trạng thái lỗi rõ ràng khi không có session và không có code', async () => {
    window.history.replaceState({}, '', '/auth/callback')

    getSessionMock.mockResolvedValue({ data: { session: null }, error: null })

    await renderCallback()
    await act(async () => {
      await flushMicrotasks()
    })

    expect(container.textContent).toContain('Không thể hoàn tất xác thực')
    expect(container.textContent).toContain('Quay lại trang đăng nhập')
  })
})
