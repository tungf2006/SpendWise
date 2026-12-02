import { loadServerEnv } from '../../server/lib/env.js'
import { runDueDailyReminders } from '../../server/services/reminderService.js'

// Netlify Scheduled Function: chạy nền mỗi 15 phút (UTC) để kiểm tra & gửi nhắc nhở Web Push theo giờ Việt Nam (UTC+7).
export const config = {
  schedule: '*/15 * * * *',
}

export default async function handler() {
  loadServerEnv()
  const result = await runDueDailyReminders(new Date())
  return new Response(JSON.stringify({ success: true, ...result }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}
