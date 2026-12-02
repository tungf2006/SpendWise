import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  PWA_BANNER_DISMISSED_KEY,
  detectIosDevice,
  isRunningStandalone,
  readBannerDismissed,
  writeBannerDismissed,
} from '../usePwaInstall'
import { applyThemeToDocument } from '@/context/themeUtils'

describe('PWA install detection helpers', () => {
  it('nhận diện chế độ standalone qua matchMedia', () => {
    const fakeWin = {
      matchMedia: (query) => ({ matches: query === '(display-mode: standalone)' }),
      navigator: {},
      document: { referrer: '' },
    }
    expect(isRunningStandalone(fakeWin)).toBe(true)
  })

  it('nhận diện chế độ standalone qua iOS navigator.standalone', () => {
    const fakeWin = {
      matchMedia: () => ({ matches: false }),
      navigator: { standalone: true },
      document: { referrer: '' },
    }
    expect(isRunningStandalone(fakeWin)).toBe(true)
  })

  it('trả về false khi chạy trên trình duyệt thường', () => {
    const fakeWin = {
      matchMedia: () => ({ matches: false }),
      navigator: { standalone: false },
      document: { referrer: 'https://spendwise.app/' },
    }
    expect(isRunningStandalone(fakeWin)).toBe(false)
  })

  it('nhận diện đúng iOS Safari vs iOS Chrome vs Android Chrome', () => {
    const iosSafari = detectIosDevice({
      navigator: {
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
        platform: 'iPhone',
        maxTouchPoints: 5,
      },
    })
    expect(iosSafari).toEqual({ isIos: true, isIosSafari: true })

    const iosChrome = detectIosDevice({
      navigator: {
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1',
        platform: 'iPhone',
        maxTouchPoints: 5,
      },
    })
    expect(iosChrome).toEqual({ isIos: true, isIosSafari: false })

    const androidChrome = detectIosDevice({
      navigator: {
        userAgent:
          'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
        platform: 'Linux armv81',
        maxTouchPoints: 5,
      },
    })
    expect(androidChrome).toEqual({ isIos: false, isIosSafari: false })
  })

  it('lưu và đọc trạng thái ẩn banner an toàn với storage', () => {
    const store = new Map()
    const storage = {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, val) => store.set(key, String(val)),
    }

    expect(readBannerDismissed(storage)).toBe(false)
    expect(writeBannerDismissed(storage)).toBe(true)
    expect(store.get(PWA_BANNER_DISMISSED_KEY)).toBe('true')
    expect(readBannerDismissed(storage)).toBe(true)
  })
})

describe('PWA theme-color sync & manifest integrity', () => {
  it('đồng bộ theme-color và thanh trạng thái iOS đúng bảng màu Emerald Vault', () => {
    const attrs = {}
    const fakeDoc = {
      documentElement: {
        classList: { toggle: () => {} },
        style: {},
      },
      querySelector: (selector) => ({
        setAttribute: (name, value) => {
          attrs[selector] = `${name}:${value}`
        },
      }),
    }

    applyThemeToDocument('light', fakeDoc)
    expect(attrs['meta[name="theme-color"]']).toBe('content:#F4F5F0')
    expect(attrs['meta[name="apple-mobile-web-app-status-bar-style"]']).toBe('content:default')

    applyThemeToDocument('dark', fakeDoc)
    expect(attrs['meta[name="theme-color"]']).toBe('content:#090D11')
    expect(attrs['meta[name="apple-mobile-web-app-status-bar-style"]']).toBe(
      'content:black-translucent'
    )
  })

  it('public/manifest.json hợp lệ và đủ cấu hình cài đặt Standalone + Shortcuts', () => {
    const manifestPath = path.resolve(process.cwd(), 'public', 'manifest.json')
    const raw = fs.readFileSync(manifestPath, 'utf-8')
    const manifest = JSON.parse(raw)

    expect(manifest.id).toBe('/')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/')
    expect(Array.isArray(manifest.icons)).toBe(true)
    expect(manifest.icons.some((icon) => icon.sizes === '192x192')).toBe(true)
    expect(manifest.icons.some((icon) => icon.sizes === '512x512')).toBe(true)
    expect(Array.isArray(manifest.shortcuts)).toBe(true)
    expect(manifest.shortcuts.length).toBeGreaterThanOrEqual(3)
  })
})
