# AGENTS.md

### Propósito de este documento

- **Objetivos:** Fijar el contrato operativo para agentes de código y el rol
  Mantenedor: fuentes de verdad, autonomía, comandos y Definition of Done.
- **Estructura:** Destinatarios → fuentes de verdad → unidad de trabajo →
  autonomía → stack y comandos → convenciones → layout → Definition of Done.
- **Contenido a integrar según contexto:** Adapta layout, scripts pnpm y umbrales
  de cobertura de este sitio. No copies un `AGENTS.md` de CLI/SaaS ni muevas
  stack/devops a este repo (viven en alexendros.dev). No reescribas rutas de
  contenido ni el export estático sin ADR.

**Destinatarios:** agentes de código y el rol Mantenedor que trabajen en este
repositorio.  
**Propósito:** contrato operativo. Homogeneizamos **nombres y contratos**, no
el lenguaje ni la UI del producto.

## Fuentes de verdad (orden)

1. [README.md](./README.md) — qué es el sitio y cómo arrancarlo
2. Este archivo
3. [ARCHITECTURE.md](./ARCHITECTURE.md)
4. [CONTRIBUTING.md](./CONTRIBUTING.md)
5. [SECURITY.md](./SECURITY.md) — política de seguridad, reporte de vulnerabilidades, cabecera
6. [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) — código de conducta
7. [CHANGELOG.md](./CHANGELOG.md) — historial de cambios (Keep a Changelog)
8. [docs/DESIGN.md](./docs/DESIGN.md) / [docs/STYLEGUIDE.md](./docs/STYLEGUIDE.md) — perfil `--ax-*`; la gramática visual está en el manual enlazado desde `docs/DESIGN.md`
9. [docs/SECURITY.md](./docs/SECURITY.md) — normativa aplicable (RGPD, LSSI-CE, WCAG, ePrivacy) + ROPA art. 30 + evidencias
10. [docs/guides.md](./docs/guides.md) — guías técnicas: desarrollo, calidad, accesibilidad, design system, componentes
11. [docs/runbooks.md](./docs/runbooks.md) — runbooks: CI/deploy, política de despliegue, procedimiento release
12. [docs/ROADMAP.md](./docs/ROADMAP.md) — planificación por fases

No reinventes requisitos. Si falta ancla, paras y preguntas.

## Hechos de producto

- Sitio personal estático: Next.js 16 (App Router), Tailwind v4, TypeScript
  strict, `output: "export"`, deploy en Vercel.
- Colección activa: `opinion`. El ADR 0006 retiró `proyectos` sin
  redirección. Esas URLs no se restauran.
- Contenido en voz humana y simplificado. Stack, devops y producto comercial
  viven en [alexendros.dev](https://alexendros.dev); aquí solo enlaces en
  banner, nav y footer.
- Espacio libre de monetización (anti-anuncios / anti-afiliados).
- Design system dark-first con tokens `--ax-*` y oklch.

## Unidad de trabajo

```
Objetivo: <resultado verificable>
Traza: <ADR / issue / ruta>
Alcance: <archivos>
Exclusiones: <qué no harás>
Pruebas: pnpm test / pnpm run test:e2e / pnpm run smoke
Criterio de cierre: CI quality + test + build + smoke verdes
```

Una sesión = una unidad cohesiva. PR pequeño. Mensajes al humano y commits en
español (Conventional Commits). Al abrir PRs desde el flujo de commit,
crearlos como **draft**.

## Autonomía

**Puedes sin preguntar**

- Tests que fijan comportamiento ya aceptado
- Corregir lint/format/typecheck causados por tu cambio
- Docs de guía/runbook en español
- Refactors locales que no cambien rutas públicas ni el copy editorial

**Requiere confirmación**

- Cambiar colecciones, slugs o el contrato de export estático → ADR previo
- Dependencia runtime nueva
- Tocar `release.yml`, Lighthouse budgets o branch protection
- Introducir monetización, afiliados o formularios con input de usuario

## Stack y comandos

- Node 24 (`.nvmrc`), pnpm 11 (`packageManager`), TypeScript strict, Next.js 16, Tailwind v4
- Suite activa: Playwright e2e/a11y en `tests/` y Vitest (unitarios, componentes
  y contratos) con umbral global de cobertura del 80 % (`pnpm run test:coverage`).
  El job `test` de CI ejecuta la cobertura.

```bash
nvm use && pnpm install --frozen-lockfile
pnpm run typecheck && pnpm run lint && pnpm run format:check
pnpm run test
pnpm run build && pnpm run smoke
pnpm run test:e2e
```

CI principal (`.github/workflows/ci.yml`): jobs `quality`, `test`, `build`,
`smoke`. Los jobs de producto `e2e`, `lhci`, `a11y`, `perf` y `deploy` quedan
en el mismo workflow y no se renombran (branch protection).

## Convenciones

- Ramas `feat/` `fix/` `docs/` `chore/` (los agentes Cloud usan `cursor/…`)
- Sin hooks pre-commit: corre format/lint en local o déjalos al CI
- Idioma: README/CONTRIBUTING/docs de guía en español
- No commitees `out/`, `.next/`, `coverage/`, `test-results/` ni secretos

## Layout

```
app/            App Router (rutas + layouts + estilos)
components/     UI (shadcn/ui + Radix + Lucide)
content/        MDX: opinion/
lib/            loader, i18n, seo, feed, theme
public/         sitemaps, feeds, search-index, og/
docs/           DESIGN.md, STYLEGUIDE.md, SECURITY.md, guides.md, runbooks.md, ROADMAP.md, README.md
tests/          README.md (infraestructura Playwright + Vitest)
```

## Definition of Done

- Criterios de la traza cumplidos
- Jobs `quality`, `test`, `build` y `smoke` verdes
- Docs canónicos actualizados si cambia el contrato
- Sin secretos en el diff

## Learned User Preferences

- No mezclar la migración TypeScript 6→7 (issue #120 / bloqueo por typescript-eslint) con remediaciones de dependencias o code scanning.
- Auto-merge solo cuando el PR esté todo verde; preferir merge commit (nunca squash) al cerrar BUILD.

## Learned Workspace Facts

- El clone `Portales/alexendrosme` corresponde al repo GitHub `Soluciones-Alexendros/website-alexendrosme`; producción publicada: `https://alexendros.me`.
- Al tocar CI, `renovate.json`, `SECURITY.md` o `CODEOWNERS`, alinear con `Soluciones-Alexendros/repo-standard`.
- Renovate es el único bot de dependencias; Dependabot solo para alertas (no añadir `dependabot.yml`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
