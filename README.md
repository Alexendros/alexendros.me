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
[![Tests: 323 passed](https://img.shields.io/badge/tests-323%20passed-44cc11?logo=vitest)](https://github.com/Soluciones-Alexendros/website-alexendrosme/actions)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Content: CC BY-NC-SA 4.0](https://img.shields.io/badge/content-CC%20BY--NC--SA%204.0-orange.svg)](https://alexendros.me/legal/licencia)

## Qué es

Sitio web personal estático para [alexendros.me](https://alexendros.me). Contenido editorial sobre soberanía digital, crítica tecnológica y alternativas al modelo de plataformas.

- **[Opinión](https://alexendros.me/opinion)** — ensayos y crítica en voz humana

## Stack

| Capa      | Tecnología                                                                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack)                                                                                             |
| Estilos   | [Tailwind CSS v4](https://tailwindcss.com) + design system `--ax-*`                                                                                  |
| Tipado    | [TypeScript](https://www.typescriptlang.org) strict                                                                                                  |
| Contenido | Markdown (`.mdx`) + [gray-matter](https://github.com/jonschlinkert/gray-matter) + Zod + [react-markdown](https://github.com/remarkjs/react-markdown) |
| UI        | [shadcn/ui](https://ui.shadcn.com) + [Radix UI](https://www.radix-ui.com) + [Lucide](https://lucide.dev)                                             |
| Deploy    | [Vercel](https://vercel.com) (export estático)                                                                                                       |
| Testing   | [Vitest](https://vitest.dev) + [Playwright](https://playwright.dev)                                                                                  |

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
<summary><strong>v0.17.0</strong> (2026-12-02)</summary>

## [0.17.0] — 2026-12-02

### Cambiado

- El sitio consume VisualManual v0.2.0: hojas vendidas, clases `ds-*`, claro y oscuro, sin acento. El contenido se queda.
- El tema y el idioma usan el segmento del manual (Claro, Oscuro, Sistema). La cabecera y el cajón son lienzo opaco, sin cristal. El color del navegador y el icono siguen el lienzo de v0.2.0. La elección de tema también se guarda en la cookie `ax-th`, y `data-theme-choice` distingue la elección del tema resuelto. El nombre accesible de ES y EN incluye la sigla visible.
- El aviso de espacio libre de monetización es un `ds-alert` opaco: insignias `ds-badge`, enlace en contorno y cierre sin giro. Sin desenfoque ni línea que barra el borde. El texto se queda.
- Las fichas de principios y de «Sigue leyendo» son `ds-card` opacas: radio de 8 px y sombra de 1 px. Sin desenfoque, sin foco de luz y sin elevación. El texto se queda.

</details>
<!-- RELEASE_SECTION_END -->

# trigger ci
