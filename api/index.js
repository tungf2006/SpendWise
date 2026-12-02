import { createApp } from '../server/app.js'

// Entry point Serverless cho Vercel Functions (phục vụ toàn bộ /api/* chung domain với Frontend PWA)
const app = createApp()

export default app
