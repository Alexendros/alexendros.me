# Guías Técnicas — alexendros.me

> **Fuente única** para guías de desarrollo, calidad, accesibilidad, diseño
> del sistema y componentes. Sustituye `docs/guides/desarrollo.md`,
> `docs/guides/calidad.md`, `docs/guides/accesibilidad.md`,
> `docs/guides/components.md` y `docs/guides/design-system.md`.

---

## 1. Desarrollo Local y PR

### Requisitos

- Node.js 24 (`nvm use` lee `.nvmrc`; `engines.node` es `24.x`)
- pnpm 11 (`packageManager`; el lockfile es `pnpm-lock.yaml`)

### Arranque

```bash
nvm use
pnpm install --frozen-lockfile
pnpm run dev          # localhost:3000 (Turbopack)
```

El sitio es un export estático. No hay variables de entorno obligatorias.
Vercel Analytics, si aplica, se configura en el dashboard.

### Antes de abrir un PR

```bash
pnpm run typecheck && pnpm run lint && pnpm run format:check
pnpm run test
pnpm run build && pnpm run smoke
pnpm run test:e2e
```

Sin hooks pre-commit: corre format/lint en local o déjalos al CI.

### Ramas y commits

- Ramas: `feat/` `fix/` `docs/` `chore/` (los agentes Cloud usan `cursor/…`)
- Sin hooks pre-commit: corre format/lint en local o déjalos al CI
- Idioma: README/CONTRIBUTING/docs de guía en español
- No commitees `out/`, `.next/`, `coverage/`, `test-results/` ni secretos

### Dónde documentar

| Cambio                             | Documento                                  |
| ---------------------------------- | ------------------------------------------ |
| Ruta, colección o copy de producto | `README.md` + contenido MDX                |
| Export, Vercel, frontera .dev      | ADR en `docs/` (histórico en CHANGELOG.md) |
| Tokens / atmósfera                 | `docs/DESIGN.md` y `docs/STYLEGUIDE.md`    |
| Fallo operativo de CI/deploy       | `docs/runbooks.md`                         |
| Cumplimiento / ROPA                | `docs/SECURITY.md`                         |

---

## 2. Calidad y CI

### Gate de cobertura

La suite Vitest cubre `lib/` (lógica pura, i18n, SEO, carga de contenido,
estrategias del service worker) y componentes puros, con contratos de los
artefactos públicos (sitemaps, feeds, search-index). El umbral global es 80 %
en líneas, sentencias, funciones y ramas (`pnpm run test:coverage`). Playwright
cubre los flujos e2e, accesibilidad y SEO de página.

### Jobs del pipeline principal

| Job       | Qué hace                                                                                    |
| --------- | ------------------------------------------------------------------------------------------- |
| `quality` | format, typecheck, lint, verify (SHAs + vercel), `pnpm audit` (informativo; no gate)        |
| `test`    | Vitest (`pnpm run test:coverage`) con umbral global del 80 %                                |
| `build`   | `next build` (export `out/`); sube artefacto `static-export`                                |
| `smoke`   | sirve el export y comprueba `/`, `/opinion`, `/en`, `/search`, `robots.txt` y `sitemap.xml` |

La ruta retirada por el ADR 0006 no entra en el smoke: devolvería 404 a propósito.

Jobs de producto que **no se renombran** (branch protection): `e2e`,
`lhci`, `a11y`, `perf`, `deploy`.

`release.yml`, `lighthouse-scores.yml` y `visual-regression.yml` siguen aparte.

Lighthouse budgets: LCP < 4s, CLS < 0.1, TBT < 300ms.

---

## 3. Accesibilidad (WCAG 2.2 AA)

### Compromiso

`alexendros.me` se diseña y mantiene con el objetivo de cumplir las **Pautas de
Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA**, del W3C.

### Estado declarado

- **Conformidad plena:** no declarada.
- **Estado:** conformidad parcial verificada mediante pruebas automatizadas.
- **Alcance comprobado:** las rutas incluidas en `tests/a11y.spec.ts`,
  `tests/a11y-wcag22.spec.ts` y `tests/a11y-baseline.spec.ts` (inicio ES/EN,
  opinión, etiquetas, búsqueda, páginas legales y 404), con axe-core y las
  etiquetas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22a` y `wcag22aa`.
  El job `a11y` de CI ejecuta los dos primeros y exige cero violaciones.
- **Lighthouse:** el presupuesto de CI exige una puntuación de accesibilidad
  igual o superior a 0,95.

La verificación automatizada cubre WCAG 2.1 y 2.2 A/AA mediante axe-core,
incluidos el tamaño mínimo de objetivo (2.5.8) y el reflujo a 320 px (1.4.10)
en `tests/a11y-wcag22.spec.ts`. Sigue sin cubrir la totalidad de los criterios
ni sustituye una auditoría manual.

### Medidas implementadas

- Idioma del documento (`lang="es"` o `lang="en"`) coherente con la ruta.
- Enlace de salto al contenido principal (`components/skip-link.tsx`).
- Navegación y diálogos operables con teclado; el aviso informativo se cierra
  con `Escape` (`components/anti-monetization-banner.tsx`).
- Indicadores de foco visibles con tokens `--ax-ring`.
- Preferencia de movimiento: se respeta `prefers-reduced-motion` y existe un
  control para pausar o reanudar las animaciones decorativas
  (`components/motion-toggle.tsx`, `lib/motion.ts`), conforme a WCAG 2.2.2.
- Iconos decorativos con `aria-hidden` y controles con nombre accesible.
- Contraste y estructura semántica comprobados por axe-core en las rutas
  cubiertas.
- Sin audio ni vídeo con reproducción automática.
- Diseño responsive con reflujo en pantallas estrechas.

### Límites conocidos

- No se ha realizado una auditoría manual completa ni pruebas con personas
  usuarias de lectores de pantalla (NVDA, JAWS, VoiceOver o TalkBack).
- Las pruebas automatizadas se ejecutan en Chromium mediante Playwright; no
  cubren todos los navegadores ni tecnologías de asistencia.
- Los criterios 2.4.11 (foco no oculto), 2.5.7 (movimientos de arrastre),
  3.2.6 (ayuda coherente), 3.3.7 (entrada redundante) y 3.3.8 (autenticación
  accesible) no se han verificado formalmente. Algunos no aplican por el tipo
  de sitio, pero no se declaran conformes.
- Los enlaces externos se rigen por la accesibilidad de sus propios sitios.

### Comunicar una barrera

Si encuentras una barrera de accesibilidad, escribe a
contacto@alexendros.me indicando la página, el problema y la tecnología de
asistencia que usas. Se revisará y se responderá en el plazo habitual de un mes.

### Marco legal

- **Real Decreto 1112/2018** y **Directiva (UE) 2016/2102**: no aplicables;
  son obligaciones para sitios del sector público.
- **Directiva (UE) 2019/882 (European Accessibility Act)**: no aplicable; el
  sitio no ofrece productos ni servicios comerciales a consumidores.
- **WCAG 2.2 AA**: objetivo voluntario de este proyecto.

### Revisión

- Última revisión: 2026-12.
- Próxima revisión: 2027-06 o cuando cambie la plantilla, la navegación o el
  sistema de diseño.

---

## 4. Design System (Tokens `--ax-*`)

### Fuente canónica

La gramática visual está en el [manual de VisualManual](https://visualmanual.alexendros.dev) v0.2.0. El sitio enlaza la copia vendida en `public/visualmanual/v0.2.0/tokens.css` y `components.css`. El hash está en `sri.json` de esa misma versión.

- [`docs/DESIGN.md`](../DESIGN.md) — perfil del sitio: desempate, mapa `--ds-*` → `--ax-*` y usos del latón
- [`docs/STYLEGUIDE.md`](../STYLEGUIDE.md) — convenciones de código; no duplica tokens

Prefijo `--ax-*`. Color en OKLCH. Dark-first. La cadena de alias hacia shadcn vive en `app/styles/tokens/index.css`. Si el manual y un hecho de producto discrepan, manda el orden escrito en `DESIGN.md`.

### Qué no hacer

- No importar `tokens/*.tokens.json` ni el Showcase de `webconfig`.
- No reescribir `tokens.css` ni `components.css`: si cambia la versión, sustituye la carpeta `public/visualmanual/v0.2.0/` por la publicada.
- No añadir `data-accent`. El acento opcional del manual queda apagado.
- No introducir hex legacy si el token ya existe en oklch.
- No cambiar la paleta en un PR de plataforma.

### Dónde cambiar

Tokens en `app/styles/tokens/`. Si el cambio es de contrato (nuevo alias, retirada de token), documenta en `DESIGN.md` y, si es transversal, un ADR.

---

## 5. Componentes (`components/ui/`)

### Reglas de uso

1. Todo componente nuevo o modificado consume exclusivamente tokens `--ax-*` o la capa semántica shadcn ya mapeada (`bg-card`, `text-foreground`, …). Prohibido hardcodear colores, spacing o radii.
2. Patrón: `cva` + `cn` + props tipadas + export nombrado. Sin runtime component libraries.
3. Estados mínimos: `focus-visible`, `disabled`, teclado básico.
4. Cobertura de comportamiento vía Playwright e2e en `tests/` cuando el cambio toque UI o rutas.
5. Las fichas, el campo de búsqueda y el chip del aviso usan clases `ds-*` del VisualManual (y, donde hace falta, clases de producto como `spot-card`). No hay wrappers React `Card`, `Input`, `Badge` ni `Separator`.

### Componentes disponibles

#### `Button` (`components/ui/button.tsx`)

Variantes: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`.
Tamaños: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`, `touch`, `icon-touch`.

```tsx
import { Button } from "@/components/ui/button";

<Button>Acción principal</Button>
<Button variant="outline" asChild>
  <a href="#seccion">Ir a sección</a>
</Button>
```

- `asChild` permite renderizar como enlace u otro elemento manteniendo estilos y estados.
- Adoptado en CTAs principales.

#### `Sheet` (`components/ui/sheet.tsx`)

`Sheet`, `SheetContent`, `SheetTrigger`. Menú móvil y paneles con `data-slot` para el CSS del producto y el scrim del manual.

### Superficies y controles vía `ds-*`

- Fichas del home y «sigue leyendo»: `spot-card ds-card` (enlace).
- Búsqueda: `<input class="ds-input">` en `search-dialog`.
- Chip del aviso de monetización: clase `ds-badge` en el markup del banner.

### Regla de oro

- Solo tokens `--ax-*` o capa semántica shadcn (`bg-card`, `text-foreground`, …). Prohibido hardcodear colores, spacing o radii.
- Estados mínimos exigidos en todo componente tocado: `focus-visible`, `disabled`.
