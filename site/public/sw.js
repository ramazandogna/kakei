/**
 * The worker for browsers that installed Kakei while it lived at "/".
 *
 * They keep asking for this file, and a 404 would leave the old worker serving
 * its cached app over the landing site forever. This one deletes that cache,
 * takes open pages to the app's new address and then removes itself.
 *
 * It waits like any update: the old app shows its "new version" prompt, which
 * sends SKIP_WAITING, so nobody loses the entry they were typing.
 */
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
})

/** The app's new address for a page of the old one. */
const moved = (href) => {
  const { pathname, search, hash } = new URL(href)
  return `/app${pathname}${search}${hash}`
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Workbox names its caches after the scope, so the app's own end in /app/.
      const names = await caches.keys()
      await Promise.all(
        names
          .filter((name) => name.endsWith(self.registration.scope))
          .map((name) => caches.delete(name)),
      )
      const pages = await self.clients.matchAll({ type: 'window' })
      await self.registration.unregister()
      await Promise.allSettled(
        pages
          .filter(({ url }) => !/^\/(app|en)(\/|$)/.test(new URL(url).pathname))
          .map((page) => page.navigate(moved(page.url))),
      )
    })(),
  )
})
