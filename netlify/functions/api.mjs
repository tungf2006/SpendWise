import serverless from 'serverless-http'
import { createApp } from '../../server/app.js'

const app = createApp()
const serverlessHandler = serverless(app)

/**
 * Chuẩn hóa đường dẫn từ Netlify Redirect (/.netlify/functions/api/...) về /api/...
 * để Express Router khớp chính xác mọi route /api/ai, /api/finance, /api/quick-entry, /api/push.
 */
export function normalizeNetlifyApiEvent(event = {}) {
  const rawPath = String(event.path || '/')
  let normalizedPath = rawPath

  if (rawPath === '/.netlify/functions/api' || rawPath === '/.netlify/functions/api/') {
    normalizedPath = '/'
  } else if (rawPath.startsWith('/.netlify/functions/api/')) {
    normalizedPath = `/api/${rawPath.slice('/.netlify/functions/api/'.length)}`
  }

  let normalizedRawUrl = event.rawUrl
  if (typeof event.rawUrl === 'string' && event.rawUrl.includes('/.netlify/functions/api')) {
    try {
      const parsed = new URL(event.rawUrl)
      parsed.pathname = normalizedPath
      normalizedRawUrl = parsed.toString()
    } catch {
      // Giữ nguyên rawUrl nếu không phải URL hợp lệ
    }
  }

  return {
    ...event,
    path: normalizedPath,
    ...(normalizedRawUrl ? { rawUrl: normalizedRawUrl } : {}),
  }
}

export async function handler(event, context) {
  return serverlessHandler(normalizeNetlifyApiEvent(event), context)
}
