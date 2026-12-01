const POST_AUTH_REDIRECT_KEY = 'spendwise:post_auth_redirect'

/**
 * Chặn open-redirect: chỉ chấp nhận internal path bắt đầu bằng `/` (không phải `//` hay URL ngoài).
 */
export function getSafeRedirectPath(rawPath, fallback = '/') {
  if (typeof rawPath !== 'string') return fallback
  const trimmed = rawPath.trim()
  if (!trimmed || !trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback
  }
  if (/^\/\\/.test(trimmed) || /[\r\n]/.test(trimmed)) {
    return fallback
  }
  // Không redirect ngược về các trang auth công khai sau khi đăng nhập thành công
  if (
    trimmed.startsWith('/login') ||
    trimmed.startsWith('/register') ||
    trimmed.startsWith('/auth/callback')
  ) {
    return fallback
  }
  return trimmed
}

export function savePostAuthRedirect(path) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return
    const safe = getSafeRedirectPath(path, '')
    if (safe) {
      window.sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, safe)
    } else {
      window.sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY)
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}

export function consumePostAuthRedirect(fallback = '/') {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return fallback
    const stored = window.sessionStorage.getItem(POST_AUTH_REDIRECT_KEY)
    window.sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY)
    return getSafeRedirectPath(stored, fallback)
  } catch {
    return fallback
  }
}
