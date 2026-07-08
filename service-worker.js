// Service Worker for Command Deck PWA
const CACHE_NAME = 'command-deck-v2';
const DATA_CACHE_NAME = 'command-deck-data-v1';

const FILES_TO_CACHE = [
  '/',
  '/command_deck.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  // You might want to add specific CSS/JS files if they were separated out
];

// Install event - cache assets
self.addEventListener('install', (event) => {
  // Pre-cache static assets
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(FILES_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  const currentCaches = [CACHE_NAME, DATA_CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (!currentCaches.includes(cacheName)) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Skip cross-origin requests (like to analytics services)
  if (event.request.url.startsWith(self.location.origin)) {
    event.respondWith(
      caches.match(event.request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }

          // Network request with timeout
          return fetch(event.request).then((networkResponse) => {
            // Cache successful GET requests for static assets
            if (event.request.method === 'GET' && networkResponse.status === 200) {
              // Clone the response since it's a stream that can only be consumed once
              const responseClone = networkResponse.clone();

              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(event.request, responseClone);
                });
            }

            return networkResponse;
          }).catch(() => {
            // If network fails, try to return a fallback page
            if (event.request.mode === 'navigate') {
              return caches.match('/command_deck.html');
            }
          });
        })
    );
  } else {
    // For cross-origin requests, just go to network
    event.respondWith(fetch(event.request));
  }
});

// Handle background sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-data') {
    event.waitUntil(syncData());
  }
});

// Handle push notifications
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'Notification from Command Deck',
    icon: 'icon-192.png',
    badge: 'icon-192.png'
  };

  event.waitUntil(
    self.registration.showNotification('Command Deck', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  // This looks to see if the current is already open and focuses it
  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then((clientList) => {
      for (const client of clientList) {
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});

// Helper function to sync data (placeholder - would integrate with app's sync logic)
async function syncData() {
  // In a real app with a backend, this would sync local data to server
  // For this localStorage-only app, we don't need this, but keeping the structure
  console.log('Background sync triggered');
  return Promise.resolve();
}