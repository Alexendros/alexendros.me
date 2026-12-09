import { describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import path from "node:path";
import { getContentCollection } from "@/lib/content/loader";
import { siteConfig } from "@/lib/site";

const ROOT = process.cwd();
const CHANGEFREQ = new Set(["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"]);

async function read(relativePath: string): Promise<string> {
  return fs.readFile(path.join(ROOT, relativePath), "utf-8");
}

function parseXml(xml: string): Document {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const parserErrors = doc.getElementsByTagName("parsererror");
  expect(parserErrors.length, `XML inválido: ${xml.slice(0, 200)}`).toBe(0);
  return doc;
}

function textOf(parent: Element, tag: string): string {
  return parent.getElementsByTagName(tag)[0]?.textContent?.trim() ?? "";
}

function elements(parent: Element, tag: string): Element[] {
  return Array.from(parent.getElementsByTagName(tag));
}

function first(parent: Element, tag: string): Element {
  const element = parent.getElementsByTagName(tag)[0];
  if (!element) throw new Error(`Falta <${tag}> en el artefacto`);
  return element;
}

describe("contrato de sitemaps", () => {
  it("el índice declara los sitemaps parciales con lastmod", async () => {
    const doc = parseXml(await read("public/sitemap.xml"));
    const root = doc.documentElement;

    expect(root.tagName).toBe("sitemapindex");
    expect(root.getAttribute("xmlns")).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");

    const entries = elements(root, "sitemap");
    expect(entries.map((entry) => textOf(entry, "loc"))).toEqual([
      `${siteConfig.url}/sitemap-pages.xml`,
      `${siteConfig.url}/sitemap-opinion.xml`,
    ]);
    for (const entry of entries) {
      expect(textOf(entry, "lastmod")).toMatch(/^\d{4}-\d{2}-\d{2}/);
    }
  });

  it("el sitemap de páginas incluye las rutas canónicas ES/EN", async () => {
    const doc = parseXml(await read("public/sitemap-pages.xml"));
    const urls = elements(doc.documentElement, "url");

    expect(doc.documentElement.tagName).toBe("urlset");
    expect(urls.length).toBeGreaterThanOrEqual(10);
    expect(new Set(urls.map((url) => textOf(url, "loc"))).size).toBe(urls.length);

    const locs = urls.map((url) => textOf(url, "loc"));
    for (const suffix of [
      "/",
      "/opinion",
      "/tags",
      "/legal/aviso-legal",
      "/legal/privacidad",
      "/legal/cookies",
      "/legal/licencia",
      "/en",
      "/en/opinion",
      "/en/tags",
    ]) {
      expect(locs).toContain(`${siteConfig.url}${suffix}`);
    }

    for (const url of urls) {
      expect(textOf(url, "lastmod")).toMatch(/^\d{4}-\d{2}-\d{2}/);
      expect(CHANGEFREQ.has(textOf(url, "changefreq"))).toBe(true);
      const priority = Number(textOf(url, "priority"));
      expect(Number.isFinite(priority)).toBe(true);
      expect(priority).toBeGreaterThanOrEqual(0);
      expect(priority).toBeLessThanOrEqual(1);
    }
  });

  it("el sitemap de opinión declara imágenes y cubre cada artículo en ES/EN", async () => {
    const content = await getContentCollection("opinion");
    const doc = parseXml(await read("public/sitemap-opinion.xml"));
    const root = doc.documentElement;

    expect(root.tagName).toBe("urlset");
    expect(root.getAttribute("xmlns")).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");
    expect(root.getAttribute("xmlns:image")).toBe(
      "http://www.google.com/schemas/sitemap-image/1.1",
    );

    const urls = elements(root, "url");
    expect(urls).toHaveLength(2 + content.length * 2);

    const locs = urls.map((url) => textOf(url, "loc"));
    for (const item of content) {
      expect(locs).toContain(`${siteConfig.url}/opinion/${item.slug}`);
      expect(locs).toContain(`${siteConfig.url}/en/opinion/${item.slug}`);

      const images = elements(root, "image:loc").map((image) => image.textContent?.trim());
      expect(images).toContain(`${siteConfig.url}/opinion/${item.slug}/opengraph-image`);
    }
  });
});

describe("contrato de feeds RSS", () => {
  it("el feed maestro es RSS 2.0 con autodescubrimiento y un item por artículo", async () => {
    const content = await getContentCollection("opinion");
    const xml = await read("public/feed.xml");
    const doc = parseXml(xml);
    const root = doc.documentElement;

    expect(root.tagName).toBe("rss");
    expect(root.getAttribute("version")).toBe("2.0");

    const channel = first(root, "channel");
    expect(textOf(channel, "title")).toBe(siteConfig.name);
    expect(textOf(channel, "link")).toBe(siteConfig.url);
    expect(textOf(channel, "description")).toBe(siteConfig.description);
    expect(textOf(channel, "language")).toBe("es");
    expect(textOf(channel, "lastBuildDate")).toMatch(/GMT$/);
    expect(xml).toContain(
      `<atom:link href="${siteConfig.url}/feed.xml" rel="self" type="application/rss+xml" />`,
    );

    const items = elements(channel, "item");
    expect(items).toHaveLength(content.length);

    const dates: number[] = [];
    for (const item of items) {
      const link = textOf(item, "link");
      const guid = item.getElementsByTagName("guid")[0];
      expect(link).toMatch(new RegExp(`^${siteConfig.url}/opinion/`));
      expect(textOf(item, "title")).not.toBe("");
      expect(textOf(item, "description")).not.toBe("");
      expect(guid?.getAttribute("isPermaLink")).toBe("true");
      expect(guid?.textContent?.trim()).toBe(link);
      expect(Number.isNaN(new Date(textOf(item, "pubDate")).getTime())).toBe(false);
      dates.push(new Date(textOf(item, "pubDate")).getTime());
    }

    expect(dates).toEqual([...dates].sort((a, b) => b - a));
    for (const item of content) {
      expect(xml).toContain(`${siteConfig.url}/opinion/${item.slug}`);
    }
  });

  it("el feed de opinión usa su propio self y la sección como enlace", async () => {
    const content = await getContentCollection("opinion");
    const xml = await read("public/feed-opinion.xml");
    const doc = parseXml(xml);
    const channel = first(doc.documentElement, "channel");

    expect(textOf(channel, "title")).toBe(`Opinión · ${siteConfig.name}`);
    expect(textOf(channel, "link")).toBe(`${siteConfig.url}/opinion`);
    expect(xml).toContain(
      `<atom:link href="${siteConfig.url}/feed-opinion.xml" rel="self" type="application/rss+xml" />`,
    );
    expect(elements(channel, "item")).toHaveLength(content.length);
  });
});

describe("contrato de feeds Atom", () => {
  it("el feed maestro cumple Atom 1.0 y ordena entradas por updated", async () => {
    const content = await getContentCollection("opinion");
    const doc = parseXml(await read("public/feed.atom"));
    const root = doc.documentElement;

    expect(root.tagName).toBe("feed");
    expect(root.getAttribute("xmlns")).toBe("http://www.w3.org/2005/Atom");
    expect(textOf(root, "title")).toBe(siteConfig.name);
    expect(textOf(root, "id")).toBe(siteConfig.url);
    expect(Number.isNaN(new Date(textOf(root, "updated")).getTime())).toBe(false);

    const entries = elements(root, "entry");
    expect(entries).toHaveLength(content.length);

    const dates: number[] = [];
    for (const entry of entries) {
      const link = elements(entry, "link")[0];
      const href = link?.getAttribute("href") ?? "";
      expect(href).toBe(textOf(entry, "id"));
      expect(href).toMatch(new RegExp(`^${siteConfig.url}/opinion/`));
      expect(Number.isNaN(new Date(textOf(entry, "updated")).getTime())).toBe(false);
      dates.push(new Date(textOf(entry, "updated")).getTime());
    }

    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  it("el feed Atom de opinión declara su identidad y sus entradas", async () => {
    const content = await getContentCollection("opinion");
    const doc = parseXml(await read("public/feed-opinion.atom"));
    const root = doc.documentElement;

    expect(root.tagName).toBe("feed");
    expect(textOf(root, "title")).toBe(`Opinión · ${siteConfig.name}`);
    expect(textOf(root, "id")).toBe(`${siteConfig.url}/opinion`);
    expect(elements(root, "entry")).toHaveLength(content.length);
  });
});

describe("contrato de search-index.json", () => {
  it("indexa cada artículo con los campos esperados", async () => {
    const content = await getContentCollection("opinion");
    const raw = await read("public/search-index.json");
    const index: unknown = JSON.parse(raw);

    expect(Array.isArray(index)).toBe(true);
    const entries = index as Array<Record<string, unknown>>;
    expect(entries).toHaveLength(content.length);
    expect(new Set(entries.map((entry) => entry["slug"])).size).toBe(content.length);

    for (const item of content) {
      const entry = entries.find((candidate) => candidate["slug"] === item.slug);
      expect(entry).toBeDefined();
      expect(entry?.["type"]).toBe("opinion");
      expect(entry?.["title"]).toBe(item.frontmatter.title);
      expect(entry?.["description"]).toBe(item.frontmatter.description ?? "");
      expect(entry?.["tags"]).toEqual(item.frontmatter.tags);
      expect(entry?.["url"]).toBe(`/opinion/${item.slug}`);
      expect(typeof entry?.["content"]).toBe("string");
      expect(String(entry?.["content"]).length).toBeLessThanOrEqual(500);
    }
  });

  it("no contiene campos ni URLs fuera del contrato", async () => {
    const entries = JSON.parse(await read("public/search-index.json")) as Array<
      Record<string, unknown>
    >;

    for (const entry of entries) {
      expect(Object.keys(entry).sort()).toEqual(
        ["content", "description", "slug", "tags", "title", "type", "url"].sort(),
      );
      expect(entry["url"]).toMatch(/^\/opinion\/[a-z0-9-]+$/);
    }
  });
});
