import { describe, expect, it } from 'vitest'
import { getApiBaseUrl } from '../apiConfig'

describe('apiConfig.getApiBaseUrl', () => {
  it('ưu tiên VITE_API_BASE_URL nếu có cấu hình tường minh và bỏ dấu / cuối', () => {
    expect(getApiBaseUrl('https://api.spendwise.vn///', { hostname: 'spendwise.vercel.app' })).toBe(
      'https://api.spendwise.vn'
    )
  })

  it('trả về chuỗi rỗng (same-origin /api/*) khi chạy trên domain thật như Vercel kể cả khi lỡ để localhost', () => {
    expect(getApiBaseUrl('', { hostname: 'spendwise-app.vercel.app' })).toBe('')
    expect(getApiBaseUrl(null, { hostname: 'spendwise.vn' })).toBe('')
    expect(getApiBaseUrl('http://localhost:5000', { hostname: 'spendwise-app.vercel.app' })).toBe('')
  })

  it('mặc định http://localhost:5000 khi chạy local hoặc môi trường test', () => {
    expect(getApiBaseUrl('', { hostname: 'localhost' })).toBe('http://localhost:5000')
    expect(getApiBaseUrl('', { hostname: '127.0.0.1' })).toBe('http://localhost:5000')
    expect(getApiBaseUrl('', null)).toBe('http://localhost:5000')
  })
})
