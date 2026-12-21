# Changelog

### Propósito de este documento

- **Objetivos:** Registrar cambios destacables del producto y de la
  plataforma sin sustituir el historial.
- **Estructura:** Keep a Changelog + SemVer; lo más reciente primero.
- **Contenido a integrar según contexto:** No borres hitos. Los PRs de
  plataforma añaden una entrada; no reescriben el resto.

Todos los cambios destacables de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog 1.1.0](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto se adhiere a [SemVer 2.0.0](https://semver.org/lang/es/).

## [0.19.7] — 2026-12-21

### Seguridad

- Override de `vite` a `>=8.1.7` (CVE-2026-140097 / GHSA-p4f5-76q4-ffq7).

## [0.19.6] — 2026-12-10 · contraste del buscador

### Corregido

- Chips de etiquetas del buscador: `text-muted-foreground/60` daba 2.88:1 sobre el fondo del diálogo; ahora usan el color completo (≥4.5:1).
- La opción del buscador llevaba `aria-label` solo con el título, de modo que el nombre accesible no contenía el texto visible (WCAG 2.5.3); se elimina y el nombre se deriva del contenido.

### Añadido

- Test axe del diálogo del buscador con resultados abiertos.

## [0.19.5] — 2026-12-10 · accesibilidad del buscador

### Cambiado

- El buscador implementa el patrón `combobox`/`listbox`: el campo anuncia el número de resultados, la lista se expone como opciones y la opción activa se mueve con las flechas (Enter abre el artículo).
- El estado se anuncia en una sola región viva; antes la live region envolvía la lista y releía todos los resultados en cada pulsación.

### Añadido

- Runbook de auditoría manual con lector de pantalla (Orca, NVDA, VoiceOver) para home, artículo y buscador.
- Test e2e del contrato combobox/listbox y de la navegación por teclado.

## [0.19.4] — 2026-12-10 · rendimiento y docs

### Cambiado

- La animación del h1 del hero pasa de opacidad a `transform`: con `opacity: 0` inicial Chrome no contaba el h1 como LCP hasta pasado el fundido (~0.7 s). La animación se declara ya en el CSS crítico inline.

### Corregido

- Enlace roto en `docs/runbooks.md` (`../guides.md` → `guides.md`).

## [0.19.3] — 2026-12-09

### Corregido

- El fallback offline del service worker funciona en producción: Vercel sirve el export con URL limpia (`/offline`), así que el SW (caché `v5`) precachea y usa `/offline` además de `/offline.html`; `/offline.html` redirige a `/offline` para clientes antiguos.
- La página de respaldo deja de servirse sin estilos: `offline.css` propio y autocontenido, precacheado y servido cache-first.

### Cambiado

- Documentación: síntesis radical a 13 archivos .md (7 raíz + 7 docs/), purga de 7 directorios históricos y 10 archivos obsoletos, consolidación en docs/SECURITY.md, docs/guides.md, docs/runbooks.md, tests/README.md; migración DESIGN.md/STYLEGUIDE.md/ROADMAP.md a docs/; actualización AGENTS.md, ARCHITECTURE.md, CONTRIBUTING.md, README.md

### Añadido

- Licencia propietaria en LICENSES/proprietary.txt y LICENSE; badge README actualizado a Proprietary
- Eliminados .zed/ y .impeccable/

## [0.19.2] — 2026-12-09 · corrección SEO

### Corregido

- Los artículos de opinión dejan de anunciar una traducción EN inexistente: `hreflang` solo `es` + `x-default`, `/en/opinion/:slug` canonicaliza al artículo ES y el cambio de idioma desde un artículo lleva a la colección `/en/opinion`.

## [0.19.1] — 2026-12-09

### Corregido

- Los archivos sin extensión del export (`/apple-icon`, `/opinion/:slug/opengraph-image`) se sirven como `image/png` y el manifest como `application/manifest+json`; los feeds usan sus tipos RSS, Atom y JSON. Evita previews sociales e iconos PWA rotos.

## [0.19.0] — 2026-12-09

### Añadido

- Búsqueda semántica ligera compartida entre el diálogo (Ctrl/⌘K) y la nueva página `/search`, destino real del `SearchAction` (noindex) con reintento de carga.
- Modo lectura inmersivo persistente, progreso de lectura real, Web Share API con copia de respaldo, copia de enlaces de sección y boundaries/skeletons por segmento.
- JSON-LD ampliado: `CollectionPage`, `ItemList` de etiquetas, `FAQPage` legal, `SearchAction` y `@id` estables; sitemap con etiquetas ES/EN, imágenes con licencia y legales EN; feeds RSS/Atom/JSON descubribles.
- PWA con service worker v4 (estrategias por recurso, offline y cachés limpias), manifest completo y medición de Web Vitals sin cookies.
- Suite Vitest real (unitarios, componentes y contratos) con umbral de cobertura del 80 %, axe-core WCAG 2.2 y pruebas de reflujo y tamaño de objetivo.
- `REUSE.toml`, `LICENSES/`, ROPA, mapa normativo y declaración de accesibilidad; inventario de cookies y `localStorage` verificado contra el código.
- `robots.ts` estático, cabeceras de seguridad endurecidas y CSP sin atributos inline.

### Cambiado

- TypeScript con `exactOptionalPropertyTypes`, `noImplicitOverride` y `noPropertyAccessFromIndexSignature`; schemas Zod centralizados en `lib/schemas/`.
- El idioma de la ruta manda sobre `localStorage`; `/en` mantiene `lang` y navegación coherentes y `/en/search` existe.
- El TOC conserva acentos, desambigua encabezados repetidos e ignora bloques de código; los artículos EN emiten su propia URL e idioma en JSON-LD.
- `Permissions-Policy` permite `clipboard-write=(self)` para que copiar y compartir funcionen.

### Corregido

- El modo lectura se desactiva al salir del artículo y no compite con el `Escape` del diálogo de búsqueda.
- `validate-jsonld` falla ante JSON mal formado y valida campos mínimos por tipo.
- Variantes legacy de etiquetas con mayúsculas/acentos quedan `noindex` y canonicalizadas.
- El job `test` ejecuta la cobertura real y los documentos canónicos describen la suite vigente.

## [0.18.8] — 2026-12-02

### Cambiado

- Una sola gramática visual sobre VisualManual: botón, FAB y aviso sin cromo que luego se anulaba; icono público en oklch.

### Eliminado

- Rutas `/fonts` y `/og` del service worker y de `vercel.json` (ya no existen en `public/`).
- Adaptador IndexedDB / `idb-keyval`, keyframes accordion, scripts de auditoría sin llamador y parches `git apply` obsoletos.

## [0.18.7] — 2026-12-02

### Cambiado

- Una sola plantilla para el ítem RSS/Atom. Los tests fijan la paridad de patrones del service worker con `public/sw.js`.

## [0.18.6] — 2026-12-02

### Eliminado

- Cromo que ya no se monta ni se pinta: malla, atmósfera, popover de cristal, barrido del botón, foco de luz, filete interior y las variables de vidrio, halo y sombra alta que nadie referencia. Los controles que quedan usan la sombra y el velo del manual.

## [0.18.5] — 2026-12-02

### Corregido

- El índice del artículo en el móvil deja el filete interior. El disclosure queda plano, como en el manual.

## [0.18.4] — 2026-12-02

### Corregido

- «Volver arriba» se queda en su sitio al pasar el puntero. Sin elevación, desenfoque ni sombra extra. El nombre se queda.

## [0.18.3] — 2026-12-02

### Corregido

- El enlace «Escríbeme» / «Write to me» incluye ese texto en el nombre accesible.

## [0.18.2] — 2026-12-02

### Corregido

- El velo del menú móvil sigue al diálogo del manual: scrim plano, sin desenfoque. El cajón se queda.

## [0.18.1] — 2026-12-02

### Corregido

- En inglés, el nombre accesible del enlace «Products» incluye esa palabra.

## [0.18.0] — 2026-12-02

### Cambiado

- El botón principal sigue a `ds-button`: el hover solo cambia el fondo. Sin barrido de brillo, sin halo y sin aplastado. La flecha no se mueve y el contorno no tiñe el borde. El texto se queda.

## [0.17.0] — 2026-12-02

### Cambiado

- El sitio consume VisualManual v0.2.0: hojas vendidas, clases `ds-*`, claro y oscuro, sin acento. El contenido se queda.
- El tema y el idioma usan el segmento del manual (Claro, Oscuro, Sistema). La cabecera y el cajón son lienzo opaco, sin cristal. El color del navegador y el icono siguen el lienzo de v0.2.0. La elección de tema también se guarda en la cookie `ax-th`, y `data-theme-choice` distingue la elección del tema resuelto. El nombre accesible de ES y EN incluye la sigla visible.
- El aviso de espacio libre de monetización es un `ds-alert` opaco: insignias `ds-badge`, enlace en contorno y cierre sin giro. Sin desenfoque ni línea que barra el borde. El texto se queda.
- Las fichas de principios y de «Sigue leyendo» son `ds-card` opacas: radio de 8 px y sombra de 1 px. Sin desenfoque, sin foco de luz y sin elevación. El texto se queda.

## [0.16.2] — 2026-12-01

### Cambiado

- Next 16.4.6, Node 24 y pnpm 11.8.0 en lugar de npm.
- El nombre accesible del atajo de búsqueda y del selector de idioma incluye el texto visible.

## [0.16.1] — 2026-11-30 · Design system

### Cambiado

- El design system sigue el manual visual: borde de control separado del
  filete, botón de tinta, cromo neutro, medida `68ch`, radio de 8 px, foco
  con `outline`, movimiento reducido sin apagar el color, estados con nombre
  y contraste, diálogo nativo de búsqueda y una sola lista `light-dark()`.
- El 404 y la página de error usan el idioma activo tras hidratar.

## [0.16.0] — 2026-11-06

### Añadido

- Componentes `Card` e `Input` en `components/ui/` (cva + tokens `--ax-*`,
  focus-visible, disabled, teclado básico) con tests en
  `__tests__/components/`.
- Guía de uso en `docs/guides/components.md` e inventario T1 en
  `docs/audits/design-system-incremental-t1-cta-inventory.md`.

### Cambiado

- `ContactFab` y `CopyEmail` migrados a `Button` (adopción 7/8 CTAs principales,
  87,5 %).
- `Input` añade variantes de tamaño `default`/`sm` vía cva.

## [0.15.2] — 2026-10-25

### Seguridad

- Cierra path-injection CodeQL en `a11y-audit` / `perf-audit` con `resolveSafePath`.
- Sube `happy-dom` ≥21.0.4, `zod` ≥4.6.6, `vite` 8.1.6 y `brace-expansion` parcheado (0 high en `npm audit --audit-level=high`).
- Jobs CI `secrets` (gitleaks v8.30.1) y `sca` (npm audit + OSV high/critical).

### Corregido

- Workflow Lighthouse Scores: pipefail, extractor Node, config de producción y fallback a `out/` sin bajar umbrales.
- `get-next-version.sh` solo interpreta tipos conventional en el subject (evita falsos bumps por el cuerpo del squash).

### Cambiado

- `LICENSE` MIT reconocible (contenido editorial CC BY-NC-SA en `/legal/licencia`).
- Raíz: elimina `p.zip`; auditorías históricas en `docs/audits/`.

## [0.15.1] — 2026-10-24

### Seguridad

- **next** y `@next/eslint-plugin-next` a `16.4.3` (cierra RCE/SSRF y demás críticas/altas Dependabot de Next).
- Overrides de transitivas: `postcss@8.5.31`, `js-yaml@3.15.2`, `nanoid@3.3.20`, `fast-uri@3.1.7`, `source-map-js@1.2.2`, `compression@1.8.2`, `baseline-browser-mapping@2.11.32` (y `sharp` vía Next ≥0.35.5).

## [0.15.0] — 2026-10-03 · Ronda 2: fondo interactivo, movimiento, banner, principios

### Añadido

- **components/mesh-bg.tsx v2**: malla 3 capas con parallax (0.03/0.07/0.13), 6 hubs pulsantes (3 móvil), paquetes con estela, ratón atrae nodos, clic/toque→onda, 34 nodos móvil (~30fps), gobernador rendimiento (reduce 15% nodos si coste >1.5s, mín 20), pausa pestaña oculta.
- **components/atmosphere.tsx**: capa `.atm__aurora` degradado cónico rotando 110s latón+violeta, atenuado en tema claro.
- **components/motion-toggle.tsx + lib/motion.ts**: botón Pausa/Play en footer (`aria-pressed`), preferencia `auto|on|off` en localStorage con try/catch, publicada en `<html data-motion>`, respeta `prefers-reduced-motion` (elección explícita > media query > `data-reduce`).
- **components/anti-monetization-banner.tsx v2**: frase corta + chips `0 anuncios · 0 afiliados · 0 ventas`, botón píldora, colapso animado `grid-template-rows 1fr→0fr`, `×` gira 90°, Esc cierra, JSX puro (sin `dangerouslySetInnerHTML`), línea latón barre borde, cierre persiste al instante, sobrevive localStorage bloqueado, **descarte permanente**.
- **Nueva sección "Lo que defiendo"** (home): 3 tarjetas Atención·Soberanía·Protocolos, enlaces en `lib/principles.ts`, test verifica slugs existen.
- **components/back-to-top.tsx**: botón flotante con anillo de progreso circular.
- **components/related-articles.tsx**: sección "Sigue leyendo" en artículos de opinión.
- **components/copy-email.tsx**: copia email con feedback `aria-live`.
- Tokens visuales: `::selection`, `accent-color`, `scrollbar-color` en latón.

### Cambiado

- **components/ui/button.tsx**: `size="lg"` ahora `h-12 px-6 text-base` (era 40px < default 44px), sheen al hover, CTAs hero con iconos, `.fab-btn` hover corregido.
- **Artículos retocados**: `soberania-digital`, `protocolos-vs-plataformas`, `escape-del-feudo-algoritmico` (microcopy, accesibilidad).
- **components/spot-card.tsx**: foco luz puntero via CSSOM (`--mx/--my`).

### Eliminado

- `dangerouslySetInnerHTML` del banner (ahora JSX puro).
- `100vw`/`100vh` residuales → `100%`/`100dvh`.

### Test

- 356 tests (baseline 355 + 22 nuevos: banner, motion-toggle, copy-email, principles, motion, helpers).
- Snapshots Playwright actualizados (home light/dark mobile/tablet/desktop, aviso-legal variantes).

### Decisiones de producto

- Respeto a `prefers-reduced-motion` (§2.3): animaciones detenidas por defecto si usuario lo solicita, botón Play para activar.
- Banner anti-monetización: descarte permanente (no reaparece).

## [0.14.0] — 2026-10-03 · Tono formal y accesible

### Cambiado

- Hero y (Auto)biografía (ES/EN) reescritos en registro formal y accesible:
  lead, tagline y párrafos p1–p3.

## [0.13.1] — 2026-10-03 · Consolidación contenido + legal (ADR-0006) + Alineación al canon P1+P2

### Añadido

- Página `/legal/licencia` (ES/EN): contenidos CC BY-NC-SA 4.0, código MIT, exclusiones.
- ADR-0006 (colección única `opinion`, retirada de `proyectos` y `/legal/seguridad`).
- Test de contrato `prohibited-state` (13 tests: sin proyectos/Telegram/Matrix/€Ç/F.A.F.O., un solo `mailto:` en footer).

### Cambiado

- Colección única `opinion`: tipos, loader, nav, home, sitemap, feeds, search-index, OG, sitemap/feeds regenerados.
- Legal ES/EN reescrito con datos reales (NIF, domicilio, Hostinger/Vercel/Proton Mail, Vercel Analytics descrita).
- Footer formal (sin €Ç/F.A.F.O./cita/email como texto) + icono Mail `mailto:`; ContactFab simplificado a email.
- Split de licencia: contenido CC BY-NC-SA 4.0, código MIT (`LICENSE`, `package.json`).
- Docs raíz alineadas (`README`, `ARCHITECTURE`, `ROADMAP`, `TASKS`).

### Eliminado

- Rutas/contenido `proyectos` (app, content, feeds, sitemaps, redirección `/projects`).
- Contacto Telegram/Matrix (config, UI, i18n).
- Ruta `/legal/seguridad` (sustituida por `/legal/licencia`).
- Sello €Ç, texto anticomercial informal, cita y `F.A.F.O.` del footer.

### Añadido

- Jobs de CI `quality`, `test`, `build`, `smoke` (se conservan `e2e`,
  `lhci`, `a11y`, `perf`, `deploy`).
- `npm run smoke` sobre el export estático.
- Guías y runbooks en `docs/guides/` y `docs/runbooks/`.
- ADRs en `docs/architecture/decisions/` (ruta histórica `docs/adr/`).

### Cambiado

- Renovate local a `.github/renovate.json` (managers `npm` +
  `github-actions`).
- `AGENTS.md` y `ARCHITECTURE.md` al contrato de flota.
- Meta-sección Propósito en docs P1+P2.

## [0.9.0] — 2026-09-24 · Paleta light, higiene y retirada de /now

### Añadido

- Stub del proyecto **NEUBAT** en `content/proyectos/`.
- `theme-color` dual (light `#faf8f2` / dark `#17130f`) en viewport y meta.

### Cambiado

- **Paleta light**: papel cálido de croma baja, bordes más suaves, acento oro AA con hover más oscuro, texto violeta menos cromático (`app/styles/tokens/colors.css`, `DESIGN.md`).
- **Opinión / Proyectos**: listados scaneables (`opinion-list`, `project-card`), TOC móvil y contraste de lectura.
- OG de artículos unificadas vía `lib/og-image.tsx`.
- Copy de etiquetas i18n (`tags.countTotalSuffix`).
- Docs raíz (`README`, `ARCHITECTURE`) alineadas a `proyectos` / `opinion`.

### Eliminado

- Ruta **`/now`** (ES y EN) y `components/now-content.tsx`.
- Proyectos MDX retirados: `elegir-con-criterio`, `espacio-libre-de-dinero`.

### Corregido

- Token inexistente `--ax-shadow-glass` → `--ax-glass-shadow`; toast SW sin hex legacy.
- Auditoría de hidratación y comentarios a11y sin rutas `/espensar`/`/esposible`.
- Tests de contraste y seo-helpers sincronizados con tokens y rutas actuales.

## [0.8.0] — 2026-09-03 · Ideas y Acciones

### Cambiado

- **Renombre de colecciones**: `/espensar` → `/ideas` y `/esposible` → `/acciones`. Renombradas las carpetas `app/espensar`→`app/ideas`, `app/esposible`→`app/acciones` (incluidos los subdirectorios `[slug]/` con sus páginas y OG images), `content/espensar`→`content/ideas`, `content/esposible`→`content/acciones`. Etiquetas unificadas a "Ideas" / "Acciones" en ES y EN. Slugs de los 5 artículos sin cambios.
- **Redirecciones 308** en `vercel.json` para rutas legacy: `/espensar`→`/ideas`, `/espensar/:slug`→`/ideas/:slug`, `/esposible`→`/acciones`, `/esposible/:slug`→`/acciones/:slug`.
- **Código**: `lib/content/types.ts` (`CollectionType = "ideas" | "acciones"`), `lib/content/loader.ts`, `lib/og-image.tsx` (`IDEAS_THEME`/`ACCIONES_THEME`), i18n `es.ts`/`en.ts` (`ideasLabel`/`accionesLabel`, `backIdeas`/`backAcciones`, `sectionIdeas`/`sectionAcciones`, `{ideasLink}`/`{accionesLink}`), `components/translated-labels.tsx` (`BackIdeasLabel`/`BackAccionesLabel`), `components/home-content.tsx`, `components/search-dialog.tsx`, `app/page.tsx`, páginas de colección y de artículo, `scripts/generate-sitemap.ts` (sitemap-ideas.xml/sitemap-acciones.xml), `scripts/generate-search-index.ts`, `scripts/generate-feeds.ts` (feed-ideas._/feed-acciones._), `public/sw.js` precache.
- **Licencia**: LICENSE file + `package.json` unificados a **CC BY-NC-SA 4.0** (anticomercial, coherente con el sello €Ç del footer). README actualizado.
- **Versión**: unificada a `v0.8.0` (package.json, README badge, package-lock.json).
- **Documentación**: ROADMAP.md, TASKS.md, ARCHITECTURE.md, docs/README.md corregidos y contrastados con el código real.

### Añadido

- **Página de proyecto en Notion** "Website Alexendros.Me · Espacio libre de dinero" en la base de datos de proyectos, con método de desarrollo basado en baterías de preguntas y contraste con la IA de Notion para las secciones 🧠 Ideas y ⚡ Acciones.
- **vitest.setup.ts**: mock de `localStorage` para compatibilidad con Node 26 (35 tests reparados).

## [0.7.2] — 2026-08-XX · Release automation fixes

### Corregido

- Workflow de release: push del tag solo en rama `main` protegida (`fix push tag only`).
- `chore(release): v0.7.2`.

## [0.7.1] — 2026-08-XX · Release workflow split

### Cambiado

- Workflow de release dividido en dos jobs: `check-version` + `do-release`.
- Añadido `upload-artifact` de `out/**`.

## [0.7.0] — 2026-08-XX · Changelog tooling

### Añadido

- `scripts/extract-changelog.sh` para extraer la sección de changelog.
- Publicación del changelog de release en el README (marcadores `RELEASE_SECTION_START`/`END`).

## [0.6.0] — 2026-08-XX · CI a11y y rendimiento

### Añadido

- Jobs CI de accesibilidad (WCAG contrast) y rendimiento con cobertura 100%.
- Auto-update de snapshots de regresión visual.
- `feat`: OG dinámicas (Plan E), print mode (Plan C.3), feeds segmentados por colección, cobertura del content loader.
- `pr-summary`, badge Lighthouse semanal y plantilla de issue `bug.yml`.

### Cambiado

- ESLint config (worktree, Node 20), `typescript` 6.0.3, `typescript-eslint` 8.65.0, `@vercel/analytics` 2.x, `@types/node` 26.x.
- CSP: migración de estilos inline a clases CSS.
- Husky pre-commit + lint-staged + `scripts/validate-action-shas.ts`.

## [0.5.0] — 2026-07-17 · Auditoría + Magnificación

### Añadido

- **Vercel Web Analytics** (@vercel/analytics v1.4.1): componente `<Analytics />` en `app/layout.tsx` siguiendo el patrón oficial Next.js App Router. Activación pendiente desde Vercel Dashboard.
- **Parser gray-matter**: migración de regex manual a librería `gray-matter` para extracción tipada de frontmatter YAML en `lib/content/loader.ts`.
- **theme.js estático**: script anti-FOUC extraído del inline `<head>` a `public/theme.js`, referenciado vía `<script>` en layout. Aplica clase dark/light antes del primer paint.
- **content-visibility: auto**: optimización de renderizado para secciones below-fold en `components.css` (`.section-below-fold`, `.marquee-section` excluidas para compatibilidad E2E).
- **Lighthouse CI budgets**: presupuestos de rendimiento en `lighthouserc.cjs`: LCP <4000ms (warn), CLS <0.1 (error), TBT <300ms (warn), resource budgets (documento <25KB, scripts <250KB, CSS <50KB, fuentes <150KB, total <450KB). Performance score ≥0.85.
- **Sitemaps segmentados**: `scripts/generate-sitemap.ts` genera `sitemap.xml` (índice) + `sitemap-pages.xml` + `sitemap-espensar.xml` + `sitemap-esposible.xml` con `lastmod` reales desde frontmatter. Integrado como paso pre-build.
- **Validación JSON-LD en CI**: `scripts/validate-jsonld.ts` escanea `out/` post-build, extrae 44 bloques `application/ld+json` en 14 páginas y valida `@context` + `@type`.
- **A11y axe-core en CI**: tests `a11y.spec.ts` des-excluidos de `playwright.config.ts` — 5 páginas verificadas WCAG 2.1 AA en cada CI pipeline.
- **Health-check sintético**: `scripts/health-check.sh` para monitorización externa (cron-job.org, UptimeRobot): HTTP 200 en home + feeds + sitemaps + security headers.
- **docs/audits/AUDITORIA-CRITICA.md**: informe completo repo+web nivel PROFUNDO. 6 defectos encontrados, 6 corregidos. Plan de magnificación 3 fases (8 ítems). Salud del proyecto: 9.8/10.

- **Modo claro/oscuro** (Tarea 7): soporte completo `prefers-color-scheme` + toggle manual (System/Light/Dark) con persistencia localStorage. Tokens OKLCH light mode calculados perceptualemente (hue 85 superficies, hue 315 texto, contraste ≥4.5:1 WCAG AA). ThemeProvider + ThemeToggle (Radix Popover, iconos Monitor/Sun/Moon). Script anti-FOUC inline en `<head>`.
- **Banner anti-monetización** (Tarea 5): aviso superior fijo "Este espacio es libre de dinero. Sin anuncios, sin afiliados, sin tracking. Lo comercial vive en alexendros.dev". Descartable (localStorage), respeta `prefers-reduced-motion`, animación slide-down/up, glass effect con `--ax-glass-*` tokens.
- **Enlace a alexendros.dev** (Tarea 8): nav desktop "Productos" + footer "Hub de productos → alexendros.dev" con icono ExternalLink, `target="_blank" rel="noopener noreferrer"`.
- **Tags firmados + GitHub Releases** (Tarea 6): workflow `release.yml` con `workflow_dispatch`, GPG signing en runner self-hosted, `softprops/action-gh-release@v2`, artifacts `out/**/*`.

### Corregido

- **CI hardening**: GitHub Actions pineados a commit SHA exactos (checkout, setup-node, upload-artifact, action-gh-release). Shell injection prevenido en `release.yml` (inputs → env). Schedule CI reducido de cada 30min a cada 6h. `concurrency` + `cancel-in-progress` añadido.
- **Dependabot cooldown**: `cooldown.default-days: 7` añadido a ambos ecosistemas (npm + github-actions).
- **Badge a11y contraste**: `--ax-accent-fg` en light mode corregido de `oklch(0.08→0.05)` para alcanzar ≥4.5:1 WCAG AA en badges "En construcción".
- **CSS huérfano**: 4 declaraciones sueltas eliminadas de `components.css` (`width: 2rem`, `WhiteSpace`, reglas pseudo).
- **CHANGELOG.md** (Tarea 1): URLs repo actualizadas `Alexendros/website-alexendrosme` → `Soluciones-Alexendros/website-alexendrosme`.
- **CI unificado v4** (Tarea 2): `actions/checkout@v4`, `setup-node@v4` con `node-version-file: .nvmrc`, `upload-artifact@v4`, `concurrency` + `cancel-in-progress`.
- **package.json engines.node** (Tarea 3): `>=24` → `>=22` (alineado con `.nvmrc` = 22).
- **Sitemaps/JSON-LD**: snapshot regression actualizados (12 imágenes). Build + tests + lint + tsc 0 errores.

### Seguridad

- CI workflows: SHA pinning en los 4 GitHub Actions, sanitización de inputs vía `env`, schedule anti-oversampling.

### Cambiado

- `app/layout.tsx`: `<script>` inline reemplazado por referencia a `public/theme.js` con Next.js `Script` component.
- `lib/content/loader.ts`: `gray-matter` reemplaza parser regex manual.
- `lighthouserc.cjs`: añadidos presupuestos de rendimiento y recursos.
- `playwright.config.ts`: eliminada exclusión de tests a11y en CI.
- `app/styles/tokens/colors.css`: añadidos tokens light mode vía `@media (prefers-color-scheme: light)` y `[data-theme="light"]` overrides.
- `app/styles/tokens/index.css`: capa semántica shadcn reactiva a tema (media query + data-theme).
- `app/styles/tokens/spacing.css`: removido `color-scheme: dark` hardcoded.
- `app/layout.tsx`: envuelto en `<ThemeProvider>`, script anti-FOUC, `viewport.colorScheme: "dark light"`, clase `dark` removida de `<html>`.
- `components/nav.tsx`: integrado `<ThemeToggle />`, añadido enlace "Productos" (desktop-only).
- `components/footer.tsx`: añadido enlace "Hub de productos → alexendros.dev".
- `app/styles/components.css`: estilos `.anti-monetization-banner`, `.desktop-only`, utilidades glass.

## [0.3.0] — 2026-05-09 · SPA landing v2

### Añadido

- **SPA one-page**: tres secciones ancla (`#biografia`, `#misiones`, `#experiencias`) con smooth scroll, `scroll-margin-top` e IntersectionObserver para active nav state.
- **Atmósfera Vergina Imperial v0.2.2**: cuatro capas CSS (`haze`, `spark`, `dust`, `vignette`) con animación `atm-drift`, respeta `prefers-reduced-motion`.
- **FAB Convócame**: mailto + Telegram (en preparación) + Matrix (próximamente). Popover Radix, foco-trap nativo, Escape devuelve foco al trigger.
- **FAB Mis aliados**: Claude AI + Proton + Playlist (TBD). Popover Radix con `rel="sponsored nofollow"`.
- **Redirects 308** en `vercel.json` para las 6 rutas legacy (`/autobiografia→/#biografia`, `/proyectos→/#misiones`, `/experiencia→/#experiencias`, `/contacto→/`, `/bitacora→/`, `/uses→/#experiencias`).
- **Legales pedagógicas** (4-bloques: esencial / detalle / derechos / texto formal): aviso-legal, privacidad, cookies. Sin botones de aceptación (no hay cookies de terceros).
- **Tests E2E Playwright** (46 passed, 0 failed): smoke, skip-link, FABs, anchors, responsive, axe-core WCAG 2.1 AA sobre 4 rutas × 3 viewports.
- **CI job `e2e`** en GitHub Actions (pnpm install → playwright install → test, artefacto de fallo).
- `components/ui/popover.tsx`: Popover Radix shadcn-style sobre `radix-ui`.
- `lib/contact.ts`: `buildMailto()` + tipos de estado de contacto.

### Cambiado

- `components/nav.tsx`: eliminadas rutas `/bitacora`, `/uses`, `/contacto`, `/proyectos`, `/autobiografia`, `/experiencia`. Nav reducido a 3 anchors. Logo hace `scrollTo(top:0, smooth)`.
- `lib/site.ts`: `siteConfig.nav` reducido; añadidos `siteConfig.contact` y `siteConfig.referrals`.
- `components/footer.tsx`: enlace de afiliados apunta a `#experiencias` (anchor SPA); eliminado enlace muerto `/experiencia#recomendaciones`.
- `app/layout.tsx`: integra `<Atmosphere />` y `pb-28 md:pb-0` en `<main>` para el FAB.
- `vercel.json`: añadidos 6 redirects permanentes.
- `app/styles/components.css`: añadidos `.mission-card`, `.referral-item`, `.atm*`, `.fab-stack`, `.fab-btn`, `.fab-item*`, `.fab-divider`, `.fab-section-label`.
- `app/styles/motion.css`: añadido `@keyframes atm-drift` + override `prefers-reduced-motion` para `.atm*`.

### Eliminado

- Rutas `/autobiografia`, `/bitacora`, `/contacto`, `/experiencia`, `/proyectos`, `/uses` (seis carpetas `app/<ruta>/`).
- `app/uses/redirect-client.tsx` (client component huérfano).

### Documentación

- `docs/audits/auditoria-tecnica-2026-04-14.md`: renombrado desde `AUDITORÍA TÉCNICA alexendros.md` + nota de snapshot histórico superseded.
- `docs/audits/AUDIT-REPORT.md`: ya existente en main.

### Eliminado

- (pendiente)

### Corregido

- (pendiente)

### Seguridad

- (pendiente)

## [0.2.0] - 2026-06-27

### Added

- Design system completo con 75+ tokens CSS con prefijo `--ax-*`
- `DESIGN.md` con documentación YAML frontmatter + markdown del sistema de diseño
- Tokens: colores (5 semánticos + 3 neutrales + accent), motion (3 durations + 3 easings), spacing (radius, z-index, layout)
- Triple cadena de aliases: `--ax-accent` → `--ax-brand-primary` → `--primary` (shadcn)
- DOCUMENTATION.md: guía de uso de tokens en componentes

### Changed

- Migración completa de tokens `--*` a `--ax-*` en 27 archivos (256 ocurrencias)
- `package.json`: name → `website-alexendrosme`, version → `0.2.0`, license → MIT
- CI workflow: pnpm → npm (pnpm incompatible con entorno)
- Repo renombrado: `mi-website-personal` → `website-alexendrosme`
- 22 referencias actualizadas en 16 archivos de documentación

### Fixed

- `gray-matter` build crash: pin `js-yaml@~3.14.1` (v5.x eliminó `safeLoad`)
- npm override para resolver vulnerabilidad moderada en postcss

## [0.1.0] — 2026-MM-DD

### Añadido

- Versión inicial del repositorio con canon de documentación aplicado.

[0.8.0]: https://github.com/Soluciones-Alexendros/website-alexendrosme/compare/v0.7.2...v0.8.0
[0.7.2]: https://github.com/Soluciones-Alexendros/website-alexendrosme/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/Soluciones-Alexendros/website-alexendrosme/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/Soluciones-Alexendros/website-alexendrosme/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/Soluciones-Alexendros/website-alexendrosme/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/Soluciones-Alexendros/website-alexendrosme/compare/v0.3.0...v0.5.0
[0.3.0]: https://github.com/Soluciones-Alexendros/website-alexendrosme/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/Soluciones-Alexendros/website-alexendrosme/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Soluciones-Alexendros/website-alexendrosme/releases/tag/v0.1.0
