import { setCacheNameDetails } from 'workbox-core'
import { addPlugins, cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { backendNavigationDenylist, navigationAllowlist } from './sw-navigation'

// Override the default WorkerGlobalScope `self` type with the SW-specific scope.
declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>
}

// The precache gets a name of its own, distinct from Workbox's default
// `precache-v2`, to throw away every copy made under the old one. Until the
// server stopped answering a missing chunk with the app shell, an install that
// overlapped a deploy could store index.html under a chunk's name; a fingerprinted
// entry is never fetched again once cached, so those copies outlived every update
// and left pages that would not load on an app that otherwise looked current.
// Starting from an empty cache makes each device download its files once more,
// and cleanupOutdatedCaches below deletes the old cache when this worker activates.
// The scope stays in the name because that cleanup only considers caches carrying it.
//
// Bump this again only for the same reason: a precache whose contents can no
// longer be trusted. Every bump costs every device a full download.
setCacheNameDetails({ precache: 'precache-v3' })

// The guard that stops it happening again from the worker's side, whatever the
// server does. Workbox's precache stores any response below 400, so an HTML page
// answering for a script would be stored as that script. Refusing it fails the
// install instead: the worker is discarded, the current one keeps serving, and the
// next update check tries again.
//
// A plugin with its own cacheWillUpdate replaces Workbox's default one, which is
// what rejects responses of 400 and up, so that check has to be made here as well.
addPlugins([{
  cacheWillUpdate: async ({ request, response }) => {
    if (!response || response.status >= 400) return null
    const isHtml = response.headers.get('content-type')?.includes('text/html') ?? false
    const wantsHtml = new URL(request.url).pathname.endsWith('.html')
    return isHtml && !wantsHtml ? null : response
  },
}])

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// Every navigation gets the app shell, so client-side routes open offline,
// except the backend's paths: see sw-navigation.ts for why those must reach
// the server.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('index.html'), {
    allowlist: navigationAllowlist,
    denylist: backendNavigationDenylist,
  })
)

// Let the React app trigger activation of the waiting SW via the "Update" button.
self.addEventListener('message', (event: ExtendableMessageEvent) => {
  if (event.data?.type === 'SKIP_WAITING') {
    void self.skipWaiting()
  }
})

// Payload pushed by the backend (see backend/persistence/internal/push).
interface PushPayload {
  title?: string
  body?: string
  url?: string
}

// Web Push: the browser's push service wakes the service worker and delivers the
// VAPID-signed message here, even when the app isn't open. userVisibleOnly means
// we must show a notification for every push.
self.addEventListener('push', (event: PushEvent) => {
  let data: PushPayload = {}
  try {
    data = event.data?.json() ?? {}
  } catch {
    // Non-JSON payload — fall back to plain text in the body.
    data = { body: event.data?.text() }
  }

  event.waitUntil(
    self.registration.showNotification(data.title ?? 'Shorinji Kempo', {
      body: data.body,
      icon: '/android-chrome-192x192.png',
      badge: '/favicon-32x32.png',
      data: { url: data.url ?? '/' },
    })
  )
})

self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close()
  const targetPath = (event.notification.data as { url?: string } | undefined)?.url ?? '/'
  const targetUrl = new URL(targetPath, self.location.origin).href

  event.waitUntil(
    (async () => {
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const app = clients.find(c => c.url.startsWith(self.location.origin))
      if (app) {
        const win = app as WindowClient
        await win.focus()
        await win.navigate(targetUrl).catch(() => {})
      } else {
        await self.clients.openWindow(targetUrl)
      }
    })()
  )
})
