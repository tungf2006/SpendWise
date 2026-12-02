import { useCallback, useEffect, useState } from 'react'

export const PWA_BANNER_DISMISSED_KEY = 'spendwise_pwa_banner_dismissed'

/**
 * Kiểm tra ứng dụng có đang chạy dưới dạng Standalone App (đã cài ra màn hình chính / Desktop PWA).
 */
export function isRunningStandalone(win = typeof window !== 'undefined' ? window : null) {
  if (!win) return false

  try {
    if (win.matchMedia?.('(display-mode: standalone)')?.matches) return true
    if (win.matchMedia?.('(display-mode: window-controls-overlay)')?.matches) return true
  } catch {
    // ignore matchMedia errors in restricted environments
  }

  if (win.navigator?.standalone === true) return true
  if (win.document?.referrer?.startsWith('android-app://')) return true

  return false
}

/**
 * Nhận diện thiết bị iOS / iPadOS (nơi trình duyệt không phát sự kiện beforeinstallprompt).
 */
export function detectIosDevice(win = typeof window !== 'undefined' ? window : null) {
  if (!win?.navigator) return { isIos: false, isIosSafari: false }

  const ua = String(win.navigator.userAgent || '')
  const platform = String(win.navigator.platform || '')
  const maxTouchPoints = Number(win.navigator.maxTouchPoints || 0)

  const isIos =
    /iPad|iPhone|iPod/i.test(ua) ||
    (platform === 'MacIntel' && maxTouchPoints > 1)

  const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)
  const isSafariEngine = /Safari/i.test(ua) && !isOtherIosBrowser

  return {
    isIos,
    isIosSafari: isIos && isSafariEngine,
  }
}

export function readBannerDismissed(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage || typeof storage.getItem !== 'function') return false
  try {
    return storage.getItem(PWA_BANNER_DISMISSED_KEY) === 'true'
  } catch {
    return false
  }
}

export function writeBannerDismissed(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage || typeof storage.setItem !== 'function') return false
  try {
    storage.setItem(PWA_BANNER_DISMISSED_KEY, 'true')
    return true
  } catch {
    return false
  }
}

/**
 * Hook quản lý luồng cài đặt SpendWise PWA trên Android, Desktop và iOS.
 */
export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(() => isRunningStandalone())
  const [isDismissed, setIsDismissed] = useState(() => readBannerDismissed())
  const [installing, setInstalling] = useState(false)
  const [{ isIos, isIosSafari }] = useState(() => detectIosDevice())

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault()
      setDeferredPrompt(event)
    }

    const handleAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    const standaloneQuery = window.matchMedia?.('(display-mode: standalone)')
    const handleDisplayModeChange = (event) => {
      if (event.matches) {
        setIsInstalled(true)
        setDeferredPrompt(null)
      }
    }

    if (standaloneQuery?.addEventListener) {
      standaloneQuery.addEventListener('change', handleDisplayModeChange)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
      if (standaloneQuery?.removeEventListener) {
        standaloneQuery.removeEventListener('change', handleDisplayModeChange)
      }
    }
  }, [])

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt || typeof deferredPrompt.prompt !== 'function') {
      return { outcome: 'unavailable' }
    }

    setInstalling(true)
    try {
      await deferredPrompt.prompt()
      const choiceResult = await deferredPrompt.userChoice
      const outcome = choiceResult?.outcome === 'accepted' ? 'accepted' : 'dismissed'
      if (outcome === 'accepted') {
        setIsInstalled(true)
      }
      setDeferredPrompt(null)
      return { outcome }
    } catch {
      return { outcome: 'error' }
    } finally {
      setInstalling(false)
    }
  }, [deferredPrompt])

  const dismissBanner = useCallback(() => {
    setIsDismissed(true)
    writeBannerDismissed()
  }, [])

  const canPromptInstall = Boolean(deferredPrompt) && !isInstalled
  const shouldShowBanner = !isInstalled && !isDismissed && (canPromptInstall || isIos)

  return {
    isInstalled,
    canPromptInstall,
    installing,
    isIos,
    isIosSafari,
    shouldShowBanner,
    promptInstall,
    dismissBanner,
  }
}

export default usePwaInstall
