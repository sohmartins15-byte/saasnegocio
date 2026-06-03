// ═══════════════════════════════════════════════════
// sw.js — Service Worker (PWA)
// Cache-first para assets estáticos.
// Network-first para Firebase (dados sempre frescos).
// ═══════════════════════════════════════════════════

const CACHE_NAME   = 'sn-v1';
const CACHE_ASSETS = [
  '/',
  '/index.html',
  '/src/design-tokens.css',
  '/src/app.css',
  '/public/favicon.svg',
  '/public/manifest.json',
  'https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&family=DM+Mono:wght@400;500&display=swap',
  'https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.11.0/dist/tabler-icons.min.css',
];

// ── Install: pré-cache dos assets estáticos ────────
self.addEventListener('install', (evt) => {
  evt.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CACHE_ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

// ── Activate: limpa caches antigos ────────────────
self.addEventListener('activate', (evt) => {
  evt.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ── Fetch ──────────────────────────────────────────
self.addEventListener('fetch', (evt) => {
  const url = new URL(evt.request.url);

  // Firebase e googleapis: sempre rede (dados em tempo real)
  if (
    url.hostname.includes('firestore.googleapis.com') ||
    url.hostname.includes('identitytoolkit.googleapis.com') ||
    url.hostname.includes('securetoken.googleapis.com') ||
    url.hostname.includes('gstatic.com')
  ) {
    return; // passa direto para a rede
  }

  // Para assets do próprio app: cache-first
  evt.respondWith(
    caches.match(evt.request).then((cached) => {
      if (cached) return cached;
      return fetch(evt.request).then((resp) => {
        // Só cacheia responses válidas
        if (!resp || resp.status !== 200 || resp.type === 'opaque') return resp;
        const clone = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(evt.request, clone));
        return resp;
      }).catch(() => {
        // Offline fallback: retorna index.html para navegação
        if (evt.request.mode === 'navigate') {
          return caches.match('/index.html');
        }
      });
    })
  );
});
