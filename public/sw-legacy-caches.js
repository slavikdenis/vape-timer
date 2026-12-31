// Version 1 (Next.js) kept pages and assets in runtime caches. This version only precaches,
// so on activation anything that is not a Workbox precache is a leftover.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => !name.includes('-precache-')).map((name) => caches.delete(name))),
      ),
  );
});
