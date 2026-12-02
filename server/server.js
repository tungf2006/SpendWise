import { createApp } from './app.js'
import { validateServerEnv } from './lib/env.js'
import { startDailyReminderScheduler } from './services/reminderService.js'

if (process.env.NODE_ENV !== 'test') {
  validateServerEnv()
}

const app = createApp()
const PORT = process.env.PORT || 5000

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, (err) => {
    if (err) {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Cổng ${PORT} đang được sử dụng bởi tiến trình khác (EADDRINUSE). Hãy tắt tiến trình cũ trước khi khởi động lại.`)
      } else {
        console.error('❌ Không thể khởi động SpendWise Backend:', err.message || err)
      }
      process.exit(1)
    }

    console.log('====================================================')
    console.log(`🚀 SpendWise Backend REST API is running on port: ${PORT}`)
    console.log(`🌐 Base URL: http://localhost:${PORT}`)
    console.log(`📡 Healthcheck: http://localhost:${PORT}/api/finance/health`)
    console.log('====================================================')
    startDailyReminderScheduler()
  })
}

export default app
