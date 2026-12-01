# Guía: desarrollo local

### Propósito de este documento

- **Objetivos:** Arrancar el repo en local (pnpm, Node 24), servir el sitio
  y saber qué documento actualizar según el tipo de cambio.
- **Estructura:** Requisitos → arranque → comprobaciones antes del PR →
  tabla «dónde documentar».
- **Contenido a integrar según contexto:** Adapta Node, lockfile y scripts
  de este sitio. No copies un setup de monorepo ni el de una CLI.

## Requisitos

- Node.js 24 (`nvm use` lee `.nvmrc`; `engines.node` es `24.x`)
- pnpm 11 (`packageManager`; el lockfile es `pnpm-lock.yaml`)

## Arranque

```bash
nvm use
pnpm install --frozen-lockfile
pnpm run dev          # localhost:3000 (Turbopack)
```

El sitio es un export estático. No hay variables de entorno obligatorias.
Vercel Analytics, si aplica, se configura en el dashboard.

## Antes de abrir un PR

```bash
pnpm run typecheck && pnpm run lint && pnpm run format:check
pnpm run test -- --coverage
pnpm run build && pnpm run smoke
pnpm run test:e2e
```

Hook husky: lint-staged (prettier + eslint) en pre-commit.

## Dónde documentar

| Cambio                             | Documento                                    |
| ---------------------------------- | -------------------------------------------- |
| Ruta, colección o copy de producto | `README.md` + contenido MDX                  |
| Export, Vercel, frontera .dev      | ADR en `docs/architecture/decisions/`        |
| Tokens / atmósfera                 | `DESIGN.md` y `docs/guides/design-system.md` |
| Fallo operativo de CI/deploy       | runbook en `docs/runbooks/`                  |
