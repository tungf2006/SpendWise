import React from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Compass,
  PieChart,
  ReceiptText,
  Wallet,
  X,
} from 'lucide-react'

export const GettingStartedChecklist = ({
  hasWallet = false,
  hasBudget = false,
  hasTransaction = false,
  onOpenWizardStep = () => {},
  onOpenManualTransaction = () => {},
  onDismiss = () => {},
}) => {
  const items = [
    {
      id: 'wallet',
      done: hasWallet,
      stepLabel: 'Bước 1',
      title: 'Tạo ví tiền đầu tiên',
      description: 'Nhập số tiền mặt hoặc thẻ ngân hàng bạn đang có',
      cta: 'Tạo ví',
      icon: Wallet,
      onAction: () => onOpenWizardStep(1),
    },
    {
      id: 'budget',
      done: hasBudget,
      stepLabel: 'Bước 2',
      title: 'Đặt hạn mức chi tháng',
      description: 'Mở khóa chỉ số "Hôm nay được tiêu" mỗi ngày',
      cta: 'Đặt ngân sách',
      icon: PieChart,
      onAction: () => onOpenWizardStep(2),
    },
    {
      id: 'transaction',
      done: hasTransaction,
      stepLabel: 'Bước 3',
      title: 'Ghi giao dịch đầu tiên',
      description: 'Điền nhanh 1 khoản chi để biểu đồ bắt đầu chạy',
      cta: 'Ghi ngay',
      icon: ReceiptText,
      onAction: hasWallet ? onOpenManualTransaction : () => onOpenWizardStep(1),
    },
  ]

  const completedCount = items.filter((item) => item.done).length
  if (completedCount === items.length) return null

  const progressPercent = Math.round((completedCount / items.length) * 100)

  return (
    <section
      aria-label="Hướng dẫn bắt đầu nhanh"
      className="editorial-card p-5 sm:p-6 border-brand-500/25 dark:border-brand-500/30 bg-gradient-to-br from-white via-white to-brand-50/40 dark:from-[#10171E] dark:via-[#10171E] dark:to-brand-950/25"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#07221B] dark:bg-brand-600 text-white flex items-center justify-center shrink-0 shadow-soft-sm">
            <Compass className="w-5 h-5 text-brand-300 dark:text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display font-bold text-base sm:text-lg text-[#0F1A17] dark:text-[#F1F5F3]">
                Bắt đầu nhanh với SpendWise
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800/60 text-[11px] font-semibold text-brand-700 dark:text-brand-300 num-tabular">
                Đã xong {completedCount}/{items.length} bước
              </span>
            </div>
            <p className="mt-0.5 text-xs sm:text-sm text-[#52605B] dark:text-[#90A39C]">
              Chỉ cần làm theo 3 bước ngắn dưới đây để màn hình hiển thị đúng số liệu tài chính của bạn.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenWizardStep(hasWallet ? (hasBudget ? 3 : 2) : 1)}
            className="h-9 px-3.5 rounded-xl bg-[#07221B] hover:bg-[#0B3328] dark:bg-brand-600 dark:hover:bg-brand-500 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Hướng dẫn từng bước
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Ẩn danh sách bắt đầu nhanh"
            title="Ẩn hướng dẫn này"
            className="w-9 h-9 rounded-xl bg-[#F4F5F0] dark:bg-[#16202A] hover:bg-[#ECEEE8] dark:hover:bg-[#1E2B38] text-[#52605B] dark:text-[#90A39C] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 h-1.5 w-full rounded-full bg-[#ECEEE8] dark:bg-[#16202A] overflow-hidden">
        <div
          className="h-full rounded-full bg-brand-600 dark:bg-brand-500 transition-all duration-300"
          style={{ width: `${Math.max(progressPercent, 8)}%` }}
        />
      </div>

      {/* 3 Step Cards */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.id}
              className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 transition-all ${
                item.done
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/50'
                  : 'bg-white dark:bg-[#16202A]/80 border-[#0F1A17]/[0.08] dark:border-white/[0.08]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {item.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-[#90A39C] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64746E] dark:text-[#90A39C]">
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.stepLabel}</span>
                  </div>
                  <div
                    className={`mt-0.5 text-sm font-bold ${
                      item.done
                        ? 'text-emerald-800 dark:text-emerald-300 line-through decoration-emerald-500/60'
                        : 'text-[#0F1A17] dark:text-[#F1F5F3]'
                    }`}
                  >
                    {item.title}
                  </div>
                  <p className="mt-1 text-xs text-[#52605B] dark:text-[#90A39C] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {!item.done && (
                <button
                  type="button"
                  onClick={item.onAction}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-[#ECEEE8] hover:bg-[#07221B] hover:text-white dark:bg-[#1E2B38] dark:hover:bg-brand-600 text-[#0F1A17] dark:text-[#F1F5F3] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default GettingStartedChecklist
