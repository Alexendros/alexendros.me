"use client";

import { useReportWebVitals } from "next/web-vitals";
import { track } from "@vercel/analytics";

/**
 * Core Web Vitals sin cookies ni endpoint propio.
 *
 * - Desarrollo: solo consola (útil al medir con scripts/perf-audit.mjs).
 * - Producción: evento de Vercel Web Analytics (`track`), que ya respeta el
 *   consentimiento y no usa cookies. Se deduplica por valor redondeado y se
 *   limita a 20 eventos por carga para no generar ruido.
 */
const CORE_METRICS = new Set(["TTFB", "FCP", "LCP", "CLS", "INP"]);
const MAX_EVENTS = 20;
const sent = new Set<string>();

export function WebVitals() {
  useReportWebVitals((metric) => {
    if (!CORE_METRICS.has(metric.name)) return;

    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.info(`[web-vitals] ${metric.name}`, Math.round(metric.value), metric.rating ?? "");
      return;
    }

    const precision = metric.name === "CLS" ? 3 : 0;
    const rounded = Number(metric.value.toFixed(precision));
    const key = `${metric.name}:${rounded}`;

    if (sent.size >= MAX_EVENTS || sent.has(key)) return;
    sent.add(key);

    track("Web Vitals", {
      metric: metric.name,
      value: rounded,
      rating: metric.rating ?? "unknown",
      id: metric.id,
    });
  });

  return null;
}
