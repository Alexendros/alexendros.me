# Guía: componentes `components/ui/`

### Propósito

Referencia localizable de uso de los componentes del design system (modelo
shadcn con ownership local). Complementa `DESIGN.md` (tokens y principios) y
`STYLEGUIDE.md` (convenciones).

## Reglas de uso

1. Todo componente nuevo o modificado consume exclusivamente tokens `--ax-*`
   o la capa semántica shadcn ya mapeada (`bg-card`, `text-foreground`, …).
   Prohibido hardcodear colores, spacing o radii.
2. Patrón: `cva` + `cn` + props tipadas + export nombrado. Sin runtime
   component libraries.
3. Estados mínimos: `focus-visible`, `disabled`, teclado básico.
4. Cobertura de comportamiento vía Playwright e2e en `tests/` cuando el
   cambio toque UI o rutas.
5. Las fichas, el campo de búsqueda y el chip del aviso usan clases `ds-*`
   del VisualManual (y, donde hace falta, clases de producto como
   `spot-card`). No hay wrappers React `Card`, `Input`, `Badge` ni
   `Separator`.

## Componentes disponibles

### `Button` (`components/ui/button.tsx`)

Variantes: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`.
Tamaños: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`,
`touch`, `icon-touch`.

```tsx
import { Button } from "@/components/ui/button";

<Button>Acción principal</Button>
<Button variant="outline" asChild>
  <a href="#seccion">Ir a sección</a>
</Button>
```

- `asChild` permite renderizar como enlace u otro elemento manteniendo estilos
  y estados.
- Adoptado en CTAs principales (ver `docs/audits/design-system-incremental-t1-cta-inventory.md`).

### `Sheet` (`components/ui/sheet.tsx`)

`Sheet`, `SheetContent`, `SheetTrigger`. Menú móvil y paneles con
`data-slot` para el CSS del producto y el scrim del manual.

## Superficies y controles vía `ds-*`

- Fichas del home y «sigue leyendo»: `spot-card ds-card` (enlace).
- Búsqueda: `<input class="ds-input">` en `search-dialog`.
- Chip del aviso de monetización: clase `ds-badge` en el markup del banner.

## Candidatos aprobados (no implementados aún)

- `Dialog` (búsqueda global).
- `Toast` (aviso PWA), condicional a un segundo consumidor.

## Regla de oro

- Solo tokens `--ax-*` o capa semántica shadcn (`bg-card`, `text-foreground`, …).
  Prohibido hardcodear colores, spacing o radii.
- Estados mínimos exigidos en todo componente tocado: `focus-visible`,
  `disabled`.

Ver inventario histórico en
`docs/audits/design-system-incremental-t1-cta-inventory.md`.
