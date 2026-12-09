import { describe, expect, it } from "vitest";
import { generateCollectionFeeds, generateFeeds } from "@/lib/feed";
import type { Frontmatter } from "@/lib/content/types";

const site = {
  name: "Alexendros & Cía",
  description: 'Opinión <libre> y "sin" ruido',
  url: "https://example.test",
  email: "contacto@example.test",
};

function frontmatter(
  overrides: Partial<Frontmatter> & Pick<Frontmatter, "title" | "date">,
): Frontmatter {
  return {
    tags: [],
    draft: false,
    ...overrides,
  };
}

const newer = {
  slug: "nuevo",
  frontmatter: frontmatter({
    title: "Nuevo & <mejor>",
    date: "2026-03-01T10:00:00Z",
    description: "Descripción con \"comillas\" y 'apóstrofos'.",
  }),
};

const older = {
  slug: "antiguo",
  frontmatter: frontmatter({
    title: "Antiguo",
    date: "2026-01-01T10:00:00Z",
  }),
};

describe("generateFeeds (master)", () => {
  const { rss, atom, json } = generateFeeds({
    site,
    collections: { opinion: [older, newer] },
  });

  it("emite un canal RSS 2.0 con cabecera y autodescubrimiento", () => {
    expect(rss.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(rss).toContain('<rss version="2.0"');
    expect(rss).toContain('xmlns:media="http://search.yahoo.com/mrss/"');
    expect(rss).toContain("<channel>");
    expect(rss).toContain("<title>Alexendros &amp; Cía</title>");
    expect(rss).toContain("<link>https://example.test</link>");
    expect(rss).toContain("<language>es</language>");
    expect(rss).toContain(
      '<atom:link href="https://example.test/feed.xml" rel="self" type="application/rss+xml" />',
    );
    expect(rss).toContain("</channel>");
    expect(rss).toContain("</rss>");
  });

  it("ordena los items por fecha descendente", () => {
    expect(rss.indexOf("Nuevo &amp; &lt;mejor&gt;")).toBeLessThan(
      rss.indexOf("<title>Antiguo</title>"),
    );
  });

  it("escapa XML y usa el título como descripción de reserva", () => {
    expect(rss).toContain("<title>Nuevo &amp; &lt;mejor&gt;</title>");
    expect(rss).toContain("Descripción con &quot;comillas&quot; y &apos;apóstrofos&apos;.");

    const olderBlock = rss.slice(rss.indexOf("<title>Antiguo</title>"));
    expect(olderBlock).toContain("<description>Antiguo</description>");
  });

  it("incluye guid permanente y pubDate RFC 822", () => {
    expect(rss).toContain('<guid isPermaLink="true">https://example.test/opinion/nuevo</guid>');
    expect(rss).toContain("<pubDate>Sun, 01 Mar 2026 10:00:00 GMT</pubDate>");
    expect(rss).toContain("<lastBuildDate>");
  });

  it("emite un feed Atom con id, updated y summary por entrada", () => {
    expect(atom.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(atom).toContain('<feed xmlns="http://www.w3.org/2005/Atom">');
    expect(atom).toContain("<id>https://example.test</id>");
    expect(atom).toContain("<updated>");
    expect(atom).toMatch(/<updated>\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z<\/updated>/);
    expect(atom).toContain(
      '<link rel="alternate" type="text/html" href="https://example.test/opinion/nuevo" />',
    );
    expect(atom).toContain("<summary>Antiguo</summary>");
    expect(atom).toContain("</feed>");
  });

  it("emite un JSON Feed 1.1 con items ordenados y url propia", () => {
    const feed = JSON.parse(json) as {
      version: string;
      feed_url: string;
      language: string;
      items: Array<{ id: string }>;
    };
    expect(feed.version).toBe("https://jsonfeed.org/version/1.1");
    expect(feed.feed_url).toBe("https://example.test/feed.json");
    expect(feed.language).toBe("es");
    expect(feed.items.map((entry) => entry.id)).toEqual([
      "https://example.test/opinion/nuevo",
      "https://example.test/opinion/antiguo",
    ]);
  });
});

describe("generateCollectionFeeds", () => {
  const { rss, atom, json } = generateCollectionFeeds(site, "opinion", "Opinión", [newer, older]);

  it("etiqueta el canal con la colección y el sitio", () => {
    expect(rss).toContain("<title>Opinión · Alexendros &amp; Cía</title>");
    expect(rss).toContain("<link>https://example.test/opinion</link>");
    expect(rss).toContain(
      '<atom:link href="https://example.test/feed-opinion.xml" rel="self" type="application/rss+xml" />',
    );
    expect(rss).toContain("<description>Opinión — Opinión &lt;libre&gt;");
  });

  it("etiqueta el feed Atom de la colección", () => {
    expect(atom).toContain("<title>Opinión · Alexendros &amp; Cía</title>");
    expect(atom).toContain(
      '<link rel="alternate" type="text/html" href="https://example.test/opinion" />',
    );
    expect(atom).toContain("<id>https://example.test/opinion</id>");
    expect(atom).toContain("<subtitle>Opinión — Opinión &lt;libre&gt;");
  });

  it("etiqueta el JSON Feed de la colección", () => {
    const feed = JSON.parse(json) as { title: string; feed_url: string };
    expect(feed.title).toBe("Opinión · Alexendros & Cía");
    expect(feed.feed_url).toBe("https://example.test/feed-opinion.json");
  });

  it("preserva el orden recibido en los feeds de colección", () => {
    expect(rss.indexOf("Nuevo &amp; &lt;mejor&gt;")).toBeLessThan(
      rss.indexOf("<title>Antiguo</title>"),
    );
  });
});
