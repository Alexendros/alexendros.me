# Spike Astro

Página reproducida: `/legal/licencia`. El texto sale de
`app/legal/licencia/page.tsx`. Este directorio construye un HTML estático
aparte (`dist/index.html`) y no sustituye ni reenruta la página de Next.

Sigue en Next: opinión, etiquetas, portada y fondo, y el resto del sitio,
incluida la página legal original.

No fusionar. El sitio es una sola app Next con diseño compartido. Sacar una
página a otro build no quita la dependencia de servidor del resto ni mejora
el Lighthouse del sitio publicado. Este spike no entra en producción.
