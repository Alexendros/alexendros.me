/**
 * Espejo tipado de las estrategias de `public/sw.js`.
 *
 * El SW se sirve tal cual (sin bundler) y este módulo documenta/verifica la
 * misma tabla de decisión para tests y para futuros cambios. Mantener ambos
 * archivos en sincronía cuando se altere una ruta o una estrategia.
 */

const CACHE_VERSION = "v5";

export const STATIC_CACHE = `ax-static-${CACHE_VERSION}`;
export const PAGES_CACHE = `ax-pages-${CACHE_VERSION}`;
export const DATA_CACHE = `ax-data-${CACHE_VERSION}`;
export const CURRENT_CACHES = [STATIC_CACHE, PAGES_CACHE, DATA_CACHE];

/**
 * Vercel sirve el export con URLs limpias (`/offline`); el export local y
 * `serve out` usan el fichero (`/offline.html`). El SW precachea ambas.
 */
export const OFFLINE_URLS = ["/offline", "/offline.html"];

/** Exported for tests that assert SW ↔ strategy parity. */
export { CACHE_VERSION };

/** Assets inmutables: cache-first. */
export const STATIC_PATTERNS = [/^\/_next\/static\//, /^\/visualmanual\//, /^\/offline\.css$/];

/** Feeds y search-index: network-first (frescura con respaldo). */
export const DATA_PATTERNS = [
  /^\/search-index\.json$/,
  /^\/feed(?:-[a-z0-9-]+)?\.(?:xml|atom|json)$/,
];

/** Nunca se cachean ni se interceptan (SW, workbox, analítica de Vercel). */
export const NEVER_CACHE = [/^\/sw\.js$/, /^\/workbox-.*\.js$/, /^\/_vercel\//, /^\/va\//];

export type FetchStrategy =
  "never-cache" | "static-cache-first" | "data-network-first" | "navigation-swr" | "passthrough";

export function selectStrategy(pathname: string, mode: string): FetchStrategy {
  if (NEVER_CACHE.some((re) => re.test(pathname))) return "never-cache";
  if (STATIC_PATTERNS.some((re) => re.test(pathname))) return "static-cache-first";
  if (DATA_PATTERNS.some((re) => re.test(pathname))) return "data-network-first";
  if (mode === "navigate") return "navigation-swr";
  return "passthrough";
}
