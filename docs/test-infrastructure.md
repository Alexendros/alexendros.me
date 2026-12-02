# Infraestructura de tests

## Contrato actual

La suite activa es **Playwright** en `tests/*.spec.ts` (e2e, a11y, visual).

Vitest sigue instalado y el job CI `test` ejecuta `pnpm run test -- --coverage`,
pero `vitest.config.ts` tiene `include: []` y `passWithNoTests: true`: el job
pasa vacío. La cobertura de código ya no se mide con umbrales.

```ts
// vitest.config.ts (resumen)
test: {
  include: [],
  passWithNoTests: true,
  coverage: {
    thresholds: { lines: 0, statements: 0, functions: 0, branches: 0 },
  },
}
```

## Convenciones para nuevos tests

| Need                        | Where                                          |
| --------------------------- | ---------------------------------------------- |
| Flujos de página, a11y, SEO | `tests/*.spec.ts` (Playwright)                 |
| Suite unitaria Vitest       | No está activa; no añadir `__tests__/` sin ADR |

## Separación de runners

No pongas specs Playwright bajo un glob que Vitest descubra por defecto.
Hoy Vitest no descubre nada (`include: []`), así que los dos runners no
chocan. Si reactivas Vitest, fija un `include` explícito que no coincida
con `tests/*.spec.ts`.
