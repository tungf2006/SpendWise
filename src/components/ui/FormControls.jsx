import React, { forwardRef, useId, useMemo } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  ERROR_CLASS,
  FormFieldContext,
  HELPER_CLASS,
  LABEL_CLASS,
  getInputClassName,
  getSelectClassName,
  useFormFieldContext,
} from './formStyles'

export const inputClassName =
  'w-full min-h-[44px] rounded-xl border border-[var(--sw-border-hairline)] bg-[var(--sw-surface-l1)] px-3.5 py-2.5 text-sm text-[var(--sw-text-primary)] placeholder:text-[var(--sw-text-subtle)] transition-[border-color,background-color,box-shadow] duration-200 hover:border-[var(--sw-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] focus-visible:border-transparent disabled:opacity-50 disabled:cursor-not-allowed'

export const selectClassName =
  'w-full min-h-[44px] rounded-xl border border-[var(--sw-border-hairline)] bg-[var(--sw-surface-l1)] px-3.5 py-2.5 text-sm text-[var(--sw-text-primary)] placeholder:text-[var(--sw-text-subtle)] transition-[border-color,background-color,box-shadow] duration-200 hover:border-[var(--sw-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] focus-visible:border-transparent disabled:opacity-50 disabled:cursor-not-allowed appearance-none pr-10 cursor-pointer'

export function FormField({
  id,
  label,
  required = false,
  helper = '',
  error = '',
  className = '',
  children,
}) {
  const autoId = useId()
  const fieldId = id || `sw-field-${autoId}`
  const messageId = `${fieldId}-msg`
  const hasError = Boolean(error)
  const hasMessage = Boolean(error || helper)

  const contextValue = useMemo(
    () => ({ fieldId, messageId, hasMessage, hasError }),
    [fieldId, messageId, hasMessage, hasError]
  )

  return (
    <FormFieldContext.Provider value={contextValue}>
      <div className={className}>
        {label ? (
          <label htmlFor={fieldId} className={LABEL_CLASS}>
            <span>{label}</span>
            {required ? (
              <span aria-hidden="true" className="text-[var(--sw-expense)] ml-0.5">
                *
              </span>
            ) : null}
          </label>
        ) : null}
        {children}
        <div className="mt-1.5 min-h-[1.125rem]">
          {error ? (
            <p id={messageId} role="alert" className={ERROR_CLASS}>
              {error}
            </p>
          ) : hasMessage ? (
            <p id={messageId} className={HELPER_CLASS}>
              {helper}
            </p>
          ) : null}
        </div>
      </div>
    </FormFieldContext.Provider>
  )
}

export const TextInput = forwardRef(function TextInput(
  {
    id,
    state = 'default',
    error = '',
    leftIcon = null,
    rightSlot = null,
    className = '',
    ariaDescribedBy,
    'aria-describedby': ariaDescribedByAttr,
    'aria-invalid': ariaInvalidAttr,
    ...rest
  },
  ref
) {
  const fieldCtx = useFormFieldContext()
  const resolvedId = id ?? fieldCtx?.fieldId
  const effectiveError = error || (fieldCtx?.hasError ? true : '')
  const effectiveState = effectiveError && state === 'default' ? 'error' : state
  const classes = getInputClassName({
    state: effectiveState,
    hasLeftIcon: Boolean(leftIcon),
    hasRightSlot: Boolean(rightSlot),
    className,
  })
  const isInvalid =
    ariaInvalidAttr !== undefined
      ? ariaInvalidAttr
      : Boolean(effectiveError) || state === 'error' || undefined
  const resolvedDescribedBy =
    ariaDescribedBy !== undefined
      ? ariaDescribedBy
      : ariaDescribedByAttr !== undefined
        ? ariaDescribedByAttr
        : fieldCtx?.hasMessage
          ? fieldCtx.messageId
          : undefined

  return (
    <div className="relative">
      {leftIcon ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--sw-text-muted)] flex items-center"
        >
          {leftIcon}
        </span>
      ) : null}
      <input
        ref={ref}
        id={resolvedId}
        aria-invalid={isInvalid}
        aria-describedby={resolvedDescribedBy}
        className={classes}
        {...rest}
      />
      {rightSlot ? (
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
          {rightSlot}
        </span>
      ) : null}
    </div>
  )
})

export const SelectField = forwardRef(function SelectField(
  {
    id,
    state = 'default',
    error = '',
    leftIcon = null,
    className = '',
    style,
    ariaDescribedBy,
    'aria-describedby': ariaDescribedByAttr,
    'aria-invalid': ariaInvalidAttr,
    children,
    ...rest
  },
  ref
) {
  const fieldCtx = useFormFieldContext()
  const resolvedId = id ?? fieldCtx?.fieldId
  const effectiveError = error || (fieldCtx?.hasError ? true : '')
  const effectiveState = effectiveError && state === 'default' ? 'error' : state
  const classes = getSelectClassName({
    state: effectiveState,
    hasLeftIcon: Boolean(leftIcon),
    className,
  })
  const isInvalid =
    ariaInvalidAttr !== undefined
      ? ariaInvalidAttr
      : Boolean(effectiveError) || state === 'error' || undefined
  const resolvedDescribedBy =
    ariaDescribedBy !== undefined
      ? ariaDescribedBy
      : ariaDescribedByAttr !== undefined
        ? ariaDescribedByAttr
        : fieldCtx?.hasMessage
          ? fieldCtx.messageId
          : undefined

  return (
    <div className="relative">
      {leftIcon ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--sw-text-muted)] flex items-center"
        >
          {leftIcon}
        </span>
      ) : null}
      <select
        ref={ref}
        id={resolvedId}
        aria-invalid={isInvalid}
        aria-describedby={resolvedDescribedBy}
        className={classes}
        style={{
          appearance: 'none',
          WebkitAppearance: 'none',
          MozAppearance: 'none',
          ...style,
        }}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none w-4 h-4 text-[var(--sw-text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2"
      />
    </div>
  )
})

export const CustomSelect = SelectField
