// Permite abrir la app sin conexión. La página se pide siempre primero a internet,
// para que una versión nueva se vea enseguida; los ficheros con huella no cambian nunca.
const CACHE = 'kiloplato-v1'
const SHELL = ['/', '/icon.svg', '/manifest.webmanifest']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return

  if (request.mode === 'navigate') {
    if (url.pathname !== '/') return
    event.respondWith(
      fetch(request).then(res => {
        if (res.ok) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then(c => c.put('/', copy))) }
        return res
      }).catch(() => caches.match('/'))
    )
    return
  }
  if (url.pathname.startsWith('/assets/') || SHELL.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then(hit => hit || fetch(request).then(res => {
        if (res.ok) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then(c => c.put(request, copy))) }
        return res
      }))
    )
  }
})
