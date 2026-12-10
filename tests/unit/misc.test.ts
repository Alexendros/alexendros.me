import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { buildMailto } from "@/lib/contact";
import { PRINCIPLE_LINKS } from "@/lib/principles";
import { extractToc } from "@/lib/content/toc";
import {
  CACHE_VERSION,
  DATA_PATTERNS,
  NEVER_CACHE,
  OFFLINE_URLS,
  PAGES_CACHE,
  selectStrategy,
  STATIC_CACHE,
  STATIC_PATTERNS,
} from "@/lib/sw-strategy";
import { siteConfig } from "@/lib/site";

describe("buildMailto", () => {
  it("usa el correo de contacto del sitio", () => {
    expect(buildMailto()).toBe(`mailto:${siteConfig.contact.email}`);
  });

  it("codifica el asunto cuando se proporciona", () => {
    expect(buildMailto("Hola mundo")).toBe(
      `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent("Hola mundo")}`,
    );
  });
});

describe("PRINCIPLE_LINKS", () => {
  it("mantiene tres principios con clave i18n y slug", () => {
    expect(PRINCIPLE_LINKS.map((link) => link.key)).toEqual([
      "atencion",
      "soberania",
      "protocolos",
    ]);
    expect(PRINCIPLE_LINKS.every((link) => link.slug.length > 0)).toBe(true);
  });

  it("cada slug es único", () => {
    const slugs = PRINCIPLE_LINKS.map((link) => link.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("extractToc", () => {
  const markdown = [
    "# Título principal",
    "Introducción.",
    "## Qué es un protocolo",
    "Texto.",
    "### ¿Cómo funciona?",
    "Más texto.",
    "#### Nivel profundo",
  ].join("\n\n");

  it("extrae solo los niveles solicitados por defecto (h2-h3)", () => {
    expect(extractToc(markdown)).toEqual([
      { id: "qué-es-un-protocolo", text: "Qué es un protocolo", level: 2 },
      { id: "cómo-funciona", text: "¿Cómo funciona?", level: 3 },
    ]);
  });

  it("desambigua encabezados repetidos como github-slugger", () => {
    expect(extractToc("## Uno\n## Uno\n### Uno").map((item) => item.id)).toEqual([
      "uno",
      "uno-1",
      "uno-2",
    ]);
  });

  it("ignora encabezados dentro de bloques de código", () => {
    const source = ["## Real", "```md", "## Falso", "```", "## Otro real"].join("\n");
    expect(extractToc(source).map((item) => item.id)).toEqual(["real", "otro-real"]);
  });

  it("permite ampliar el rango de niveles", () => {
    const items = extractToc(markdown, 1, 4);
    expect(items.map((item) => item.level)).toEqual([1, 2, 3, 4]);
  });

  it("acota niveles fuera de rango a 1..6", () => {
    expect(extractToc("## Dos\n### Tres", 0, 99).map((item) => item.level)).toEqual([2, 3]);
    expect(extractToc("# Uno", -5, 0).map((item) => item.level)).toEqual([1]);
  });

  it("colapsa separadores y conserva el texto normalizado", () => {
    expect(extractToc("## El problema: no posees casi nada")).toEqual([
      { id: "el-problema-no-posees-casi-nada", text: "El problema: no posees casi nada", level: 2 },
    ]);
  });

  it("conserva acentos y elimina el marcado inline", () => {
    expect(extractToc("## **Qué** es `OpenPGP` y [más](https://example.com)")).toEqual([
      {
        id: "qué-es-openpgp-y-más",
        text: "**Qué** es `OpenPGP` y [más](https://example.com)",
        level: 2,
      },
    ]);
  });

  it("devuelve [] cuando no hay encabezados", () => {
    expect(extractToc("Solo párrafos, sin títulos.")).toEqual([]);
  });
});

describe("sw-strategy", () => {
  it("expone una versión coherente en los nombres de caché", () => {
    expect(STATIC_CACHE).toBe(`ax-static-${CACHE_VERSION}`);
    expect(PAGES_CACHE).toBe(`ax-pages-${CACHE_VERSION}`);
    expect(CACHE_VERSION).toBe("v5");
  });

  it("precachea la página offline en sus variantes limpia y .html", () => {
    expect(OFFLINE_URLS).toEqual(["/offline", "/offline.html"]);
    const sw = readFileSync("public/sw.js", "utf8");
    for (const url of OFFLINE_URLS) expect(sw).toContain(`"${url}"`);
  });

  it("nunca cachea el service worker ni los bundles de workbox", () => {
    expect(NEVER_CACHE.some((pattern) => pattern.test("/sw.js"))).toBe(true);
    expect(selectStrategy("/sw.js", "navigate")).toBe("never-cache");
    expect(selectStrategy("/workbox-abc123.js", "no-cors")).toBe("never-cache");
  });

  it("aplica cache-first a assets estáticos", () => {
    for (const path of [
      "/_next/static/chunks/main.js",
      "/visualmanual/v0.2.0/tokens.css",
      "/offline.css",
    ]) {
      expect(selectStrategy(path, "no-cors")).toBe("static-cache-first");
      expect(selectStrategy(path, "navigate")).toBe("static-cache-first");
    }
    expect(STATIC_PATTERNS).toHaveLength(3);
  });

  it("usa network-first para datos y stale-while-revalidate al navegar", () => {
    for (const path of ["/search-index.json", "/feed.xml", "/feed-opinion.atom", "/feed.json"]) {
      expect(selectStrategy(path, "same-origin")).toBe("data-network-first");
    }
    expect(DATA_PATTERNS).toHaveLength(2);
    expect(selectStrategy("/opinion/soberania-digital", "navigate")).toBe("navigation-swr");
    expect(selectStrategy("/manifest.json", "no-cors")).toBe("passthrough");
  });
});

describe("hero: la animación no retrasa el LCP", () => {
  const css = readFileSync("app/styles/components.css", "utf8");
  const layout = readFileSync("app/layout.tsx", "utf8");

  it("anima solo transform (una opacidad inicial 0 pospone el LCP del h1)", () => {
    expect(css).toContain("animation: hero-rise");
    const keyframes = /@keyframes hero-rise\s*\{([\s\S]*?)\n {2}\}/.exec(css)?.[1] ?? "";
    expect(keyframes).toContain("translateY");
    expect(keyframes).not.toMatch(/opacity\s*:/);
  });

  it("el CSS crítico inline usa la misma animación sin opacity", () => {
    const inline = /@keyframes hero-rise\{([\s\S]*?)\}\s*@media/.exec(layout)?.[1] ?? "";
    expect(inline).toContain("transform");
    expect(inline).not.toMatch(/opacity\s*:/);
    expect(layout).not.toContain("hero-fade-in");
  });
});

describe("siteConfig", () => {
  it("publica el dominio canónico y el contacto", () => {
    expect(siteConfig.url).toBe("https://alexendros.me");
    expect(siteConfig.contact.email).toBe("contacto@alexendros.me");
    expect(siteConfig.legalNav).toHaveLength(4);
  });
});
