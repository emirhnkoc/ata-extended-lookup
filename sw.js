const CACHE_NAME = 'ata-lookup-v4';

// Local assets required for a styled, functional offline launch.
const PRECACHE_URLS = [
    './',
    './index.html',
    './tailwind.css',
    './favicon.png',
    './manifest.json',
    './icon-192.png',
    './icon-maskable-512.png'
];

// Optional third-party assets. These are cached best-effort only: the install
// event must still succeed when the network is unavailable.
const CRITICAL_CDN_URLS = [
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap'
];

const OFFLINE_URL = './index.html';

// Install: precache the app shell, then best-effort cache the CDN assets.
self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);

        // Force revalidation so a stale HTTP cache entry cannot be precached.
        await cache.addAll(PRECACHE_URLS.map(url => new Request(url, { cache: 'no-cache' })));

        await Promise.all(CRITICAL_CDN_URLS.map(async url => {
            try {
                await cache.add(new Request(url, { mode: 'no-cors' }));
            } catch (error) {
                // Best effort only; never block the install on a CDN failure.
            }
        }));

        await self.skipWaiting();
    })());
});

// Activate: drop stale caches, then take control of open clients.
self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const cacheNames = await caches.keys();

        await Promise.all(cacheNames.map(cacheName => {
            if (cacheName !== CACHE_NAME) {
                return caches.delete(cacheName);
            }
            return Promise.resolve();
        }));

        await self.clients.claim();
    })());
});

// Store a response only when it is usable, and never surface cache errors.
async function putInCache(request, response) {
    if (!response) {
        return;
    }
    if (!response.ok && response.type !== 'opaque') {
        return;
    }

    try {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response).catch(() => {});
    } catch (error) {
        // Ignore unopenable caches / quota errors.
    }
}

async function handleNavigation(request) {
    try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (response && response.ok) {
            await putInCache(request, response.clone());
            return response;
        }
    } catch (error) {
        // Offline or network failure: fall through to the cache.
    }

    const cachedPage = await caches.match(request, { ignoreSearch: true });
    if (cachedPage) {
        return cachedPage;
    }

    const offlinePage = await caches.match(OFFLINE_URL, { ignoreSearch: true });
    if (offlinePage) {
        return offlinePage;
    }

    return new Response('Offline', {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
}

async function handleAsset(request) {
    try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (response && (response.ok || response.type === 'opaque')) {
            await putInCache(request, response.clone());
            return response;
        }
    } catch (error) {
        // Offline or network failure: fall through to the cache.
    }

    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
        return cachedResponse;
    }

    return new Response('', { status: 504, statusText: 'Gateway Timeout' });
}

// Fetch: network-first with cache fallback. Only GET over http(s) is handled.
self.addEventListener('fetch', event => {
    const request = event.request;

    if (request.method !== 'GET') {
        return;
    }

    let url;
    try {
        url = new URL(request.url);
    } catch (error) {
        return;
    }

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        return;
    }

    // Never let the service worker script be served from the cache.
    if (url.pathname.endsWith('/sw.js')) {
        return;
    }

    const accept = request.headers.get('accept') || '';
    const isNavigation = request.mode === 'navigate' || accept.includes('text/html');

    event.respondWith(isNavigation ? handleNavigation(request) : handleAsset(request));
});
