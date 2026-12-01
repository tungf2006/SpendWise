import { rateLimit, MemoryStore, ipKeyGenerator } from 'express-rate-limit'

const stores = []

function createTrackedStore() {
  const store = new MemoryStore()
  stores.push(store)
  return store
}

function buildRateLimitHandler(message) {
  return (_req, res, _next, options) => {
    const retryAfterSeconds = Math.max(1, Math.ceil((options.windowMs || 60000) / 1000))
    res.setHeader('Retry-After', String(retryAfterSeconds))
    return res.status(options.statusCode || 429).json({
      success: false,
      code: 'RATE_LIMITED',
      message,
      retryAfterSeconds
    })
  }
}

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.API_RATE_LIMIT_MAX || 100),
  standardHeaders: 'draft-7',
  legacyHeaders: true,
  store: createTrackedStore(),
  keyGenerator: (req) => `global:${ipKeyGenerator(req.ip || '127.0.0.1')}`,
  handler: buildRateLimitHandler(
    'Hệ thống nhận quá nhiều yêu cầu từ thiết bị của bạn. Vui lòng thử lại sau ít phút.'
  )
})

/**
 * Giới hạn theo IP cho API Gemini (chống spam nhiều tài khoản từ cùng một IP).
 */
export const aiIpRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: Number(process.env.AI_IP_RATE_LIMIT_MAX || 30),
  standardHeaders: 'draft-7',
  legacyHeaders: true,
  store: createTrackedStore(),
  keyGenerator: (req) => `ai-ip:${ipKeyGenerator(req.ip || '127.0.0.1')}`,
  handler: buildRateLimitHandler(
    'Địa chỉ mạng của bạn đang gửi quá nhiều yêu cầu Trợ lý AI. Vui lòng đợi 1 phút rồi thử lại.'
  )
})

/**
 * Giới hạn theo từng user đã xác thực cho API Gemini (chống đốt quota).
 */
export const aiUserRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: Number(process.env.AI_RATE_LIMIT_MAX || 20),
  standardHeaders: 'draft-7',
  legacyHeaders: true,
  store: createTrackedStore(),
  keyGenerator: (req) => `ai-user:${req.user?.id || ipKeyGenerator(req.ip || '127.0.0.1')}`,
  handler: buildRateLimitHandler(
    'Bạn đã hỏi Trợ lý AI quá nhanh. Vui lòng đợi 1 phút rồi thử lại.'
  )
})

/** Xóa bộ đếm Rate Limit (phục vụ kiểm thử đơn vị / tích hợp). */
export function resetRateLimiters() {
  for (const store of stores) {
    store.resetAll()
  }
}
