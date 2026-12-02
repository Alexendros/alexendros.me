# Perfil del design system de alexendros.me

Este archivo es el perfil del sitio. No es la fuente visual autónoma.

La gramática (cromo, botón, borde, foco, estados, espacio, movimiento) la
fija el manual en <https://visualmanual.alexendros.dev> v0.2.0. El sitio
sirve esa versión, byte a byte, desde `public/visualmanual/v0.2.0/`
(`tokens.css`, `components.css` y `fonts/` con su OFL) y la enlaza en el
layout. Los controles usan clases `ds-*`. No hay `data-accent`: el acento
opcional del manual permanece apagado y el latón no pinta el cromo.

La tipografía editorial del ADR 0005 (Source Serif 4, Source Sans 3, IBM
Plex Mono) sigue en el texto largo. Geist entra solo con las hojas, en las
piezas `ds-*`.

Los valores de abajo son el contrato (los de «después»). `app/styles/tokens/`
no cambia con este perfil: el CSS sigue con los literales anteriores hasta
el cambio que los aplique. Lo que no está aquí y no contradice al manual
sigue declarado en esas hojas. Este perfil no borra tokens.

La gramática anterior de este archivo (lienzo de hue 315, botón de latón,
borde como alias de una superficie) no es el contrato.

## Regla de desempate

1. Contraste y control nativo (WCAG 2.2 AA y el orden del propio manual).
2. Gramática del manual: tinta invertida, cromo neutro, borde de control
   distinto del filete, radio de 8 px en controles y fichas, foco con
   `outline` de 2 px y offset de 2 px, diana mínima de 24 px, y color de
   estado siempre acompañado de palabra.
3. Hechos de producto que el manual no cubre o deja fuera: prefijo
   `--ax-*`, color en OKLCH, dark-first, acento latón solo en la tabla
   «Marca», tres familias del ADR 0005, colección única `opinion`, sin
   monetización.

Si un literal de componente contradice ese orden, gana el orden. El manual
arranca `:root` en claro; aquí el producto gana el valor por defecto y
`:root` sigue siendo el tema oscuro.

## Hechos de producto

- Prefijo `--ax-*`. Paleta en OKLCH. Sin hex de marca.
- Dark-first. El tema claro existe; no es el arranque.
- Tipografía del ADR 0005: Source Serif 4, Source Sans 3 e IBM Plex Mono.
  No se carga Geist. Pesos 400 / 600 / 700.
- Colección viva: solo `opinion` (ADR 0006). Sin anuncios ni afiliados.
- El CTA principal se queda en `--ax-tap-target` (2,75 rem, 44 px). 24 px
  es el suelo de la diana, no la altura de ese control.
- `--ax-brand-primary` sigue siendo alias de `--ax-accent`. En el contrato,
  `--primary` apunta a `--ax-primary` (tinta), no al latón.

## Mapa `--ds-*` → `--ax-*`

El manual nombra `--ds-*`. Este sitio no renombra sus tokens. La columna
«Sitio» es el nombre `--ax-*` del contrato. Varios nombres (`--ax-primary`,
`--ax-separator`, `--ax-ring`, `--ax-popover`, `--ax-danger-*`,
`--ax-space-*`) todavía no están en el CSS; quedan escritos aquí para
cuando se declaren. Ningún paso de superficie es alias del borde.

`--ds-accent` del manual es el lavado neutro del puntero (`oklch(0.94 0 0)`
en claro, `oklch(0.32 0 0)` en oscuro). No se mapea a `--ax-accent`.

### Superficies

Escala de once pasos, croma 0, en los dos temas. No es del manual: el
manual no tiene once pasos. Existe para que `var(--ax-surface-*)` no quede
huérfano. El paso que sí corresponde a un `--ds-*` lo dice la columna Papel.

Oscuro. Todos por debajo de la tinta `0.985`:

| Token              | Valor              | Papel                                              |
| ------------------ | ------------------ | -------------------------------------------------- |
| `--ax-surface-0`   | `oklch(0.141 0 0)` | lienzo; `--ds-background`                          |
| `--ax-surface-50`  | `oklch(0.175 0 0)` | sin equivalente `--ds-*`                           |
| `--ax-surface-100` | `oklch(0.21 0 0)`  | ficha; `--ds-card`                                 |
| `--ax-surface-200` | `oklch(0.274 0 0)` | muted y secundario; `--ds-muted`, `--ds-secondary` |
| `--ax-surface-300` | `oklch(0.32 0 0)`  | sin equivalente `--ds-*`                           |
| `--ax-surface-400` | `oklch(0.36 0 0)`  | sin equivalente `--ds-*`                           |
| `--ax-surface-500` | `oklch(0.4 0 0)`   | no es el borde                                     |
| `--ax-surface-600` | `oklch(0.44 0 0)`  | sin equivalente `--ds-*`                           |
| `--ax-surface-700` | `oklch(0.48 0 0)`  | no es el borde                                     |
| `--ax-surface-800` | `oklch(0.52 0 0)`  | sin equivalente `--ds-*`                           |
| `--ax-surface-900` | `oklch(0.56 0 0)`  | sin equivalente `--ds-*`                           |

Claro, del más claro al más oscuro:

| Token              | Valor              | Papel                                              |
| ------------------ | ------------------ | -------------------------------------------------- |
| `--ax-surface-0`   | `oklch(1 0 0)`     | lienzo; `--ds-background`                          |
| `--ax-surface-50`  | `oklch(0.992 0 0)` | sin equivalente `--ds-*`                           |
| `--ax-surface-100` | `oklch(0.985 0 0)` | ficha; `--ds-card`                                 |
| `--ax-surface-200` | `oklch(0.967 0 0)` | muted y secundario; `--ds-muted`, `--ds-secondary` |
| `--ax-surface-300` | `oklch(0.92 0 0)`  | sin equivalente `--ds-*`                           |
| `--ax-surface-400` | `oklch(0.86 0 0)`  | sin equivalente `--ds-*`                           |
| `--ax-surface-500` | `oklch(0.78 0 0)`  | no es el borde                                     |
| `--ax-surface-600` | `oklch(0.68 0 0)`  | sin equivalente `--ds-*`                           |
| `--ax-surface-700` | `oklch(0.58 0 0)`  | no es el borde                                     |
| `--ax-surface-800` | `oklch(0.48 0 0)`  | sin equivalente `--ds-*`                           |
| `--ax-surface-900` | `oklch(0.36 0 0)`  | sin equivalente `--ds-*`                           |

`--ds-card-foreground` y `--ds-secondary-foreground` usan el mismo valor
que `--ds-foreground`: `--ax-text-primary`. No hay un token de texto nuevo
para la ficha ni para el secundario.

### Bordes

Literales propios. No `var(--ax-surface-*)`.

| Manual                        | Sitio                 | Oscuro             | Claro              | Papel                                          |
| ----------------------------- | --------------------- | ------------------ | ------------------ | ---------------------------------------------- |
| `--ds-border`, `--ds-input`   | `--ax-border-default` | `oklch(0.712 0 0)` | `oklch(0.552 0 0)` | control, ≥ 3:1                                 |
| —                             | `--ax-border-strong`  | `oklch(0.85 0 0)`  | `oklch(0.35 0 0)`  | control más marcado; no es el default          |
| `--ds-separator`              | `--ax-separator`      | `oklch(0.32 0 0)`  | `oklch(0.92 0 0)`  | filete de región; puede quedar bajo 3:1        |
| mismo número que el separador | `--ax-border-subtle`  | `oklch(0.32 0 0)`  | `oklch(0.92 0 0)`  | filete; propiedad distinta de `--ax-separator` |

### Texto, tinta y anillo

| Manual                        | Sitio                         | Oscuro                   | Claro                    |
| ----------------------------- | ----------------------------- | ------------------------ | ------------------------ |
| `--ds-foreground`             | `--ax-text-primary`           | `oklch(0.985 0 0)`       | `oklch(0.141 0 0)`       |
| —                             | `--ax-text-secondary`         | `oklch(0.85 0 0)`        | `oklch(0.32 0 0)`        |
| `--ds-muted-foreground`       | `--ax-text-tertiary`          | `oklch(0.712 0 0)`       | `oklch(0.442 0 0)`       |
| `--ds-primary`                | `--ax-primary`                | `oklch(0.985 0 0)`       | `oklch(0.141 0 0)`       |
| `--ds-primary-hover`          | `--ax-primary-hover`          | `oklch(0.85 0 0)`        | `oklch(0.28 0 0)`        |
| `--ds-primary-foreground`     | `--ax-primary-foreground`     | `oklch(0.141 0 0)`       | `oklch(0.985 0 0)`       |
| `--ds-popover`                | `--ax-popover`                | `oklch(0.21 0 0)`        | `oklch(1 0 0)`           |
| `--ds-popover-foreground`     | `--ax-popover-foreground`     | `var(--ax-text-primary)` | `var(--ax-text-primary)` |
| `--ds-ring`                   | `--ax-ring`                   | `var(--ax-text-primary)` | `var(--ax-text-primary)` |
| `--ds-destructive`            | `--ax-destructive`            | `oklch(0.577 0.215 27)`  | `oklch(0.577 0.215 27)`  |
| `--ds-destructive-hover`      | `--ax-destructive-hover`      | `oklch(0.48 0.18 27)`    | `oklch(0.48 0.18 27)`    |
| `--ds-destructive-foreground` | `--ax-destructive-foreground` | `oklch(0.985 0 0)`       | `oklch(0.985 0 0)`       |

El popover claro es blanco, no la ficha `oklch(0.985 0 0)`. El popover
oscuro coincide con la ficha. `--ax-destructive-foreground` no es
`--ax-text-primary`: en claro ese texto sobre el destructivo no llega a
4,5:1. `--ax-ring` es la tinta de primer plano, no el latón. El foco del
contrato es `outline` de 2 px con offset de 2 px (`--ds-focus-width`,
`--ds-focus-offset`) pintado con `--ax-ring`.

`--ax-text-disabled` no es texto activo. Solo el control desactivado.

El literal de `--ax-accent` no cambia: `oklch(0.76 0.12 85)` en oscuro y
`oklch(0.48 0.12 85)` en claro. `--ax-accent-bright` y `--ax-accent-dim`
siguen siendo acento de marca, no tinta de botón.

### Estados

El manual no publica un borde distinto del texto. En el contrato,
`--ax-*-border` es `var(--ax-*-fg)`. `--ax-*-bg` es el fondo suave
(`--ds-*-soft`). El nombre canónico del peligro es `--ax-danger-*`, no
`--ax-error-*`.

| Manual              | Sitio             | Oscuro                   | Claro                    |
| ------------------- | ----------------- | ------------------------ | ------------------------ |
| `--ds-success`      | `--ax-success-fg` | `oklch(0.787 0.104 158)` | `oklch(0.45 0.1 164)`    |
| `--ds-success-soft` | `--ax-success-bg` | `oklch(0.28 0.04 158)`   | `oklch(0.96 0.02 164)`   |
| `--ds-warning`      | `--ax-warning-fg` | `oklch(0.781 0.156 72)`  | `oklch(0.47 0.1 76)`     |
| `--ds-warning-soft` | `--ax-warning-bg` | `oklch(0.3 0.05 72)`     | `oklch(0.96 0.03 76)`    |
| `--ds-danger`       | `--ax-danger-fg`  | `oklch(0.757 0.146 31)`  | `oklch(0.505 0.19 27.5)` |
| `--ds-danger-soft`  | `--ax-danger-bg`  | `oklch(0.3 0.05 31)`     | `oklch(0.96 0.02 27)`    |
| `--ds-info`         | `--ax-info-fg`    | `oklch(0.809 0.096 252)` | `oklch(0.423 0.111 255)` |
| `--ds-info-soft`    | `--ax-info-bg`    | `oklch(0.28 0.04 252)`   | `oklch(0.96 0.02 255)`   |

Un estado no se dice solo con color: lleva palabra. El latón no es un
estado.

### Radio, diana, duración y medida

| Manual               | Sitio                | Contrato                                                              |
| -------------------- | -------------------- | --------------------------------------------------------------------- |
| `--ds-radius`        | `--ax-radius-md`     | `0.5rem` (8 px). Radio de botón, campo, ficha, aviso y diálogo.       |
| `--ds-radius-sm`     | `--ax-radius-sm`     | `0.375rem` (6 px). Enlace de banda, `kbd` y muestra de color.         |
| `--ds-radius-pill`   | `--ax-radius-full`   | Píldora. El sitio conserva `9999px`; no se cambia el número.          |
| `--ds-target-min`    | suelo de diana       | `1.5rem` (24 px). No sustituye a `--ax-tap-target` (44 px) en el CTA. |
| `--ds-duration-fast` | `--ax-duration-fast` | `150ms`                                                               |
| `--ds-duration-base` | `--ax-duration-base` | `250ms`                                                               |
| `--ds-duration-slow` | `--ax-duration-slow` | `400ms`                                                               |
| `--ds-measure`       | `--ax-measure`       | `68ch`                                                                |

`--ax-duration-slower` queda como alias de `--ax-duration-slow` (el mismo
`400ms`). `--ds-ease-out` ya coincide con `--ax-ease-out-expo`
(`cubic-bezier(0.16, 1, 0.3, 1)`); no se sustituye. Con
`prefers-reduced-motion: reduce`, las tres duraciones del manual pasan a
`0.01ms`. `--ax-ease-spring` no es la curva por defecto de un control: el
subrayado de `.site-nav__link` lo usa con `--ax-duration-base`, y se
conserva. `--ax-duration-instant` (`80ms`) no tiene call sites; el token no
se borra.

La medida escrita antes, `65ch`, queda sustituida por `68ch`. Todavía no
está aplicada en CSS.

## Marca: quién se queda en latón

Lista cerrada. Solo estos usos leen `--ax-accent`, `--ax-accent-bright` o
`--ax-accent-dim`. Acción y estado siguen a `--ax-primary` (tinta
invertida), no al latón.

| Uso                                    | Se queda en                         |
| -------------------------------------- | ----------------------------------- |
| `.nav-logo`                            | `--ax-accent`                       |
| `.sheet-logo`                          | `--ax-accent`                       |
| `.hero-name`, `.hero-eyebrow__dot`     | `--ax-accent`                       |
| `.prose h2`                            | `--ax-accent`                       |
| `.prose li::marker`                    | `--ax-accent-dim`                   |
| `.prose a`, `.legal-doc a`             | `--ax-accent`                       |
| `.prose blockquote`                    | `--ax-accent`                       |
| `.manifiesto`                          | `--ax-accent`                       |
| `.brand-link`                          | `--ax-accent`                       |
| `Button` variante `link`               | `--ax-accent`                       |
| `::selection`, `.hero-section::before` | `--ax-brand-primary`                |
| `html { accent-color }`                | `--ax-accent`                       |
| `mesh-bg.tsx`                          | `--ax-accent`, `--ax-accent-bright` |
| `.fab-btn[data-state="copied"]`        | `--ax-accent`                       |

El aviso de monetización no está en esta lista. Es un `ds-alert` opaco,
con `ds-badge` y un botón de contorno. Sin barrido ni desenfoque.

`.spot-card` tampoco. Principios y «Sigue leyendo» son `ds-card`: fondo
opaco, radio de 8 px y sombra de 1 px. Sin desenfoque, sin foco de luz y
sin elevación.

El botón `default` tampoco. El hover solo cambia el fondo a
`--ax-primary-hover`. No barre un brillo, no proyecta halo y no se aplasta.
La flecha no se mueve. El contorno no tiñe el borde.

No son marca. En el contrato siguen a `--ax-primary`. Si el selector ya
lee `--primary`, no se reescribe: ese alias es el que pasa a apuntar a
`--ax-primary`.

| Uso                                                                                    | Contrato    |
| -------------------------------------------------------------------------------------- | ----------- |
| `.skip-link:focus`                                                                     | `--primary` |
| `Button` `default`, `.sw-toast__btn--primary`                                          | `--primary` |
| `.site-nav__link::after`                                                               | `--primary` |
| `.toc-link--active`                                                                    | `--primary` |
| Hover de `.opinion-featured__title`, `.opinion-archive__title`, `.article-item__title` | `--primary` |
| `.back-to-top:hover`                                                                   | `--primary` |
| Borde de `.fab-btn`                                                                    | `--primary` |
| `.icn-sm.icn-primary`, icono de búsqueda, check de los toggles                         | `--primary` |
| `mark` de la búsqueda                                                                  | `--primary` |
| `Badge` `default`                                                                      | `--primary` |

El subrayado de `.back-link` es `--ax-text-tertiary`: ni latón ni tinta de
botón.

## Obsoleto

No se borra ningún token por estar en esta lista.

### Escala de espacio

La escala de 4 / 8 / 16 / 32 / 64 / 96 px (`xs` … `2xl` en la versión
anterior de este archivo) queda obsoleta. No está en `spacing.css` y no se
completa. La sustituye la del manual, todavía no aplicada en CSS:

| Manual          | Sitio           | Valor     |
| --------------- | --------------- | --------- |
| `--ds-space-1`  | `--ax-space-1`  | `0.25rem` |
| `--ds-space-2`  | `--ax-space-2`  | `0.5rem`  |
| `--ds-space-3`  | `--ax-space-3`  | `0.75rem` |
| `--ds-space-4`  | `--ax-space-4`  | `1rem`    |
| `--ds-space-5`  | `--ax-space-5`  | `1.5rem`  |
| `--ds-space-6`  | `--ax-space-6`  | `2rem`    |
| `--ds-space-8`  | `--ax-space-8`  | `3rem`    |
| `--ds-space-10` | `--ax-space-10` | `4.5rem`  |

### Nombres

- `--ax-radius-lg` (12 px) deja de usarse en fichas. El radio de ficha del
  contrato es `--ax-radius-md` (8 px). El token se conserva mientras haya
  referencias.
- `--ax-ring-focus` deja de ser el nombre canónico del foco. El contrato es
  el `outline` de 2 px descrito arriba, con `--ax-ring`. El token no se
  borra.
- `--ax-error-*` deja de ser el nombre canónico del peligro. El nombre del
  contrato es `--ax-danger-*`. `--ax-error-fg` puede seguir como alias de
  `--ax-danger-fg`. No se borra aquí.

## Al aplicar el contrato

- Usar el token `--ax-*`. No hardcodear un oklch de esta tabla en un
  componente.
- Texto activo ≥ 4,5:1. Borde de control (`--ax-border-default` y
  `--ax-border-strong`) ≥ 3:1 sobre `--ax-surface-0`. El filete
  (`--ax-separator`, `--ax-border-subtle`) no se exige a 3:1.
- No usar `--ax-accent` como botón principal ni como éxito, aviso, peligro
  o info. En pantalla, `app/styles/visualmanual.css` lo deja en tinta.
- No importar el Showcase de `webconfig`. Las hojas del manual son la copia
  vendida de v0.2.0, no un extracto reescrito.
