// Service worker minimal : ne met RIEN en cache. Tout passe par le réseau,
// pour que les données soient toujours à jour (pas de mode hors connexion).
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request))
})
