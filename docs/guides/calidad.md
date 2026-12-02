# Guía: calidad y cobertura

### Propósito de este documento

- **Objetivos:** Fijar umbrales de cobertura y el significado de los jobs
  `quality` / `test` / `build` / `smoke`.
- **Estructura:** Gate de cobertura → tabla de jobs del pipeline principal
  (release, Lighthouse y visual quedan aparte).
- **Contenido a integrar según contexto:** Adapta umbrales (este repo
  63/62/60/49; flota ≥ 70 %). No copies gates de otro paquete. No bajes el
  gate por debajo del baseline del producto.

## Gate de cobertura

El proyecto ha migrado de tests unitarios (Vitest) a tests e2e (Playwright).
La cobertura de código ya no se mide con umbrales en CI.

## Jobs del pipeline principal

| Job       | Qué hace                                                                             |
| --------- | ------------------------------------------------------------------------------------ |
| `quality` | format, typecheck, lint, verify (SHAs + vercel), `pnpm audit` (informativo; no gate) |
| `test`    | Sin tests unitarios — `pnpm run test` pasa sin tests (passWithNoTests)               |
| `build`   | `next build` (export `out/`); sube artefacto `static-export`                         |
| `smoke`   | sirve el export y comprueba `/`, `/opinion`, `/en`                                   |

La ruta retirada por el ADR 0006 no entra en el smoke: devolvería 404 a
propósito.

Jobs de producto que **no se renombran** (branch protection): `e2e`,
`lhci`, `a11y`, `perf`, `deploy`.

`release.yml`, `lighthouse-scores.yml` y `visual-regression.yml` siguen
aparte.
