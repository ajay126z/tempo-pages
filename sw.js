// A new release waits until the previous planner windows close.
const assets = {"index.html":"sha256-zrRLKvy+e1e1Nc2Ual8HbImI8fq1llwSrr0NZbNJ5v8=","manifest.webmanifest":"sha256-JzlolEB+htZadtPUsrSUU0PEF9x/ZGUYhxPq9qJz5w4=","icon-180.png":"sha256-nv7am71di6dKsPPh+whe4y/Er1g7p1AhxuSYhHZHfz0=","icon-192.png":"sha256-344QYXRTWFOGLxiAtdJ0G5gX09az9Iu2RzHGrBrLy3A=","icon-512.png":"sha256-XzkyJ7WGekPuWVWAp+ZxAPpaN0JxGV7ADF1Ap1cJOLw=","maskable-512.png":"sha256-XzkyJ7WGekPuWVWAp+ZxAPpaN0JxGV7ADF1Ap1cJOLw="}
const scope = self.registration.scope
const prefix = 'tempo-shell:' + scope + ':'
const current = prefix + '528eddf9c14d4974bf8462e44cc636e1997ca7fe95b7b0a7f77124fcc86bc46c'
self.addEventListener('install', (event) => {
  const requests = Object.entries(assets).map(
    ([name, integrity]) => new Request(new URL(name, scope), { cache: 'reload', integrity }),
  )
  event.waitUntil(caches.open(current).then((cache) => cache.addAll(requests)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith(prefix) && key !== current)
          .map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  url.hash = ''
  const name = url.href === scope ? 'index.html' : url.href.slice(scope.length)
  if (!url.href.startsWith(scope) || !Object.hasOwn(assets, name)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(current)
      const key = new URL(name, scope).href
      const hit = await cache.match(key)
      if (hit) return hit
      const response = await fetch(key, { integrity: assets[name] })
      if (response.ok) await cache.put(key, response.clone()).catch(() => {})
      return response
    })(),
  )
})
