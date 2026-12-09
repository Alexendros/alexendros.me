/**
 * Lighthouse CI — export estático local (out/ servido con `serve`).
 *
 * Objetivos (Fase 4) y realidad del entorno local:
 *  - Performance: 0.95 es el objetivo; el export local mide 0.92-0.93 porque
 *    no hay CDN/Brotli de Vercel. Se fija 0.90 como suelo anti-regresión.
 *  - Accessibility 0.95 y Best Practices 0.95 (local mide 0.96).
 *  - SEO 0.90: `public/robots.txt` declara RSS/Atom y Lighthouse 12 lo marca
 *    como directivas desconocidas (92). Fuera del alcance de esta fase.
 *  - LCP 2.5 s es el objetivo de producción; en local (sin CDN) mide 3.1-3.3 s,
 *    así que aquí se fija 3.5 s como error y 2.5 s queda documentado arriba.
 *  - CLS 0.1 error, TBT 200 ms warn e INP 200 ms warn.
 *
 * INP: Lighthouse 12 expone `interaction-to-next-paint`, pero en una carga de
 * página sin interacciones suele ser "notApplicable". La medición real de INP
 * vive en scripts/perf-audit.mjs (Event Timing + interacciones de teclado).
 *
 * Presupuestos de bytes: línea base local ~13 doc / ~199 js / ~26 css /
 * ~201-270 font / ~517-596 total KB y 44-69 peticiones (prefetch RSC de Next).
 *
 * @type {import('@lhci/cli').LighthouseRcConfig}
 */
module.exports = {
  ci: {
    collect: {
      staticDistDir: "out",
      startServerCommand: "npx serve out -p 4000",
      url: [
        "http://localhost:4000",
        "http://localhost:4000/legal/aviso-legal.html",
        "http://localhost:4000/legal/cookies.html",
        "http://localhost:4000/legal/privacidad.html",
      ],
      numberOfRuns: 3,
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: ".*",
          assertions: {
            "categories:performance": ["error", { minScore: 0.9 }],
            "categories:accessibility": ["error", { minScore: 0.95 }],
            "categories:best-practices": ["error", { minScore: 0.95 }],
            "categories:seo": ["error", { minScore: 0.9 }],
            "first-contentful-paint": ["warn", { maxNumericValue: 2000 }],
            "largest-contentful-paint": ["error", { maxNumericValue: 3500 }],
            "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
            "total-blocking-time": ["warn", { maxNumericValue: 200 }],
            "interaction-to-next-paint": ["warn", { maxNumericValue: 200 }],
            "resource-summary:document:size": ["warn", { maxNumericValue: 30000 }],
            "resource-summary:script:size": ["warn", { maxNumericValue: 250000 }],
            "resource-summary:stylesheet:size": ["warn", { maxNumericValue: 60000 }],
            "resource-summary:font:size": ["warn", { maxNumericValue: 280000 }],
            "resource-summary:total:size": ["warn", { maxNumericValue: 600000 }],
            "resource-summary:total:count": ["warn", { maxNumericValue: 75 }],
          },
        },
      ],
    },
    upload: {
      target: "temporary-public-storage",
    },
  },
};
