const LOCAL_API_URL_RE = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i

/**
 * Xác định Base URL của Backend API:
 * - Ưu tiên VITE_API_BASE_URL nếu được khai báo tường minh (trừ trường hợp cấu hình nhầm localhost trên domain công khai).
 * - Khi chạy trên domain thật (Vercel / custom domain), dùng cùng origin ('') -> gọi /api/*.
 * - Khi chạy local (localhost / 127.0.0.1) hoặc môi trường test Node/jsdom, mặc định http://localhost:5000.
 */
export function getApiBaseUrl(
  envUrl = import.meta.env.VITE_API_BASE_URL,
  loc = typeof window !== 'undefined' ? window.location : null
) {
  const hostname = String(loc?.hostname || '').toLowerCase()
  const isLocalHost =
    !hostname ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname === '::1'

  const configured = typeof envUrl === 'string' ? envUrl.trim().replace(/\/+$/, '') : ''
  if (configured) {
    if (!isLocalHost && LOCAL_API_URL_RE.test(configured)) {
      return ''
    }
    return configured
  }

  return isLocalHost ? 'http://localhost:5000' : ''
}
