/**
 * SpendWise Motion Tokens — vật lý chuyển động chuẩn mực & nhất quán toàn ứng dụng.
 * Tuân thủ quy tắc:
 * - Chỉ animate trên thuộc tính GPU (`transform`, `opacity`).
 * - Thời gian thoát (exit) bằng 60%–75% thời gian vào (enter).
 * - Không dùng `linear`, `ease-in-out` mặc định hay overshoot bounce quá đà.
 */

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 360,
  damping: 32,
  mass: 0.9,
}

export const SPRING_TACTILE = {
  type: 'spring',
  stiffness: 440,
  damping: 30,
  mass: 0.7,
}

export const SPRING_SHEET = {
  type: 'spring',
  stiffness: 320,
  damping: 32,
  mass: 0.95,
}

export const EASE_FLUID = [0.32, 0.72, 0, 1]
export const EASE_OUT = [0.16, 1, 0.3, 1]
export const EASE_IN = [0.7, 0, 0.84, 0]
export const EASE_PROGRESS = [0.22, 1, 0.36, 1]

export const STAGGER_FAST = 0.04

export const modalBackdropVariants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.2, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.13, ease: EASE_IN },
  },
}

export const modalPanelVariants = {
  initial: { opacity: 0, scale: 0.96, y: 10 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.22, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: 6,
    transition: { duration: 0.14, ease: EASE_IN },
  },
}

export const sheetPanelVariants = {
  initial: { opacity: 0, y: 28 },
  animate: {
    opacity: 1,
    y: 0,
    transition: SPRING_SHEET,
  },
  exit: {
    opacity: 0,
    y: 20,
    transition: { duration: 0.15, ease: EASE_IN },
  },
}

export const popoverVariants = {
  initial: { opacity: 0, scale: 0.97, y: -4 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.16, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: -4,
    transition: { duration: 0.11, ease: EASE_IN },
  },
}

export const toastVariants = {
  initial: { opacity: 0, y: 16, scale: 0.97 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.24, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: 10,
    scale: 0.97,
    transition: { duration: 0.16, ease: EASE_IN },
  },
}

export const pageTransitionVariants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.14, ease: EASE_IN },
  },
}

export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: STAGGER_FAST,
      delayChildren: 0.02,
    },
  },
}

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.15, ease: EASE_IN },
  },
}
