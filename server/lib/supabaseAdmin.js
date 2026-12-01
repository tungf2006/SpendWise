import { createClient } from '@supabase/supabase-js'
import { getSupabaseConfig } from './env.js'

let cachedAdminClient = null

/**
 * Module tách riêng cho tác vụ quản trị (service_role).
 * TUYỆT ĐỐI không import vào mã nguồn frontend hoặc dùng thay thế user client cho truy vấn thông thường.
 */
export function getSupabaseAdminClient() {
  const { url, serviceRoleKey } = getSupabaseConfig()

  if (!url || !serviceRoleKey) {
    throw new Error('Máy chủ chưa cấu hình SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY cho tác vụ admin.')
  }

  if (!cachedAdminClient) {
    cachedAdminClient = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    })
  }

  return cachedAdminClient
}

/**
 * Ghi log sự kiện bảo mật ứng dụng vào public.auth_events bằng service_role.
 */
export async function recordAuthEvent({ userId, eventType, metadata = {} }) {
  if (!userId || !eventType) return { error: null }

  try {
    const admin = getSupabaseAdminClient()
    const { error } = await admin.from('auth_events').insert({
      user_id: userId,
      event_type: eventType,
      metadata
    })
    return { error }
  } catch (err) {
    return { error: err }
  }
}
