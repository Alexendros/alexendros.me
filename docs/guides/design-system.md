# Guía: design system

### Propósito de este documento

- **Objetivos:** Apuntar al perfil del sitio (tokens `--ax-*`, dark-first,
  oklch) sin duplicar `DESIGN.md` ni el manual visual.
- **Estructura:** Fuente canónica → qué no copiar → dónde cambiar tokens.
- **Contenido a integrar según contexto:** No copies tokens ni catálogos de
  otro paquete público. El DS de webconfig/Showcase no aplica aquí. No
  importes el CSS del manual.

## Fuente canónica

La gramática visual está en el
[manual](https://visualmanual.alexendros.dev) v0.2.0. El sitio enlaza la
copia vendida en `public/visualmanual/v0.2.0/tokens.css` y
`components.css`. El hash está en `sri.json` de esa misma versión.

- [DESIGN.md](../../DESIGN.md) — perfil del sitio: desempate, mapa
  `--ds-*` → `--ax-*` y usos del latón
- [STYLEGUIDE.md](../../STYLEGUIDE.md) — convenciones de código; no duplica
  tokens
- [components.md](./components.md) — uso de `components/ui/`

Prefijo `--ax-*`. Color en OKLCH. Dark-first. La cadena de alias hacia
shadcn vive en `app/styles/tokens/index.css`. Si el manual y un hecho de
producto discrepan, manda el orden escrito en `DESIGN.md`.

## Qué no hacer

- No importar `tokens/*.tokens.json` ni el Showcase de `webconfig`.
- No reescribir `tokens.css` ni `components.css`: si cambia la versión,
  sustituye la carpeta `public/visualmanual/v0.2.0/` por la publicada.
- No añadir `data-accent`. El acento opcional del manual queda apagado.
- No introducir hex legacy si el token ya existe en oklch.
- No cambiar la paleta en un PR de plataforma.

## Dónde cambiar

Tokens en `app/styles/tokens/`. Si el cambio es de contrato (nuevo alias,
retirada de token), documenta en `DESIGN.md` y, si es transversal, un ADR.
