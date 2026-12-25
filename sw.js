const VERSION = 'mygym-v1'
self.addEventListener('install', (e) => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const names = await caches.keys()
  await Promise.all(names.filter((n) => n !== VERSION).map((n) => caches.delete(n)))
  await self.clients.claim()
})()))
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  event.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req)
    if (hit) return hit
    try {
      const res = await fetch(req)
      if (res.ok) cache.put(req, res.clone())
      return res
    } catch (err) {
      const shell = await cache.match('/index.html')
      if (shell) return shell
      throw err
    }
  }))
})
