import React, { useEffect, useState } from 'react'
import { Wifi, WifiOff } from 'lucide-react'

/**
 * Thanh thông báo trạng thái kết nối mạng gọn nhẹ cho chế độ PWA.
 */
export const NetworkStatusBanner = () => {
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  )
  const [justReconnected, setJustReconnected] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    let reconnectTimer = null

    const handleOffline = () => {
      if (reconnectTimer) {
        window.clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
      setJustReconnected(false)
      setIsOffline(true)
    }

    const handleOnline = () => {
      setIsOffline(false)
      setJustReconnected(true)
      reconnectTimer = window.setTimeout(() => {
        setJustReconnected(false)
        reconnectTimer = null
      }, 2800)
    }

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)

    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
      if (reconnectTimer) {
        window.clearTimeout(reconnectTimer)
      }
    }
  }, [])

  if (!isOffline && !justReconnected) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-full px-3 sm:px-6 py-2 text-xs font-medium flex items-center justify-center gap-2 border-b transition-colors ${
        isOffline
          ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800/60'
          : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/60'
      }`}
    >
      {isOffline ? (
        <>
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>
            Đang ngoại tuyến — Bạn vẫn xem được giao diện đã lưu, cần mạng để đồng bộ giao dịch mới.
          </span>
        </>
      ) : (
        <>
          <Wifi className="w-3.5 h-3.5 shrink-0" />
          <span>Đã khôi phục kết nối mạng.</span>
        </>
      )}
    </div>
  )
}

export default NetworkStatusBanner
