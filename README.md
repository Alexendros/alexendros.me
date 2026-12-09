# Mi propio portal de contenido personal con código abierto accesible desde internet.

### Propósito de este documento

- **Objetivos:** Presentar alexendros.me, el stack estático y los contratos
  públicos (arranque, colecciones, CI) para humanos, CI y agentes.
- **Estructura:** Identidad y badges → qué es → stack → desarrollo local →
  estructura → design system → comunidad.
- **Contenido a integrar según contexto:** Adapta nombre, badges y rutas de
  este sitio. No copies stack/devops de alexendros.dev ni un README de CLI.
  La colección es `opinion`. No reescribas el copy editorial
  en un PR de plataforma.

> Espacio personal libre de monetización: opinión y pensamiento.

[![Deployed on Vercel](https://img.shields.io/badge/vercel-%23000000?logo=vercel&logoColor=white)](https://alexendros.me)
[![CI: build · e2e · lhci · a11y · perf](https://img.shields.io/github/actions/workflow/status/Soluciones-Alexendros/website-alexendrosme/ci.yml?branch=main&logo=github&label=CI&style=flat-square)](https://github.com/Soluciones-Alexendros/website-alexendrosme/actions/workflows/ci.yml)
[![Lighthouse](https://img.shields.io/endpoint?url=https%3A%2F%2Fgist.githubusercontent.com%2FAlexendros%2Fff3b2a0e0c6ea0a662af759b1fc5de14%2Fraw%2Flighthouse.json&logo=lighthouse&style=flat)](https://googlechrome.github.io/lighthouse/viewer/?psiurl=https%3A%2F%2Falexendros.me)
[![Release: v0.8.0](https://img.shields.io/github/v/release/Soluciones-Alexendros/website-alexendrosme?logo=github&label=Release&style=flat-square)](https://github.com/Soluciones-Alexendros/website-alexendrosme/releases)
[![Next.js](https://img.shields.io/badge/next.js-16-black?logo=next.js)](https://nextjs.org)
[![Tailwind CSS](https://img.shields.io/badge/tailwind-4-06b6d4?logo=tailwindcss)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/typescript-strict-3178c6?logo=typescript)](https://www.typescriptlang.org)
[![Tests: Playwright e2e](https://img.shields.io/badge/tests-Playwright%20e2e-44cc11?logo=playwright)](https://github.com/Soluciones-Alexendros/website-alexendrosme/actions)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Content: CC BY-NC-SA 4.0](https://img.shields.io/badge/content-CC%20BY--NC--SA%204.0-orange.svg)](https://alexendros.me/legal/licencia)

## Qué es

Sitio web personal estático para [alexendros.me](https://alexendros.me). Contenido editorial sobre soberanía digital, crítica tecnológica y alternativas al modelo de plataformas.

- **[Opinión](https://alexendros.me/opinion)** — ensayos y crítica en voz humana

## Stack

| Capa      | Tecnología                                                                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack)                                                                                                  |
| Estilos   | [Tailwind CSS v4](https://tailwindcss.com) + design system `--ax-*`                                                                                       |
| Tipado    | [TypeScript](https://www.typescriptlang.org) strict                                                                                                       |
| Contenido | Markdown (`.mdx`) + [gray-matter](https://github.com/jonschlinkert/gray-matter) + Zod + [react-markdown](https://github.com/remarkjs/react-markdown)      |
| UI        | [shadcn/ui](https://ui.shadcn.com) + [Radix UI](https://www.radix-ui.com) + [Lucide](https://lucide.dev)                                                  |
| Deploy    | [Vercel](https://vercel.com) (export estático)                                                                                                            |
| Testing   | [Playwright](https://playwright.dev) (e2e + a11y WCAG 2.1/2.2); [Vitest](https://vitest.dev) (unitarios, componentes y contratos con umbral de cobertura) |

**Ref:** [CHANGELOG](CHANGELOG.md) · [DECISIONS](DECISIONS.md) ·
[ARCHITECTURE](ARCHITECTURE.md) · [AGENTS](AGENTS.md) · [docs/](docs/) ·
[CONTRIBUTING](CONTRIBUTING.md) · [SECURITY](SECURITY.md)

## Desarrollo local

```bash
# Clonar
git clone git@github.com:Soluciones-Alexendros/website-alexendrosme.git
cd website-alexendrosme

# Instalar (pnpm 11; lockfile pnpm-lock.yaml)
pnpm install --frozen-lockfile

# Desarrollo
pnpm run dev          # localhost:3000 (Turbopack)

# Build
pnpm run build        # export estático en ./out

# Tests
pnpm run test         # unit (Vitest)
pnpm run test:e2e     # e2e (Playwright)
pnpm run smoke        # rutas canónicas del export (`out/` previo)

# Lint + tipos
pnpm run lint
pnpm run typecheck
```

## Estructura

```
├── app/                  # App Router (rutas + layouts)
│   ├── styles/           # CSS: tokens, base, components, prose
│   ├── opinion/          # Colección: ensayos (blog)
│   ├── en/               # Árbol EN (SSG + hreflang)
│   └── legal/            # Páginas legales
├── components/           # Componentes React (shadcn/ui base)
├── content/              # MDX (opinion)
├── lib/                  # Utilidades (cn, content loader, schemas)
├── public/               # Assets estáticos
├── DESIGN.md             # Sistema de diseño v1
├── ARCHITECTURE.md       # Decisiones técnicas
└── docs/                 # ADRs, guías y runbooks
```

## Sistema de diseño

Ver [DESIGN.md](DESIGN.md) para documentación completa de tokens, componentes y principios.

Tokens con prefijo `--ax-*` para colores, motion, spacing y layout. Triple cadena de aliases compatible con shadcn/ui.

## Licencia y comunidad

Contenido editorial: [CC BY-NC-SA 4.0](https://alexendros.me/legal/licencia).
Código fuente: [MIT](LICENSE). Detalle de ambas:
[página de licencia](https://alexendros.me/legal/licencia).
Contribuciones: [CONTRIBUTING.md](CONTRIBUTING.md).
Conducta: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Vulnerabilidades:
[SECURITY.md](SECURITY.md). Soporte: [SUPPORT.md](SUPPORT.md).

<!-- RELEASE_SECTION_START -->
<details>
<summary><strong>v0.19.0</strong> (2026-12-09)</summary>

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

</details>
<!-- RELEASE_SECTION_END -->

# trigger ci
