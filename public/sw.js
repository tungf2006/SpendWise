// Service Worker cho SpendWise PWA (Network-First cho HTML/Navigation, bỏ qua API, Auth & cross-origin)
// Phụ trách: TV2 (Hồ Nguyên Văn)

const CACHE_NAME = 'spendwise-v7'
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/manifest.json'
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key)
            }
            return null
          })
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  let url
  try {
    url = new URL(request.url)
  } catch {
    return
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return

  // Bỏ qua tuyệt đối các endpoint xác thực Supabase, route callback/reset, backend API, Vite dev modules và cross-origin
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/auth/v1/') ||
    url.pathname.startsWith('/auth/callback') ||
    url.pathname.startsWith('/reset-password') ||
    url.pathname.startsWith('/@vite') ||
    url.pathname.startsWith('/@react-refresh') ||
    url.pathname.startsWith('/@fs/') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/') ||
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('generativelanguage.googleapis.com') ||
    url.origin !== self.location.origin
  ) {
    return
  }

  const isNavigation =
    request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html')

  if (isNavigation) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && url.origin === self.location.origin) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy))
          }
          return response
        })
        .catch(() =>
          caches
            .match(request)
            .then((res) => res || caches.match('/index.html'))
            .then((res) => res || Response.error())
        )
    )
    return
  }

  // Tài nguyên tĩnh: Stale-While-Revalidate an toàn cho cùng origin
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok && url.origin === self.location.origin) {
            const copy = networkResponse.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          }
          return networkResponse
        })
        .catch(() => cachedResponse || Response.error())

      return cachedResponse || fetchPromise
    })
  )
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})

// Giai đoạn 2: Nhận thông báo đẩy Web Push kiểu Duolingo (Con cú SpendWise)
self.addEventListener('push', (event) => {
  let payload = {
    title: '🦉 SpendWise nhắc nhẹ bạn nè!',
    body: 'Dành 10 giây ghi nhanh chi tiêu hôm nay để giữ chuỗi nhé.',
    url: '/#quick-entry',
    tag: 'spendwise-daily-checkin',
  }

  if (event.data) {
    try {
      const parsed = event.data.json()
      payload = {
        title: parsed.title || payload.title,
        body: parsed.body || payload.body,
        url: parsed.url || payload.url,
        tag: parsed.tag || payload.tag,
      }
    } catch {
      const text = event.data.text()
      if (text) payload.body = text
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: payload.tag,
      renotify: true,
      data: { url: payload.url },
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const targetUrl = event.notification?.data?.url || '/#quick-entry'

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.startsWith(self.location.origin) && 'focus' in client) {
            return client.focus().then((focused) => {
              if (focused && 'navigate' in focused) {
                return focused.navigate(targetUrl).catch(() => focused)
              }
              return focused
            })
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl)
        }
        return undefined
      })
  )
})
