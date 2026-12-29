const CACHE_NAME = 'bauetexchange-pwa-v3';
const PRECACHE_URLS = [
    '/offline.html',
    '/manifest.webmanifest',
    '/pwa-icons/logo.svg',
    '/pwa-icons/icon-192.png?v=3',
    '/pwa-icons/icon-512.png?v=3',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
            )
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    // Network-first for HTML page navigations (keeps auth, CSRF, and live listings fresh)
    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req).catch(() => caches.match('/offline.html'))
        );
        return;
    }

    // Stale-while-revalidate for built Vite assets & PWA icons
    if (url.pathname.startsWith('/build/assets/') || url.pathname.startsWith('/pwa-icons/')) {
        event.respondWith(
            caches.match(req).then((cached) => {
                const fetched = fetch(req)
                    .then((res) => {
                        if (res && res.status === 200) {
                            const copy = res.clone();
                            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
                        }
                        return res;
                    })
                    .catch(() => cached);
                return cached || fetched;
            })
        );
    }
});
