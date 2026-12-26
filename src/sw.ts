import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { createPartialResponse } from 'workbox-range-requests';
import { AUDIO_CACHE, isClip } from './services/clips-cache.ts';

declare const self: ServiceWorkerGlobalScope;

// The app and every written lesson, stored together when this version is installed.
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// A new version waits until you accept it, so nothing changes under a lesson that is open.
self.addEventListener('message', (event) => { if (event.data === 'update') void self.skipWaiting(); });
// The first version looks after the page that installed it, so that visit is kept too.
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// Recordings: from this device if they are here. Otherwise from the site, and kept for next time.
self.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET' && isClip(event.request.url)) event.respondWith(clip(event));
});

async function clip({ request }: FetchEvent): Promise<Response> {
  const cache = await caches.open(AUDIO_CACHE).catch(() => undefined);
  let whole = await cache?.match(request.url);
  if (!whole) {
    // Players ask for a piece at a time. The whole clip is fetched, so that it can be kept.
    whole = await fetch(request.url);
    if (whole.status !== 200) return whole;
    // With the device full, the clip still plays.
    await cache?.put(request.url, whole.clone()).catch(() => {});
  }
  return request.headers.has('range') ? createPartialResponse(request, whole) : whole;
}
