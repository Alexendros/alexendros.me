/* sw.js — Alexendros.me Service Worker v4
 *
 * Estrategias (sin dependencias; API nativa de Service Workers):
 *  - /_next/static/ y /visualmanual/: cache-first (assets inmutables).
 *  - HTML navegable: stale-while-revalidate con fallback a offline.html.
 *  - Feeds y search-index: network-first (frescura) con copia de respaldo.
 *  - /sw.js, /_vercel/* y /va/*: nunca se interceptan.
 *
 * Versionado: CACHE_VERSION entra en el nombre de cada caché. Al activar se
 * borran las cachés `ax-*` que no pertenezcan a esta versión.
 *
 * Actualización controlada: install NO llama a skipWaiting. El cliente muestra
 * un aviso accesible y, si el visitante lo confirma, envía SKIP_WAITING.
 * activate reclama los clientes abiertos para que el nuevo SW tome el control.
 */

const CACHE_VERSION = "v5";
const STATIC_CACHE = `ax-static-${CACHE_VERSION}`;
const PAGES_CACHE = `ax-pages-${CACHE_VERSION}`;
const DATA_CACHE = `ax-data-${CACHE_VERSION}`;
const CURRENT_CACHES = [STATIC_CACHE, PAGES_CACHE, DATA_CACHE];

// Vercel sirve el export con URLs limpias (`/offline`); `serve out` y el export
// local usan el fichero (`/offline.html`). Se precachean ambas y se usa la
// primera disponible para no romper el fallback en ningún entorno.
const OFFLINE_URLS = ["/offline", "/offline.html"];
const PRECACHE_URLS = ["/", ...OFFLINE_URLS, "/offline.css", "/manifest.json", "/icon.svg"];

const STATIC_PATTERNS = [/^\/_next\/static\//, /^\/visualmanual\//, /^\/offline\.css$/];
const DATA_PATTERNS = [
  /^\/search-index\.json$/,
  /^\/feed(?:-[a-z0-9-]+)?\.(?:xml|atom|json)$/,
];
const NEVER_CACHE = [
  /^\/sw\.js$/,
  /^\/workbox-.*\.js$/,
  // Vercel Web Analytics y Speed Insights: nunca se cachean ni se interceptan.
  /^\/_vercel\//,
  /^\/va\//,
];

async function precache() {
  const cache = await caches.open(STATIC_CACHE);
  // addAll es atómico: un 404 tumba todo el precache. Se añade una a una.
  await Promise.all(
    PRECACHE_URLS.map(async (url) => {
      try {
        const response = await fetch(url, { cache: "reload" });
        if (response.ok) await cache.put(url, response);
      } catch {
        // Sin red en la instalación: el runtime cache cubrirá las rutas.
      }
    }),
  );
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(DATA_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

function staleWhileRevalidate(event) {
  const { request } = event;
  const cachePromise = caches.open(PAGES_CACHE);

  const network = cachePromise
    .then((cache) =>
      fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        })
        .catch(() => null),
    )
    .catch(() => null);

  // waitUntil se registra de forma síncrona: la revalidación sobrevive aunque
  // el respondWith ya haya entregado la copia en caché.
  event.waitUntil(network);

  return cachePromise.then(async (cache) => {
    const cached = await cache.match(request);
    if (cached) return cached;

    const response = await network;
    if (response) return response;

    // Preferimos la copia de la propia ruta (p. ej. "/" precacheado) antes
    // que la página genérica de offline.
    const own = await caches.match(request);
    if (own) return own;

    for (const url of OFFLINE_URLS) {
      const fallback = await caches.match(url);
      if (fallback) return fallback;
    }

    return new Response("Offline", {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("ax-") && !CURRENT_CACHES.includes(key))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Solo same-origin y nunca el propio SW ni analítica.
  if (url.origin !== self.location.origin) return;
  if (NEVER_CACHE.some((pattern) => pattern.test(url.pathname))) return;

  if (STATIC_PATTERNS.some((pattern) => pattern.test(url.pathname))) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (DATA_PATTERNS.some((pattern) => pattern.test(url.pathname))) {
    event.respondWith(networkFirst(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(staleWhileRevalidate(event));
    return;
  }

  // Resto (incluida la analítica): sin interceptar. La red decide.
});
