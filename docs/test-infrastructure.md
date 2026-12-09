# Infraestructura de tests

## Contrato actual

Hay dos runners con responsabilidades separadas:

- **Playwright** en `tests/*.spec.ts`: e2e, accesibilidad y SEO de página,
  además de la regresión visual (`@visual`).
- **Vitest** en `tests/unit/`, `tests/components/` y `tests/contracts/`:
  lógica de `lib/`, componentes puros con `renderToStaticMarkup` y contratos de
  los artefactos públicos (sitemaps, feeds, `search-index.json`).

`vitest.config.ts` define cuatro proyectos (`unit`, `unit-dom`, `components`,
`contracts`) y un umbral global de cobertura del 80 % en líneas, sentencias,
funciones y ramas. `passWithNoTests` ya no está activo: una suite vacía falla.

```bash
pnpm run test            # Vitest, todos los proyectos
pnpm run test:coverage   # Vitest + cobertura con umbrales (job CI `test`)
pnpm run test:e2e        # Playwright sin regresión visual
pnpm run test:a11y       # Playwright: a11y 2.1 + WCAG 2.2
```

## Convenciones para nuevos tests

| Necesidad                          | Ubicación                              |
| ---------------------------------- | -------------------------------------- |
| Flujos de página, a11y, SEO        | `tests/*.spec.ts` (Playwright)         |
| Lógica pura de `lib/`              | `tests/unit/*.test.ts` (entorno Node)  |
| Lógica que toca `document`/storage | `tests/unit/dom/*.test.ts` (happy-dom) |
| Componentes puros                  | `tests/components/*.test.tsx`          |
| Artefactos públicos generados      | `tests/contracts/*.test.ts`            |

## Separación de runners

Playwright usa `testMatch: /.*\.spec\.ts$/` y Vitest solo descubre los globs
explícitos de cada proyecto. No pongas specs Playwright bajo `tests/unit/`,
`tests/components/` ni `tests/contracts/`, ni tests Vitest con extensión
`.spec.ts`.
