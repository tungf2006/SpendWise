import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename =
  typeof import.meta?.url === 'string' && import.meta.url
    ? fileURLToPath(import.meta.url)
    : ''
const __dirname = __filename ? path.dirname(__filename) : process.cwd()

let envLoaded = false

export function loadServerEnv() {
  if (envLoaded || process.env.NODE_ENV === 'test' || process.env.VITEST) return
  if (process.env.NETLIFY || process.env.VERCEL) {
    envLoaded = true
    return
  }
  dotenv.config({ path: path.resolve(__dirname, '..', '.env') })
  dotenv.config({ path: path.resolve(process.cwd(), '.env') })
  envLoaded = true
}

export function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '')
  const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim()
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim()

  return { url, anonKey, serviceRoleKey }
}

export function getAllowedOrigins() {
  const configured = process.env.CLIENT_ORIGIN || process.env.CORS_ORIGIN
  const baseOrigins =
    configured && configured.trim()
      ? configured
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean)
      : [
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          'http://localhost:4173',
          'http://127.0.0.1:4173'
        ]

  const platformOrigins = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    process.env.DEPLOY_URL
  ]
    .map((host) => String(host || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, ''))
    .filter(Boolean)
    .map((host) => `https://${host}`)

  return Array.from(new Set([...baseOrigins, ...platformOrigins]))
}

/**
 * Kiểm tra biến môi trường bắt buộc khi khởi động server.
 * Thiếu biến bắt buộc sẽ ném lỗi rõ tên biến để dừng tiến trình ngay lập tức.
 */
export function validateServerEnv() {
  loadServerEnv()

  const { url, anonKey, serviceRoleKey } = getSupabaseConfig()
  const missing = []

  if (!url) missing.push('SUPABASE_URL')
  if (!anonKey) missing.push('SUPABASE_ANON_KEY')

  if (missing.length > 0) {
    throw new Error(
      `[SpendWise Server] Thiếu biến môi trường bắt buộc: ${missing.join(', ')}. Vui lòng kiểm tra file server/.env.`
    )
  }

  if (!serviceRoleKey) {
    console.warn('[SpendWise Server] Cảnh báo: Chưa cấu hình SUPABASE_SERVICE_ROLE_KEY (các tác vụ admin sẽ không khả dụng).')
  }

  if (!process.env.GEMINI_API_KEY || /^(your_|<|changeme|placeholder)/i.test(process.env.GEMINI_API_KEY.trim())) {
    console.warn('[SpendWise Server] Cảnh báo: GEMINI_API_KEY chưa cấu hình hợp lệ — /api/ai/chat sẽ dùng smart fallback.')
  }
}
