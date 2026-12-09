/**
 * LHCI config for the scheduled "Lighthouse Scores" workflow.
 * Hits production (no staticDistDir) with stricter targets than the local
 * static export, because Vercel adds CDN, Brotli and HTTP/2.
 *
 * Medición real (Lighthouse 12.1, 2026-12): performance 98, accessibility 96,
 * best-practices 100, SEO 92, LCP 2.3 s, CLS 0, TBT 40 ms.
 *
 * Objetivos:
 *  - Performance 0.95 · Best Practices 0.95 · LCP 2.5 s error · CLS 0.1 error.
 *  - Accessibility 0.95: el 1.0 está bloqueado por un contraste insuficiente
 *    del tema claro en la home (app/styles, fuera de esta fase). Medido 96.
 *  - SEO 0.90: suelo anti-regresión; `app/robots.ts` ya solo emite directivas
 *    estándar. Revisable al alza tras la próxima medición en producción.
 *  - TBT 200 ms warn e INP 200 ms warn (Lighthouse 12 lo marca notApplicable
 *    en cargas sin interacción; la medición real está en scripts/perf-audit.mjs).
 *
 * Chrome flags tuned for GitHub-hosted runners (NO_FCP mitigation).
 *
 * @type {import('@lhci/cli').LighthouseRcConfig}
 */
module.exports = {
  ci: {
    collect: {
      url: ["https://alexendros.me/"],
      numberOfRuns: 1,
      settings: {
        chromeFlags: "--headless=new --no-sandbox --disable-dev-shm-usage --disable-gpu",
      },
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: ".*",
          assertions: {
            "categories:performance": ["error", { minScore: 0.95 }],
            "categories:accessibility": ["error", { minScore: 0.95 }],
            "categories:best-practices": ["error", { minScore: 0.95 }],
            "categories:seo": ["error", { minScore: 0.9 }],
            "first-contentful-paint": ["warn", { maxNumericValue: 2000 }],
            "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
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
