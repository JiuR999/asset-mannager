/* Minimal update detector. Static hosts and APK WebViews can replace this file
   with each build. The browser notices a changed worker and asks the page to refresh. */
const VERSION = '1'
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open('yandou-shell-' + VERSION)
    await cache.addAll(['/'])
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter((name) => name.startsWith('yandou-shell-') && name !== 'yandou-shell-' + VERSION).map((name) => caches.delete(name)))
    await self.clients.claim()
    const clients = await self.clients.matchAll({ type: 'window' })
    for (const client of clients) client.postMessage({ type: 'APP_UPDATE_READY' })
  })())
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)))
})
