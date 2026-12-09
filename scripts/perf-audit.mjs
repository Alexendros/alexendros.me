#!/usr/bin/env node

/**
 * Full site audit via Playwright.
 * Measures: TTFB, FCP, LCP, CLS, INP (Event Timing), TBT (long tasks),
 * resource timing + byte budgets, a11y (axe-core), SEO, Best Practices.
 * Saves JSON report per route.
 *
 * Usage: node scripts/perf-audit.mjs
 * Strict mode (exit 1 on budget/a11y failures): PERF_STRICT=1 node scripts/perf-audit.mjs
 */

import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { resolveSafePath } from "./safe-path.mjs";

const PORT = 4335;
const OUT_DIR = new URL("../out", import.meta.url).pathname;
const BASE = `http://localhost:${PORT}`;
const REPORT_DIR = new URL("../perf-reports", import.meta.url).pathname;
const STRICT = process.env.PERF_STRICT === "1";

/**
 * Presupuesto de bytes por carga (KB de transferencia comprimida).
 * Línea base medida: ~13 doc / ~199 js / ~26 css / ~201-270 font / ~517-596 total y
 * 44-69 peticiones (incluye prefetch RSC de Next). Los límites dejan margen
 * para no convertir cada deploy en ruido, pero detectan regresiones grandes.
 */
const BUDGETS = {
  documentKb: 30,
  scriptKb: 250,
  stylesheetKb: 60,
  fontKb: 280,
  totalKb: 600,
  requests: 75,
};

/**
 * @param {string} candidate
 * @returns {string | null}
 */
function safeUnderOut(candidate) {
  return resolveSafePath(OUT_DIR, candidate);
}

const MIME = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

function start() {
  return new Promise((r) => {
    const s = createServer((q, res) => {
      const p = (q.url ?? "").split("?")[0];
      const rootRel = p === "/" || p === "" ? "index.html" : p;

      // La analítica de Vercel solo existe en su edge. En local se sirve un
      // stub para que el audit no confunda un 404/HTML con un error de runtime.
      if (p.startsWith("/_vercel/")) {
        if (p.endsWith(".js")) {
          res.writeHead(200, { "Content-Type": "application/javascript" });
          res.end("/* local Vercel Analytics stub */");
        } else {
          res.writeHead(204);
          res.end();
        }
        return;
      }

      // Relative candidates only — each pass through resolveSafePath.
      // Un asset con extensión no cae a index.html: eso enmascaraba 404 reales.
      const hasFileExtension = /\.[a-z0-9]+$/i.test(rootRel);
      const candidateRels = hasFileExtension
        ? [rootRel]
        : [rootRel, `${rootRel.replace(/\/$/, "")}.html`, join(rootRel, "index.html"), "404.html"];

      for (const rel of candidateRels) {
        const t = safeUnderOut(rel);
        if (!t) continue;
        if (existsSync(t) && statSync(t).isFile()) {
          const c = readFileSync(t);
          const ext = "." + t.split(".").pop().toLowerCase();
          const status = rel === "404.html" && rootRel !== "404.html" ? 404 : 200;
          const headers = { "Content-Type": MIME[ext] ?? "octet-stream" };

          // `serve`/Vercel comprimen texto; sin esto el audit mide bytes crudos.
          const compressible = [".html", ".css", ".js", ".json", ".svg", ".xml"].includes(ext);
          const acceptsGzip = /\bgzip\b/.test(q.headers["accept-encoding"] ?? "");
          const body = compressible && acceptsGzip && c.length > 1024 ? gzipSync(c) : c;
          if (body !== c) {
            headers["Content-Encoding"] = "gzip";
            headers["Vary"] = "Accept-Encoding";
          }

          res.writeHead(status, headers);
          res.end(body);
          return;
        }
      }
      res.writeHead(404);
      res.end("");
    }).listen(PORT, () => {
      console.log(`Server:${BASE}`);
      r(s);
    });
  });
}

const ROUTES = [
  { n: "home", p: "/" },
  { n: "opinion", p: "/opinion" },
  { n: "article:critica-tecnologica", p: "/opinion/critica-tecnologica" },
  { n: "article:manifiesto", p: "/opinion/manifiesto-eligete-a-ti" },
  { n: "article:soberania-digital", p: "/opinion/soberania-digital" },
  { n: "article:escape-feudo", p: "/opinion/escape-del-feudo-algoritmico" },
  { n: "article:protocolos", p: "/opinion/protocolos-vs-plataformas" },
  { n: "tags", p: "/tags" },
  { n: "tag:Alexendros", p: "/tags/alexendros" },
  { n: "legal:aviso-legal", p: "/legal/aviso-legal" },
  { n: "legal:privacidad", p: "/legal/privacidad" },
  { n: "legal:cookies", p: "/legal/cookies" },
  { n: "legal:licencia", p: "/legal/licencia" },
  { n: "404", p: "/nonexistent" },
];

/**
 * Observa métricas mientras Playwright envía interacciones reales (Tab,
 * Escape, PageDown). Evita `window`: el código también pasa por ESLint.
 * @param {import("@playwright/test").Page} page
 */
async function measureVitals(page) {
  const pending = page.evaluate(
    () =>
      new Promise((resolve) => {
        const state = {
          fcp: null,
          lcp: null,
          cls: 0,
          tbt: 0,
          longTasks: 0,
          inp: 0,
          interactions: 0,
          ttfb: null,
        };

        const consume = (list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === "paint" && entry.name === "first-contentful-paint") {
              state.fcp = entry.startTime;
            } else if (entry.entryType === "largest-contentful-paint") {
              state.lcp = entry.startTime;
            } else if (entry.entryType === "layout-shift" && !entry.hadRecentInput) {
              state.cls += entry.value;
            } else if (entry.entryType === "longtask") {
              state.longTasks += 1;
              if (entry.duration > 50) state.tbt += entry.duration - 50;
            } else if (entry.entryType === "event" && entry.interactionId) {
              state.interactions += 1;
              if (entry.duration > state.inp) state.inp = entry.duration;
            }
          }
        };

        const po = new PerformanceObserver(consume);
        const options = [
          { type: "paint", buffered: true },
          { type: "largest-contentful-paint", buffered: true },
          { type: "layout-shift", buffered: true },
          { type: "longtask", buffered: true },
          { type: "event", buffered: true, durationThreshold: 16 },
        ];
        for (const option of options) {
          try {
            po.observe(option);
          } catch {
            /* entryType no soportado */
          }
        }

        const finish = () => {
          try {
            po.disconnect();
          } catch {
            /* noop */
          }
          const nav = performance.getEntriesByType("navigation")[0];
          resolve({
            ...state,
            ttfb: nav ? nav.responseStart : null,
            loadEnd: nav ? nav.loadEventEnd : null,
          });
        };

        setTimeout(finish, 4000);
      }),
  );

  await page.waitForTimeout(600);
  for (const key of ["Tab", "Tab", "Escape", "PageDown", "PageDown"]) {
    await page.keyboard.press(key);
    await page.waitForTimeout(120);
  }
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(300);

  return pending;
}

/**
 * @param {import("@playwright/test").Page} page
 */
async function collectResources(page) {
  return page.evaluate(() => {
    const all = performance.getEntriesByType("resource");
    const bucket = {
      document: 0,
      script: 0,
      stylesheet: 0,
      font: 0,
      image: 0,
      fetch: 0,
      other: 0,
    };
    const size = (entry) => entry.transferSize || entry.encodedBodySize || 0;
    const kb = (bytes) => Math.round(bytes / 1024);

    for (const entry of all) {
      const bytes = size(entry);
      const name = entry.name.split("?")[0];
      if (/\.woff2?$/.test(name)) {
        bucket.font += bytes;
      } else if (entry.initiatorType === "script") {
        bucket.script += bytes;
      } else if (entry.initiatorType === "css" || entry.initiatorType === "link") {
        bucket.stylesheet += bytes;
      } else if (["img", "image", "imageset"].includes(entry.initiatorType)) {
        bucket.image += bytes;
      } else if (entry.initiatorType === "fetch" || entry.initiatorType === "xmlhttprequest") {
        bucket.fetch += bytes;
      } else {
        bucket.other += bytes;
      }
    }

    const nav = performance.getEntriesByType("navigation")[0];
    if (nav) bucket.document += size(nav);

    const total = Object.values(bucket).reduce((sum, value) => sum + value, 0);
    const largest = all
      .map((entry) => {
        let path = entry.name;
        try {
          path = new URL(entry.name).pathname;
        } catch {
          /* URL ya relativa */
        }
        return { path, type: entry.initiatorType, kb: kb(size(entry)) };
      })
      .sort((a, b) => b.kb - a.kb)
      .slice(0, 5);

    return {
      count: all.length + (nav ? 1 : 0),
      totalKb: kb(total),
      jsKb: kb(bucket.script),
      cssKb: kb(bucket.stylesheet),
      documentKb: kb(bucket.document),
      scriptKb: kb(bucket.script),
      stylesheetKb: kb(bucket.stylesheet),
      fontKb: kb(bucket.font),
      imageKb: kb(bucket.image),
      fetchKb: kb(bucket.fetch),
      otherKb: kb(bucket.other),
      largest,
    };
  });
}

/**
 * @param {Record<string, number | undefined>} resources
 */
function evaluateBudgets(resources) {
  const failures = [];
  const check = (label, actual, limit) => {
    if (typeof actual === "number" && actual > limit) {
      failures.push({ label, actual, limit });
    }
  };

  check("document", resources.documentKb, BUDGETS.documentKb);
  check("script", resources.scriptKb, BUDGETS.scriptKb);
  check("stylesheet", resources.stylesheetKb, BUDGETS.stylesheetKb);
  check("font", resources.fontKb, BUDGETS.fontKb);
  check("total", resources.totalKb, BUDGETS.totalKb);
  check("requests", resources.count, BUDGETS.requests);

  return { ok: failures.length === 0, failures };
}

async function main() {
  if (!existsSync(OUT_DIR)) {
    console.error("Build out/ not found. Run 'pnpm run build'");
    process.exit(1);
  }
  mkdirSync(REPORT_DIR, { recursive: true });
  const server = await start();

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  const allResults = [];

  for (const route of ROUTES) {
    process.stdout.write(`  ${route.n.padEnd(30)}`);
    const page = await context.newPage();
    const report = {
      route: route.n,
      url: route.p,
      ttfb: null,
      fcp: null,
      lcp: null,
      cls: 0,
      tbt: 0,
      inp: 0,
      interactions: 0,
      longTasks: 0,
      resources: {},
      budgets: { ok: true, failures: [] },
      a11yViolations: null,
      a11yPasses: 0,
      consoleErrors: [],
      seo: {},
    };

    // Capture console errors (Best Practices). La ruta 404 devuelve 404 a
    // propósito y Chromium lo registra como error de red: no es un defecto.
    const isExpected404 = route.p === "/nonexistent";
    page.on("console", (msg) => {
      if (msg.type() === "error" && !isExpected404) report.consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      report.consoleErrors.push(err.message);
    });

    try {
      await page.goto(`${BASE}${route.p}`, { waitUntil: "networkidle", timeout: 20000 });
      await page.waitForTimeout(500);

      const vitals = await measureVitals(page);
      report.ttfb = vitals.ttfb;
      report.fcp = vitals.fcp;
      report.lcp = vitals.lcp;
      report.cls = vitals.cls;
      report.tbt = vitals.tbt;
      report.inp = vitals.inp;
      report.interactions = vitals.interactions;
      report.longTasks = vitals.longTasks;

      const resources = await collectResources(page);
      report.resources = resources;
      report.budgets = evaluateBudgets(resources);

      // Axe-core a11y
      try {
        const a = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        report.a11yViolations = a.violations.length;
        report.a11yPasses = a.passes.length;
      } catch {
        report.a11yViolations = -1;
      }

      // SEO
      report.seo = await page.evaluate(() => ({
        title: document.title || null,
        desc: document.querySelector("meta[name=description]")?.getAttribute("content") || null,
        h1: document.querySelectorAll("h1").length,
        lang: document.documentElement.lang,
        canonical: document.querySelector("link[rel=canonical]")?.getAttribute("href"),
        viewport: document.querySelector("meta[name=viewport]")?.getAttribute("content"),
        ogTitle: document.querySelector("meta[property='og:title']")?.getAttribute("content"),
        ogDesc: document.querySelector("meta[property='og:description']")?.getAttribute("content"),
        imgNoAlt: [...document.querySelectorAll("img:not([alt])")].length,
        hasH1: document.querySelector("h1") !== null,
      }));
    } catch (e) {
      report.error = e.message;
    }

    allResults.push(report);
    await page.close();

    // Print line
    const fcp = report.fcp !== null ? `${Math.round(report.fcp)}ms`.padEnd(8) : "N/A".padEnd(8);
    const lcp = report.lcp !== null ? `${Math.round(report.lcp)}ms`.padEnd(8) : "N/A".padEnd(8);
    const cls = report.cls !== null ? report.cls.toFixed(3).padEnd(8) : "N/A".padEnd(8);
    const inp = `${Math.round(report.inp)}ms`.padEnd(8);
    const tbt = `${Math.round(report.tbt)}ms`.padEnd(8);
    const a11y = report.a11yViolations !== null ? `${report.a11yViolations}v` : "ERR";
    const budget = report.budgets.ok ? "bytes:ok" : `bytes:${report.budgets.failures.length}!`;
    const err = report.error ? ` ⚠️${report.error.slice(0, 50)}` : "";
    console.log(
      `FCP:${fcp} LCP:${lcp} CLS:${cls} INP:${inp} TBT:${tbt} A11y:${a11y} Res:${report.resources.count || 0} ${budget}${err}`,
    );
  }

  await browser.close();
  server.close();

  // Save report
  const reportPath = join(REPORT_DIR, "audit-summary.json");
  writeFileSync(reportPath, JSON.stringify(allResults, null, 2));
  writeFileSync(join(REPORT_DIR, "audit-summary.txt"), formatSummary(allResults));

  // Print summary
  console.log(formatSummary(allResults));
  console.log(`\nReport saved: ${reportPath}`);

  if (STRICT) {
    const failures = allResults.filter(
      (r) => r.error || !r.budgets.ok || (r.a11yViolations ?? 0) > 0,
    );
    if (failures.length) {
      console.error(`\nPERF_STRICT: ${failures.length} ruta(s) fuera de presupuesto o con a11y.`);
      process.exitCode = 1;
    }
  }
}

function formatSummary(results) {
  const lines = [];
  lines.push("=".repeat(96));
  lines.push("SITE AUDIT SUMMARY — Web Vitals + INP/TBT + bytes + a11y + SEO + Best Practices");
  lines.push("=".repeat(96));
  lines.push(`${"Route".padEnd(28)} FCP      LCP      CLS      INP      TBT      A11y  Resources`);

  const valid = results.filter((r) => !r.error);
  const accFcp = [],
    accLcp = [],
    accCls = [],
    accInp = [],
    accTbt = [];
  let a11yTotal = 0;

  for (const r of results) {
    const name = r.route.padEnd(28);
    const fcp = r.fcp !== null ? `${Math.round(r.fcp)}ms`.padEnd(8) : "N/A".padEnd(8);
    const lcp = r.lcp !== null ? `${Math.round(r.lcp)}ms`.padEnd(8) : "N/A".padEnd(8);
    const cls = r.cls !== null ? r.cls.toFixed(3).padEnd(8) : "N/A".padEnd(8);
    const inp = r.inp !== null ? `${Math.round(r.inp)}ms`.padEnd(8) : "N/A".padEnd(8);
    const tbt = r.tbt !== null ? `${Math.round(r.tbt)}ms`.padEnd(8) : "N/A".padEnd(8);
    const a11y = r.a11yViolations !== null ? `${r.a11yViolations} viol`.padEnd(8) : "ERR".padEnd(8);
    const res = r.resources.count
      ? `${r.resources.count} req / ${r.resources.totalKb} kb`.padEnd(16)
      : "N/A".padEnd(16);
    const err = r.error ? ` ERROR: ${r.error}` : "";
    const seoWarn = r.seo?.imgNoAlt > 0 ? ` [${r.seo.imgNoAlt} img w/o alt]` : "";
    const budgetWarn =
      r.budgets && !r.budgets.ok
        ? ` [bytes: ${r.budgets.failures.map((f) => `${f.label} ${f.actual}>${f.limit}`).join(", ")}]`
        : "";
    lines.push(
      `${name} ${fcp} ${lcp} ${cls} ${inp} ${tbt} ${a11y}${res}${err}${seoWarn}${budgetWarn}`,
    );
    if (!r.error) {
      if (r.fcp !== null) accFcp.push(r.fcp);
      if (r.lcp !== null) accLcp.push(r.lcp);
      if (r.cls !== null) accCls.push(r.cls);
      if (r.inp !== null) accInp.push(r.inp);
      if (r.tbt !== null) accTbt.push(r.tbt);
      a11yTotal += r.a11yViolations ?? 0;
    }
  }

  lines.push("-".repeat(96));
  if (accFcp.length) {
    const avg = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
    lines.push(
      `AVERAGE (${valid.length} routes, no errors): FCP ${avg(accFcp)}ms | LCP ${avg(accLcp)}ms | CLS ${avg(accCls).toFixed(3)} | INP ${avg(accInp)}ms | TBT ${avg(accTbt)}ms | A11y ${Math.round(a11yTotal / valid.length)}v/r`,
    );
  }

  const p75 = (a) => {
    const s = [...a].sort((x, y) => x - y);
    return s[Math.floor(s.length * 0.75)];
  };
  if (accLcp.length) {
    lines.push(
      `p75 LCP: ${Math.round(p75(accLcp))}ms | max LCP: ${Math.round(Math.max(...accLcp))}ms | p75 INP: ${Math.round(p75(accInp))}ms | p75 TBT: ${Math.round(p75(accTbt))}ms`,
    );
  }

  const consoleErrors = results.reduce((s, r) => s + r.consoleErrors.length, 0);
  const imagesNoAlt = results.reduce((s, r) => s + (r.seo?.imgNoAlt ?? 0), 0);
  const routesWithTitle = results.filter((r) => r.seo?.title).length;
  const budgetFailures = results.filter((r) => r.budgets && !r.budgets.ok);

  lines.push(`\nBest Practices: ${consoleErrors} console errors across all routes`);
  lines.push(
    `SEO: ${routesWithTitle}/${results.length} routes have <title> | ${imagesNoAlt} <img> without alt`,
  );
  lines.push(`All routes have <h1>: ${results.every((r) => r.seo?.hasH1)}`);
  lines.push(`All routes have lang: ${results.every((r) => r.seo?.lang)}`);
  lines.push(
    `Byte budgets (${BUDGETS.documentKb} doc / ${BUDGETS.scriptKb} js / ${BUDGETS.stylesheetKb} css / ${BUDGETS.fontKb} font / ${BUDGETS.totalKb} total KB): ${budgetFailures.length ? `${budgetFailures.length} route(s) over` : "all within budget"}`,
  );

  const allClean = results.every(
    (r) =>
      !r.error &&
      (r.a11yViolations ?? 0) === 0 &&
      r.seo?.title &&
      r.seo?.imgNoAlt === 0 &&
      (r.budgets?.ok ?? true),
  );
  lines.push(`\nOverall: ${allClean ? "✅ PASS" : "⚠️  Needs attention"}`);

  return lines.join("\n");
}

main().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
