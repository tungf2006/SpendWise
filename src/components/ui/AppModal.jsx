import React, { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { X } from 'lucide-react'
import {
  modalBackdropVariants,
  modalPanelVariants,
  sheetPanelVariants,
} from '@/utils/motionTokens'

function isJsdomEnvironment() {
  return typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || '')
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function getFocusableElements(container) {
  if (!container) return []
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      return false
    }
    if (el.closest('[hidden]')) {
      return false
    }
    return true
  })
}

export function AppModal({
  isOpen,
  onClose,
  title,
  subtitle,
  titleId,
  ariaLabel,
  maxWidth = 'max-w-lg',
  variant = 'bezel',
  busy = false,
  closeOnBackdrop = true,
  closeOnEscape = true,
  showCloseButton = true,
  headerExtra = null,
  className = '',
  innerClassName = '',
  children,
}) {
  const generatedId = useId()
  const resolvedTitleId = titleId || `sw-modal-title-${generatedId}`
  const panelRef = useRef(null)
  const previousFocusRef = useRef(null)
  const reduced = useReducedMotion()
  const isSheet = variant === 'sheet'

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && closeOnEscape && !busy) {
        event.stopPropagation()
        onClose?.()
        return
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = getFocusableElements(panelRef.current)
        if (focusables.length === 0) {
          event.preventDefault()
          panelRef.current.focus?.()
          return
        }

        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement

        if (event.shiftKey) {
          if (
            active === first ||
            active === panelRef.current ||
            !panelRef.current.contains(active)
          ) {
            event.preventDefault()
            last.focus?.()
          }
        } else if (active === last || !panelRef.current.contains(active)) {
          event.preventDefault()
          first.focus?.()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, closeOnEscape, busy, onClose])

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return undefined

    previousFocusRef.current = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      if (panelRef.current && !panelRef.current.contains(document.activeElement)) {
        panelRef.current.focus?.()
      }
    }, 0)

    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = prevOverflow
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus()
      }
    }
  }, [isOpen])

  const handleBackdropClick = (event) => {
    if (event.target !== event.currentTarget) return
    if (closeOnBackdrop && !busy) {
      onClose?.()
    }
  }

  const panelVariants = isSheet ? sheetPanelVariants : modalPanelVariants
  const jsdomMode = isJsdomEnvironment()

  const modalMarkup = isOpen ? (
    <m.div
      key="sw-modal-backdrop"
      variants={reduced ? undefined : modalBackdropVariants}
      initial={reduced ? false : 'initial'}
      animate="animate"
      exit={reduced ? undefined : 'exit'}
      onClick={handleBackdropClick}
      className={[
        'fixed inset-0 z-[100] flex justify-center bg-[var(--sw-backdrop)] backdrop-blur-sm sw-backdrop',
        isSheet ? 'items-end sm:items-center sm:p-4' : 'items-center p-4',
      ].join(' ')}
    >
      <m.div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title || titleId ? resolvedTitleId : undefined}
        aria-label={ariaLabel || undefined}
        variants={reduced ? undefined : panelVariants}
        initial={reduced ? false : 'initial'}
        animate="animate"
        exit={reduced ? undefined : 'exit'}
        onClick={(event) => event.stopPropagation()}
        className={[
          'w-full outline-none',
          maxWidth,
          isSheet
            ? 'rounded-t-[2rem] sm:rounded-[2rem] p-1.5 pb-0 sm:pb-1.5'
            : 'rounded-[2rem] p-1.5',
          'bg-[var(--sw-surface-l1-bezel)] ring-1 ring-[var(--sw-bezel-ring)] shadow-[var(--sw-shadow-modal)]',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div
          className={[
            isSheet
              ? 'rounded-t-[calc(2rem-0.375rem)] sm:rounded-[calc(2rem-0.375rem)]'
              : 'rounded-[calc(2rem-0.375rem)]',
            'bg-[var(--sw-surface-l2)] border border-[var(--sw-border-hairline)] [box-shadow:var(--sw-rim-top)]',
            'flex flex-col max-h-[calc(100dvh-2rem)] sm:max-h-[88dvh] overflow-hidden',
            innerClassName,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {title || showCloseButton || headerExtra ? (
            <div className="shrink-0 flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-[var(--sw-border-hairline)]">
              <div className="min-w-0 flex-1">
                {title ? (
                  <h3
                    id={resolvedTitleId}
                    className="font-heading font-bold text-base sm:text-lg text-[var(--sw-text-primary)] leading-snug"
                  >
                    {title}
                  </h3>
                ) : null}
                {subtitle ? (
                  <p className="mt-1 text-xs text-[var(--sw-text-muted)]">{subtitle}</p>
                ) : null}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {headerExtra}
                {showCloseButton ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => !busy && onClose?.()}
                    aria-label="Đóng hộp thoại"
                    className="w-11 h-11 -mr-2 -mt-1.5 rounded-full flex items-center justify-center text-[var(--sw-text-muted)] hover:text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-l1)] border border-transparent hover:border-[var(--sw-border-hairline)] transition-[background-color,border-color,color] duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="p-6 overflow-y-auto flex-1 min-h-0">{children}</div>
        </div>
      </m.div>
    </m.div>
  ) : null

  const canUsePortal =
    !jsdomMode &&
    typeof window !== 'undefined' &&
    typeof document !== 'undefined' &&
    document.body?.nodeType === 1 &&
    typeof document.body.appendChild === 'function'

  if (!canUsePortal) {
    return modalMarkup
  }

  return createPortal(<AnimatePresence>{modalMarkup}</AnimatePresence>, document.body)
}
