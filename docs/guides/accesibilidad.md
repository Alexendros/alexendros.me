# Accesibilidad

### Propósito de este documento

- **Objetivos:** Declarar el compromiso de accesibilidad del sitio, el estado
  real de las comprobaciones y sus límites, sin afirmar pruebas que no se hayan
  hecho.
- **Estructura:** Compromiso → estado → medidas → límites → contacto.
- **Contenido a integrar según contexto:** Este sitio es personal y no está
  sujeto al Real Decreto 1112/2018 ni a la Directiva (UE) 2016/2102. La
  accesibilidad es un objetivo voluntario, no una obligación legal.

## Compromiso

`alexendros.me` se diseña y mantiene con el objetivo de cumplir las **Pautas de
Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA**, del W3C.

## Estado declarado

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

## Medidas implementadas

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

## Límites conocidos

- No se ha realizado una auditoría manual completa ni pruebas con personas
  usuarias de lectores de pantalla (NVDA, JAWS, VoiceOver o TalkBack).
- Las pruebas automatizadas se ejecutan en Chromium mediante Playwright; no
  cubren todos los navegadores ni tecnologías de asistencia.
- Los criterios 2.4.11 (foco no oculto), 2.5.7 (movimientos de arrastre),
  3.2.6 (ayuda coherente), 3.3.7 (entrada redundante) y 3.3.8 (autenticación
  accesible) no se han verificado formalmente. Algunos no aplican por el tipo
  de sitio, pero no se declaran conformes.
- Los enlaces externos se rigen por la accesibilidad de sus propios sitios.

## Comunicar una barrera

Si encuentras una barrera de accesibilidad, escribe a
[contacto@alexendros.me](mailto:contacto@alexendros.me) indicando la página, el
problema y la tecnología de asistencia que usas. Se revisará y se responderá en
el plazo habitual de un mes.

## Marco legal

- **Real Decreto 1112/2018** y **Directiva (UE) 2016/2102**: no aplicables; son
  obligaciones para sitios del sector público.
- **Directiva (UE) 2019/882 (European Accessibility Act)**: no aplicable; el
  sitio no ofrece productos ni servicios comerciales a consumidores.
- **WCAG 2.2 AA**: objetivo voluntario de este proyecto.

## Revisión

- Última revisión: 2026-12.
- Próxima revisión: 2027-06 o cuando cambie la plantilla, la navegación o el
  sistema de diseño.
