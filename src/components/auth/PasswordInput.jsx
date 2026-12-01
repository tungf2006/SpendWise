import React, { forwardRef, useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { TextInput } from '@/components/ui/FormControls'

export const PasswordInput = forwardRef(function PasswordInput(
  {
    leftIcon = <Lock className="w-4 h-4" />,
    showLabel = 'Hiện mật khẩu',
    hideLabel = 'Ẩn mật khẩu',
    disabled = false,
    ...rest
  },
  ref
) {
  const [visible, setVisible] = useState(false)

  return (
    <TextInput
      ref={ref}
      type={visible ? 'text' : 'password'}
      disabled={disabled}
      leftIcon={leftIcon}
      rightSlot={
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          className="w-9 h-9 -mr-1.5 rounded-lg flex items-center justify-center text-[var(--sw-text-muted)] hover:text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-l2)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] disabled:opacity-50"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      }
      {...rest}
    />
  )
})
