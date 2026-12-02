import React, { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Download,
  Loader2,
  MonitorSmartphone,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react'

const APP_BENEFITS = [
  'Mở toàn màn hình gọn gàng, không còn thanh địa chỉ trình duyệt',
  'Biểu tượng SpendWise riêng ngoài màn hình chính như ứng dụng gốc',
  'Nhấn giữ biểu tượng để nhảy nhanh vào Nhập nhanh, Giao dịch hoặc Ngân sách',
]

export const PwaInstallModal = ({
  isOpen = false,
  onClose = () => {},
  canPromptInstall = false,
  isInstalled = false,
  installing = false,
  isIos = false,
  isIosSafari = false,
  onInstall = async () => ({ outcome: 'unavailable' }),
}) => {
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setFeedback('')
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleClose = () => {
    setFeedback('')
    onClose()
  }

  const handleTriggerInstall = async () => {
    setFeedback('')
    const result = await onInstall()
    if (result?.outcome === 'accepted') {
      setFeedback('Đã bắt đầu cài đặt SpendWise lên thiết bị của bạn!')
    } else if (result?.outcome === 'dismissed') {
      setFeedback('Bạn có thể quay lại cài đặt SpendWise bất cứ lúc nào.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-[#061310]/65 backdrop-blur-sm animate-fade-in"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pwa-install-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-[2rem] p-1.5 bg-gradient-to-b from-white/95 to-[#E6ECE7]/90 dark:from-[#18242F] dark:to-[#0C131A] shadow-2xl border border-[#0F1A17]/10 dark:border-white/10 animate-slide-up"
      >
        <div className="rounded-[calc(2rem-0.375rem)] bg-white dark:bg-[#10171E] p-5 sm:p-6 border border-[#0F1A17]/[0.07] dark:border-white/[0.07]">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#07221B] dark:bg-brand-600 flex items-center justify-center text-white shadow-sm ring-1 ring-brand-500/30 shrink-0">
                <MonitorSmartphone className="w-5 h-5 text-brand-300 dark:text-white" />
              </div>
              <div className="min-w-0">
                <h2
                  id="pwa-install-modal-title"
                  className="font-display font-bold text-lg text-[#0F1A17] dark:text-[#F1F5F3] leading-snug"
                >
                  Cài đặt SpendWise như App thật
                </h2>
                <p className="text-xs text-[#52605B] dark:text-[#90A39C] mt-0.5">
                  Không cần tải từ cửa hàng · Nhẹ máy &amp; mở tức thì
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng hộp thoại cài đặt"
              className="w-8 h-8 rounded-xl bg-[#ECEEE8] dark:bg-[#16202A] hover:bg-[#DFE4DA] dark:hover:bg-[#1E2B38] text-[#52605B] dark:text-[#90A39C] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Benefits */}
          <ul className="space-y-2 mb-5">
            {APP_BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#23332E] dark:text-[#C7D3CE]"
              >
                <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0 mt-0.5" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          {/* Body by platform capability */}
          {isInstalled ? (
            <div className="rounded-2xl p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <p className="text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-200">
                Bạn đang sử dụng SpendWise ở chế độ ứng dụng độc lập rồi!
              </p>
            </div>
          ) : canPromptInstall ? (
            <div className="space-y-3">
              <button
                type="button"
                disabled={installing}
                onClick={handleTriggerInstall}
                className="w-full h-11 px-4 rounded-2xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-soft-sm transition-colors cursor-pointer"
              >
                {installing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang mở hộp thoại cài đặt...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Cài đặt SpendWise ngay</span>
                  </>
                )}
              </button>
              {feedback && (
                <p className="text-xs text-center text-[#52605B] dark:text-[#90A39C]">
                  {feedback}
                </p>
              )}
            </div>
          ) : isIos ? (
            <div className="rounded-2xl p-4 bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F1A17] dark:text-[#F1F5F3]">
                <Smartphone className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <span>
                  {isIosSafari
                    ? 'Cài đặt trên iPhone / iPad (Safari) trong 2 bước:'
                    : 'Mở SpendWise bằng Safari để cài lên iPhone / iPad:'}
                </span>
              </div>
              <ol className="space-y-2.5 text-xs text-[#3F4E49] dark:text-[#C7D3CE]">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#07221B] dark:bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="flex items-center gap-1 flex-wrap">
                    Chạm nút <strong>Chia sẻ</strong>
                    <Share className="w-3.5 h-3.5 inline text-brand-700 dark:text-brand-400" />
                    ở thanh công cụ phía dưới trình duyệt Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#07221B] dark:bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="flex items-center gap-1 flex-wrap">
                    Cuộn xuống và chọn <strong>Thêm vào Màn hình chính</strong>
                    <PlusSquare className="w-3.5 h-3.5 inline text-brand-700 dark:text-brand-400" />
                    rồi bấm <strong>Thêm</strong>.
                  </span>
                </li>
              </ol>
            </div>
          ) : (
            <div className="rounded-2xl p-4 bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] space-y-2 text-xs text-[#3F4E49] dark:text-[#C7D3CE]">
              <p className="font-semibold text-[#0F1A17] dark:text-[#F1F5F3]">
                Cách cài đặt từ trình duyệt Chrome / Edge:
              </p>
              <p>
                • <strong>Trên máy tính:</strong> Bấm biểu tượng <strong>Cài đặt (màn hình có mũi tên)</strong> ở cuối thanh địa chỉ, hoặc vào menu <strong>⋮ → Lưu và chia sẻ → Cài đặt SpendWise</strong>.
              </p>
              <p>
                • <strong>Trên Android:</strong> Mở bằng Chrome qua địa chỉ <strong>HTTPS</strong>, bấm menu <strong>⋮ → Cài đặt ứng dụng / Thêm vào màn hình chính</strong>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PwaInstallModal
