import React from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { AppModal } from '@/components/ui/AppModal'
import { TactileButton } from '@/components/ui/MotionPrimitives'

/**
 * Shared Confirm Dialog (Modal xác nhận hành động nguy hiểm)
 * Sử dụng AppModal (Double-Bezel + AnimatePresence + Focus Trap)
 */
export default function ConfirmDialog({
  isOpen = false,
  title = 'Xác nhận hành động',
  message = 'Bạn có chắc chắn muốn thực hiện hành động này không?',
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
  isLoading = false,
}) {
  const variantStyles = {
    danger: {
      iconTint: 'bg-[var(--sw-expense-bg)] text-[var(--sw-expense)] border-[var(--sw-border-hairline)]',
      buttonVariant: 'danger',
    },
    primary: {
      iconTint: 'bg-[var(--sw-income-bg)] text-[var(--sw-income)] border-[var(--sw-accent-border)]',
      buttonVariant: 'primary',
    },
    warning: {
      iconTint: 'bg-[var(--sw-warning-bg)] text-[var(--sw-warning)] border-[var(--sw-border-hairline)]',
      buttonVariant: 'danger',
    },
  }

  const { iconTint, buttonVariant } = variantStyles[confirmVariant] || variantStyles.danger

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onCancel}
      ariaLabel={title}
      variant="bezel"
      maxWidth="max-w-sm"
      busy={isLoading}
      showCloseButton={Boolean(onCancel)}
    >
      <div className="space-y-4">
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${iconTint}`}>
          <AlertTriangle className="w-5 h-5" />
        </div>

        <div>
          <h3 className="font-heading font-bold text-base sm:text-lg text-[var(--sw-text-primary)] mb-1.5">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--sw-text-muted)] leading-relaxed">
            {message}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <TactileButton
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelText}
          </TactileButton>
          <TactileButton
            variant={buttonVariant}
            size="sm"
            onClick={onConfirm}
            loading={isLoading}
            disabled={isLoading}
          >
            <span className="inline-flex items-center gap-1.5">
              {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>{confirmText}</span>
            </span>
          </TactileButton>
        </div>
      </div>
    </AppModal>
  )
}

export { ConfirmDialog }
