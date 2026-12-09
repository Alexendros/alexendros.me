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

La suite Vitest cubre `lib/` (lógica pura, i18n, SEO, carga de contenido,
estrategias del service worker) y componentes puros, con contratos de los
artefactos públicos (sitemaps, feeds, search-index). El umbral global es 80 %
en líneas, sentencias, funciones y ramas (`pnpm run test:coverage`). Playwright
cubre los flujos e2e, accesibilidad y SEO de página.

## Jobs del pipeline principal

| Job       | Qué hace                                                                                    |
| --------- | ------------------------------------------------------------------------------------------- |
| `quality` | format, typecheck, lint, verify (SHAs + vercel), `pnpm audit` (informativo; no gate)        |
| `test`    | Vitest (`pnpm run test:coverage`) con umbral global del 80 %                                |
| `build`   | `next build` (export `out/`); sube artefacto `static-export`                                |
| `smoke`   | sirve el export y comprueba `/`, `/opinion`, `/en`, `/search`, `robots.txt` y `sitemap.xml` |

La ruta retirada por el ADR 0006 no entra en el smoke: devolvería 404 a
propósito.

Jobs de producto que **no se renombran** (branch protection): `e2e`,
`lhci`, `a11y`, `perf`, `deploy`.

`release.yml`, `lighthouse-scores.yml` y `visual-regression.yml` siguen
aparte.
