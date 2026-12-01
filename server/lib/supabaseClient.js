import { createClient } from '@supabase/supabase-js'
import { getSupabaseConfig } from './env.js'

function normalizeResponse(raw) {
  if (raw && typeof raw.text === 'function' && raw.headers && typeof raw.headers.get === 'function') {
    return raw
  }
  const status = typeof raw?.status === 'number' ? raw.status : raw?.ok ? 200 : 500
  const hasJsonFn = typeof raw?.json === 'function'
  if (hasJsonFn) {
    return {
      ok: status >= 200 && status < 300,
      status,
      statusText: raw.statusText || '',
      headers: new Headers({ 'Content-Type': 'application/json' }),
      json: () => raw.json(),
      text: async () => JSON.stringify(await raw.json()),
      clone() {
        return this
      }
    }
  }
  return new Response(JSON.stringify(raw?.body ?? {}), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}

/**
 * Tạo Supabase client gắn JWT của người dùng cho từng request.
 * Mọi truy vấn qua client này đều đi qua PostgREST và chịu Row Level Security (RLS).
 *
 * @param {string} accessToken
 * @param {{ onFetchError?: (err: unknown) => void }} [options]
 */
export function createUserSupabaseClient(accessToken, options = {}) {
  const { url, anonKey } = getSupabaseConfig()

  if (!url || !anonKey) {
    return null
  }

  const fetchWithTimeout = async (input, init = {}) => {
    try {
      const signal = init?.signal || AbortSignal.timeout(5000)
      const rawResponse = await globalThis.fetch(input, { ...init, signal })
      return normalizeResponse(rawResponse)
    } catch (err) {
      options?.onFetchError?.(err)
      throw err
    }
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    global: {
      fetch: fetchWithTimeout,
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : {}
    }
  })
}
