import React from 'react'
import { Loader2 } from 'lucide-react'

/**
 * Nút đăng nhập Google tuân thủ Google Identity Branding Guidelines:
 * - Logo G 4 màu chuẩn
 * - Nền trắng viền #747775 (Light) / #131314 viền #8E918F (Dark)
 * - Font chữ rõ ràng, kích thước chạm tối thiểu 48px trên mobile
 */
export function GoogleSignInButton({
  onClick,
  loading = false,
  disabled = false,
  label = 'Tiếp tục với Google',
  className = '',
}) {
  const isDisabled = disabled || loading

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={loading}
      className={`w-full min-h-[48px] px-5 py-2.5 rounded-full border border-[#747775]/40 dark:border-[#8E918F]/50 bg-white dark:bg-[#131314] text-[#1F1F1F] dark:text-[#E3E3E3] hover:bg-[#F8FAFD] dark:hover:bg-[#1E1F20] font-medium text-sm flex items-center justify-center gap-3 shadow-sm transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? (
        <Loader2 className="w-[18px] h-[18px] animate-spin text-[#4285F4]" aria-hidden="true" />
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
      )}
      <span>{loading ? 'Đang kết nối Google...' : label}</span>
    </button>
  )
}
