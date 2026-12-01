/**
 * Non-component styling & context helpers for SpendWise FormControls.
 * Kept in a dedicated .js module to satisfy oxlint `react/only-export-components`.
 */

import { createContext, useContext } from 'react'

export const FormFieldContext = createContext(null)

export function useFormFieldContext() {
  return useContext(FormFieldContext)
}

export const LABEL_CLASS =
  'block text-xs font-semibold text-[var(--sw-text-secondary)] mb-1.5 tracking-wide'

export const HELPER_CLASS =
  'text-[11px] leading-4 text-[var(--sw-text-muted)]'

export const ERROR_CLASS =
  'text-[11px] leading-4 font-medium text-[var(--sw-expense)]'

export const BASE_CONTROL_CLASS =
  'w-full min-h-[44px] rounded-xl border border-[var(--sw-border-hairline)] bg-[var(--sw-surface-l1)] px-3.5 py-2.5 text-sm text-[var(--sw-text-primary)] placeholder:text-[var(--sw-text-subtle)] transition-[border-color,background-color,box-shadow] duration-200 hover:border-[var(--sw-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] focus-visible:border-transparent disabled:opacity-50 disabled:cursor-not-allowed'

const STATE_CLASS_MAP = {
  default: '',
  warning:
    'border-amber-400 bg-amber-50/70 dark:border-amber-500/80 dark:bg-amber-950/35',
  error: 'border-rose-500 dark:border-rose-400',
  success: 'border-emerald-500 dark:border-emerald-400',
}

export function getInputClassName({ state = 'default', hasLeftIcon = false, hasRightSlot = false, className = '' } = {}) {
  const stateCls = STATE_CLASS_MAP[state] || ''
  const leftPad = hasLeftIcon ? 'pl-10' : ''
  const rightPad = hasRightSlot ? 'pr-10' : ''
  return [BASE_CONTROL_CLASS, stateCls, leftPad, rightPad, className]
    .filter(Boolean)
    .join(' ')
}

export function getSelectClassName({ state = 'default', hasLeftIcon = false, className = '' } = {}) {
  const stateCls = STATE_CLASS_MAP[state] || ''
  const leftPad = hasLeftIcon ? 'pl-10' : ''
  return [BASE_CONTROL_CLASS, 'appearance-none pr-10 truncate cursor-pointer', stateCls, leftPad, className]
    .filter(Boolean)
    .join(' ')
}
