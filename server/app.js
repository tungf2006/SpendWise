import express from 'express'
import cors from 'cors'
import helmet from 'helmet'

import { loadServerEnv, getAllowedOrigins } from './lib/env.js'
import aiRoutes from './routes/aiRoutes.js'
import quickEntryRoutes from './routes/quickEntryRoutes.js'
import financeRoutes from './routes/financeRoutes.js'
import pushRoutes from './routes/pushRoutes.js'
import { requireAuth } from './middleware/authMiddleware.js'
import {
  apiRateLimiter,
  aiIpRateLimiter,
  aiUserRateLimiter
} from './middleware/rateLimiter.js'

/**
 * Khởi tạo Express App độc lập (tách khỏi app.listen để hỗ trợ kiểm thử Supertest/Vitest).
 */
export function createApp() {
  loadServerEnv()

  const app = express()
  app.disable('x-powered-by')
  if (process.env.VERCEL || process.env.NETLIFY) {
    app.set('trust proxy', 1)
  }

  // Security headers chuẩn qua Helmet
  app.use(
    helmet({
      frameguard: { action: 'deny' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
    })
  )

  const allowedOrigins = getAllowedOrigins()
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true)
        }
        return callback(new Error('Origin không được phép bởi chính sách CORS.'))
      },
      credentials: true
    })
  )

  app.use(express.json({ limit: '100kb' }))
  app.use(express.urlencoded({ extended: true, limit: '100kb' }))

  // Giới hạn tần suất chung cho toàn bộ API
  app.use('/api', apiRateLimiter)

  // Toàn bộ endpoint nghiệp vụ đều bắt buộc xác thực JWT + kiểm tra profiles.status = 'active'
  app.use('/api/ai', requireAuth, aiIpRateLimiter, aiUserRateLimiter, aiRoutes)
  app.use('/api/quick-entry', requireAuth, quickEntryRoutes)
  app.use('/api/finance', financeRoutes)
  app.use('/api/push', pushRoutes)

  // Root API Endpoint
  app.get('/', (_req, res) => {
    res.status(200).json({
      name: 'SpendWise Backend REST API',
      version: '1.0.0',
      description: 'Máy chủ Backend cung cấp dịch vụ phân tích tài chính và Trợ lý AI Gemini cho SpendWise',
      author: 'Phan Thanh Tùng (Leader)',
      endpoints: {
        health: 'GET /api/finance/health',
        aiChat: 'POST /api/ai/chat (Protected)',
        quickEntryParse: 'POST /api/quick-entry/parse (Protected)',
        safeToSpend: 'POST /api/finance/safe-to-spend (Protected)',
        pushPreferences: 'GET/PUT /api/push/preferences (Protected)',
        pushSubscribe: 'POST/DELETE /api/push/subscribe (Protected)',
        pushTest: 'POST /api/push/test (Protected)'
      },
      status: 'Running'
    })
  })

  // Xử lý Route 404
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      code: 'NOT_FOUND',
      message: `Không tìm thấy endpoint: ${req.method} ${req.originalUrl}`
    })
  })

  // Global Error Handler (Express 5 yêu cầu đủ 4 tham số)
  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({
        success: false,
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Dữ liệu gửi lên vượt quá giới hạn cho phép (100KB).'
      })
    }
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({
        success: false,
        code: 'INVALID_JSON',
        message: 'Dữ liệu JSON không hợp lệ.'
      })
    }
    if (err?.message?.includes('CORS')) {
      return res.status(403).json({
        success: false,
        code: 'CORS_FORBIDDEN',
        message: err.message
      })
    }

    // Không ghi log Authorization header, access token, mật khẩu hay stack trace nhạy cảm
    console.error('[Server Internal Error]:', err?.message || 'Unknown error')
    return res.status(500).json({
      success: false,
      code: 'INTERNAL_ERROR',
      message: 'Lỗi máy chủ nội bộ',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    })
  })

  return app
}
