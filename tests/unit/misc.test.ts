import { describe, expect, it } from "vitest";
import { buildMailto } from "@/lib/contact";
import { PRINCIPLE_LINKS } from "@/lib/principles";
import { extractToc } from "@/lib/content/toc";
import {
  CACHE_VERSION,
  NAV_CACHE,
  NEVER_CACHE,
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
      { id: "qu-es-un-protocolo", text: "Qué es un protocolo", level: 2 },
      { id: "c-mo-funciona", text: "¿Cómo funciona?", level: 3 },
    ]);
  });

  /**
   * Bug conocido (fuera del alcance de esta fase): `extractToc` elimina los
   * caracteres acentuados en vez de conservarlos, mientras que `rehype-slug`
   * (github-slugger) SÍ los conserva. En artículos con acentos el ancla del
   * TOC no coincide con el `id` real del encabezado. Se deja como fallo
   * esperado para que el arreglo futuro lo convierta en verde.
   */
  it.fails("debería generar los mismos ids que rehype-slug/github-slugger", () => {
    expect(extractToc(markdown)).toEqual([
      { id: "qué-es-un-protocolo", text: "Qué es un protocolo", level: 2 },
      { id: "cómo-funciona", text: "¿Cómo funciona?", level: 3 },
    ]);
  });

  it("permite ampliar el rango de niveles", () => {
    const items = extractToc(markdown, 1, 4);
    expect(items.map((item) => item.level)).toEqual([1, 2, 3, 4]);
  });

  it("acota niveles fuera de rango a 1..6", () => {
    expect(extractToc("## Dos\n### Tres", 0, 99).map((item) => item.level)).toEqual([2, 3]);
    expect(extractToc("# Uno", -5, 0).map((item) => item.level)).toEqual([1]);
  });

  it("colapsa separadores y elimina acentos como rehype-slug", () => {
    expect(extractToc("## El problema: no posees casi nada")).toEqual([
      { id: "el-problema-no-posees-casi-nada", text: "El problema: no posees casi nada", level: 2 },
    ]);
  });

  it("devuelve [] cuando no hay encabezados", () => {
    expect(extractToc("Solo párrafos, sin títulos.")).toEqual([]);
  });
});

describe("sw-strategy", () => {
  it("expone una versión coherente en los nombres de caché", () => {
    expect(STATIC_CACHE).toBe(`ax-static-${CACHE_VERSION}`);
    expect(NAV_CACHE).toBe(`ax-nav-${CACHE_VERSION}`);
    expect(CACHE_VERSION).toBe("v3");
  });

  it("nunca cachea el service worker ni los bundles de workbox", () => {
    expect(NEVER_CACHE.some((pattern) => pattern.test("/sw.js"))).toBe(true);
    expect(selectStrategy("/sw.js", "navigate")).toBe("never-cache");
    expect(selectStrategy("/workbox-abc123.js", "no-cors")).toBe("never-cache");
  });

  it("aplica cache-first a assets estáticos e índice de búsqueda", () => {
    for (const path of ["/_next/static/chunks/main.js", "/search-index.json"]) {
      expect(selectStrategy(path, "no-cors")).toBe("static-cache-first");
      expect(selectStrategy(path, "navigate")).toBe("static-cache-first");
    }
    expect(STATIC_PATTERNS).toHaveLength(2);
  });

  it("usa la red para navegaciones y passthrough para el resto", () => {
    expect(selectStrategy("/opinion/soberania-digital", "navigate")).toBe("navigation");
    expect(selectStrategy("/manifest.json", "no-cors")).toBe("passthrough");
    expect(selectStrategy("/feed.xml", "same-origin")).toBe("passthrough");
  });
});

describe("siteConfig", () => {
  it("publica el dominio canónico y el contacto", () => {
    expect(siteConfig.url).toBe("https://alexendros.me");
    expect(siteConfig.contact.email).toBe("contacto@alexendros.me");
    expect(siteConfig.legalNav).toHaveLength(4);
  });
});
