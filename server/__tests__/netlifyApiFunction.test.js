import { describe, expect, it } from 'vitest'
import { handler, normalizeNetlifyApiEvent } from '../../netlify/functions/api.mjs'

describe('Netlify Serverless Function adapter (netlify/functions/api.mjs)', () => {
  it('chuẩn hóa đường dẫn /.netlify/functions/api/* về /api/* đúng cho Express', () => {
    expect(
      normalizeNetlifyApiEvent({
        path: '/.netlify/functions/api/finance/health',
        rawUrl: 'https://spendwise.netlify.app/.netlify/functions/api/finance/health',
      })
    ).toMatchObject({
      path: '/api/finance/health',
      rawUrl: 'https://spendwise.netlify.app/api/finance/health',
    })

    expect(normalizeNetlifyApiEvent({ path: '/.netlify/functions/api' }).path).toBe('/')
    expect(normalizeNetlifyApiEvent({ path: '/api/push/vapid-public-key' }).path).toBe(
      '/api/push/vapid-public-key'
    )
  })

  it('phục vụ GET /.netlify/functions/api/finance/health -> 200 OK', async () => {
    const res = await handler(
      {
        httpMethod: 'GET',
        path: '/.netlify/functions/api/finance/health',
        headers: {},
      },
      {}
    )
    expect(res.statusCode).toBe(200)
    const body = JSON.parse(res.body)
    expect(body.status).toBe('online')
  })

  it('phục vụ GET /api/push/vapid-public-key -> 200 và chặn 401 với route bảo vệ', async () => {
    const pubRes = await handler(
      {
        httpMethod: 'GET',
        path: '/.netlify/functions/api/push/vapid-public-key',
        headers: {},
      },
      {}
    )
    expect(pubRes.statusCode).toBe(200)
    expect(JSON.parse(pubRes.body).success).toBe(true)

    const protectedRes = await handler(
      {
        httpMethod: 'GET',
        path: '/.netlify/functions/api/push/preferences',
        headers: {},
      },
      {}
    )
    expect(protectedRes.statusCode).toBe(401)
  })
})
