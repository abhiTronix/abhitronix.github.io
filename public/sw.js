// Replaces the old Jekyll site's service worker, which also intercepted project sites such as /vidgear/.
// It clears its caches and unregisters itself. Keep this file: returning visitors still fetch it.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Only the names the old worker used; the project sites share this cache storage
      const old = (await caches.keys()).filter((key) => /^(main-|precache-v1$|runtime$)/.test(key));
      await Promise.all(old.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const pages = await self.clients.matchAll({ type: 'window' });
      // Reload this site's own pages, which came from the old cache. Leave open project docs alone.
      const own = /^\/($|20\d\d\/|(about|archive|gallery|page2|portfolio)\/)/;
      const stale = pages.filter((page) => own.test(new URL(page.url).pathname));
      await Promise.all(stale.map((page) => page.navigate(page.url).catch(() => {})));
    })(),
  );
});
