# Runbooks Operativos — alexendros.me

> **Fuente única** para diagnóstico de CI/deploy, política de despliegue y
> procedimiento de release.

---

## 1. CI y Deploy

### Propósito

Diagnosticar jobs rojos del pipeline principal y el deploy a Vercel sin tocar
branch protection ni org settings.

### Jobs `quality` / `test` / `build` / `smoke` en rojo

1. Reproduzca en local los comandos del [job](guides.md#jobs-del-pipeline-principal).
2. `quality` + format: `pnpm run format` y vuelva a `format:check`.
3. `quality` + vercel: `pnpm run verify:vercel`.
4. `test`: Vitest con cobertura 80%. Si falla, revise `vitest.config.ts` y el script `pnpm run test`.
5. `build`: `pnpm run build` debe dejar `out/` con HTML.
6. `smoke`: `pnpm run build && pnpm run smoke`. Si una ruta canónica no es 200, revise el App Router y el export.

No haga force-push para "arreglar" CI. No toque org settings ni branch protection en un PR de plataforma.

### Jobs de producto (`e2e`, `lhci`, `a11y`, `perf`, `deploy`)

- `e2e` / `a11y`: Playwright; artefactos en `test-results/` si fallan.
- `lhci`: budgets en `lighthouserc.cjs`. Token opcional `LHCI_GITHUB_APP_TOKEN`.
- `perf`: `scripts/perf-audit.mjs` → `perf-reports/`.
- `deploy`: no-op en PRs (el check debe seguir existiendo). En `main`, `vercel deploy --prod` si hay `VERCEL_TOKEN`.

### Renovate

Configuración en `.github/renovate.json` (managers `npm` y `github-actions`).
No hay Dependabot de version-updates. PRs de major van con label `breaking-change` y sin automerge.

---

## 2. Política de Despliegue

- `main` protegida: PR + 1 review + status checks (build, e2e, lhci), enforce admins.
- **Auto-merge solo cuando el PR esté todo verde**; **merge commit** (nunca squash) al cerrar.
- Renovate es el único bot de dependencias; Dependabot solo para alertas (no añadir `dependabot.yml`).

---

## 3. Procedimiento de Release

Las releases siguen [SemVer 2.0.0](https://semver.org/lang/es/) y se publican a través de tags firmados.

### Antes de la release

- Todos los cambios relevantes están en `CHANGELOG.md` bajo `[Unreleased]`.
- El CI está verde en `main`.
- La documentación está actualizada (README, ARCHITECTURE, docs/).
- Se han verificado las dependencias con `pnpm audit` o herramienta equivalente.

### Pasos

> El versionado vive en `main` y viaja en PRs normales — nunca se commitea directamente. El workflow `release.yml` solo taggea sobre el HEAD de `main`.

1. En una rama, ejecute `pnpm run release:prepare` (equivale a `tsx scripts/prepare-release.ts --write`). El script calcula la próxima versión con `scripts/get-next-version.sh` (la misma fuente que CI), actualiza `package.json`, fusiona los bloques `## [Unreleased]` en `## [X.Y.Z] — FECHA` y regenera el bloque `RELEASE_SECTION` del README. Previsualice antes con `tsx scripts/prepare-release.ts --dry-run`. Forzar una versión exacta con `-- --version X.Y.Z` (debe ser mayor que el último tag).
2. Abra PR con la preparación, mergee a `main` tras CI verde.
3. El workflow `release.yml` (disparado por el CI en `main`) crea el tag firmado `vX.Y.Z` sobre ese HEAD, sube el artefacto de `out/` y publica la GitHub Release con la sección del CHANGELOG.
4. Verifique: `pnpm run release:check` (exit 2 si `package.json`, CHANGELOG o README derivan de la versión esperada) y tag accesible desde `main` (`git merge-base --is-ancestor vX.Y.Z HEAD`). El job `quality` de CI ejecuta este check: un PR con cambios releaseables sin preparación falla hasta incluirla.

### Versionado

- `MAJOR` para cambios incompatibles.
- `MINOR` para nuevas funcionalidades retrocompatibles.
- `PATCH` para correcciones retrocompatibles.

### Hotfix

Para correcciones críticas en una versión publicada:

1. Rama `hotfix/vX.Y.Z+1` desde el tag.
2. Aplique la corrección y bumpee `PATCH`.
3. Siga los pasos estándar.
4. Mergee de vuelta a `main` para no perder la corrección.

### Changelog

El `CHANGELOG.md` de raíz sigue el formato [Keep a Changelog 1.1.0](https://keepachangelog.com/es-ES/1.1.0/), y el proyecto se adhiere a [SemVer 2.0.0](https://semver.org/lang/es/). Cada release publica también su sección en GitHub Releases como mirror público.

---

## 4. Auditoría manual con lector de pantalla

### Propósito

Completar lo que axe-core y el árbol de accesibilidad no pueden medir: locución
real, verbosidad, orden de lectura y anuncios dinámicos. Se ejecuta sobre
producción (`https://alexendros.me`) después de cada release que toque UI.

### Rutas y recorrido

1. **Home**: Tab desde el inicio (skip link), logo, navegación, tema e idioma,
   aviso anti-monetización y hero. Compruebe que se anuncia el `h1` una vez y
   que los botones de icono dicen qué hacen.
2. **Artículo** `/opinion/soberania-digital`: índice («En este artículo»),
   progreso de lectura, botones «Copiar enlace de la sección», «Modo lectura» y
   «Compartir artículo». El cuerpo debe anunciarse en español.
3. **Buscador** (Ctrl/⌘K): al abrir, el foco entra en el campo y se anuncia como
   combobox; al escribir, la opción activa y el número de resultados; flechas
   abajo/arriba mueven la opción; Enter abre el artículo; Escape cierra.

### Qué comprobar en cada punto

- El nombre accesible coincide con el texto visible (WCAG 2.5.3).
- Los cambios de estado se anuncian una sola vez, sin repetir listas.
- Ningún control queda sin nombre ni fuera del orden de tabulación.
- El foco visible no se pierde tras cerrar diálogos o menús.

### Lectores

- **Orca** (Linux): `orca --replace`; interrumpir con `Orca+Espacio`.
- **NVDA** (Windows): `nvda`; modo navegación con `flechas`, modo foco con `Enter`.
- **VoiceOver** (macOS/iOS): `Cmd+F5` o gestos; rotor con `VO+U`.

Anote hallazgos como issues con ruta, lector y versión. Los automatismos
(`axe` en `pnpm run test:a11y`, `tests/search-dialog-a11y.spec.ts` y la pasada de
teclado/AX) son el mínimo; este runbook es la verificación humana.
