import { describe, expect, it } from "vitest";
import { slugifyTag, tagPath } from "@/lib/seo/tags";
import { hreflangAlternates } from "@/lib/seo/hreflang";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumb";
import { articleOgImageUrl, rootOgImageUrl } from "@/lib/seo/og";
import { siteConfig } from "@/lib/site";

describe("slugifyTag / tagPath", () => {
  it("genera slugs ASCII en kebab-case", () => {
    expect(slugifyTag("Soberanía digital")).toBe("soberania-digital");
    expect(slugifyTag("  Crítica   tecnológica ")).toBe("critica-tecnologica");
    expect(slugifyTag("ÉTICA")).toBe("etica");
    expect(slugifyTag("Redes sociales")).toBe("redes-sociales");
  });

  it("conserva etiquetas ya limpias y elimina separadores sobrantes", () => {
    expect(slugifyTag("alexendros")).toBe("alexendros");
    expect(slugifyTag("--atención--")).toBe("atencion");
    expect(slugifyTag("a/b c")).toBe("a-b-c");
  });

  it("construye la ruta pública de la etiqueta", () => {
    expect(tagPath("Soberanía digital")).toBe("/tags/soberania-digital");
    expect(tagPath("ética")).toBe("/tags/etica");
  });
});

describe("hreflangAlternates", () => {
  it("trata la raíz como x-default y canonical del sitio", () => {
    expect(hreflangAlternates("/")).toEqual({
      canonical: "/",
      languages: {
        es: `${siteConfig.url}/`,
        en: `${siteConfig.url}/en`,
        "x-default": `${siteConfig.url}/`,
      },
    });
  });

  it("construye las variantes ES/EN sin barra final", () => {
    expect(hreflangAlternates("/tags/etica")).toEqual({
      canonical: "/tags/etica",
      languages: {
        es: `${siteConfig.url}/tags/etica`,
        en: `${siteConfig.url}/en/tags/etica`,
        "x-default": `${siteConfig.url}/tags/etica`,
      },
    });
  });

  it("con esOnly omite la variante EN cuando el cuerpo solo existe en español", () => {
    expect(hreflangAlternates("/opinion/critica-tecnologica", { esOnly: true })).toEqual({
      canonical: "/opinion/critica-tecnologica",
      languages: {
        es: `${siteConfig.url}/opinion/critica-tecnologica`,
        "x-default": `${siteConfig.url}/opinion/critica-tecnologica`,
      },
    });
  });

  it("la colección de opinión sí anuncia su variante EN", () => {
    expect(hreflangAlternates("/opinion").languages["en"]).toBe(`${siteConfig.url}/en/opinion`);
  });

  it("normaliza la barra final de la ruta de entrada", () => {
    const alternates = hreflangAlternates("/tags/etica/");
    expect(alternates.canonical).toBe("/tags/etica");
    expect(alternates.languages["es"]).toBe(`${siteConfig.url}/tags/etica`);
    expect(alternates.languages["en"]).toBe(`${siteConfig.url}/en/tags/etica`);
  });

  it("colapsa barras duplicadas sin romper el esquema", () => {
    const alternates = hreflangAlternates("//evil");
    const esUrl = alternates.languages["es"];
    expect(esUrl).toBe(`${siteConfig.url}/evil`);
    expect(esUrl?.startsWith("https://")).toBe(true);
  });
});

describe("buildBreadcrumbJsonLd", () => {
  it("antepone Inicio y numera las posiciones desde 1", () => {
    const jsonLd = buildBreadcrumbJsonLd([
      { name: "Opinión", href: `${siteConfig.url}/opinion` },
      { name: "Artículo", href: `${siteConfig.url}/opinion/soberania-digital` },
    ]);

    expect(jsonLd).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "@id": `${siteConfig.url}/opinion/soberania-digital#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: { "@id": siteConfig.url, name: "Inicio" },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: { "@id": `${siteConfig.url}/opinion`, name: "Opinión" },
        },
        {
          "@type": "ListItem",
          position: 3,
          item: {
            "@id": `${siteConfig.url}/opinion/soberania-digital`,
            name: "Artículo",
          },
        },
      ],
    });
  });

  it("con solo Inicio produce un único ListItem", () => {
    const jsonLd = buildBreadcrumbJsonLd([]);
    expect(jsonLd.itemListElement).toHaveLength(1);
    expect(jsonLd.itemListElement[0]?.position).toBe(1);
  });
});

describe("OG image URLs", () => {
  it("usa la imagen estática de la raíz", () => {
    expect(rootOgImageUrl()).toBe(`${siteConfig.url}/opengraph-image.png`);
  });

  it("apunta a la ruta sin extensión que emite el export estático", () => {
    expect(articleOgImageUrl("opinion", "soberania-digital")).toBe(
      `${siteConfig.url}/opinion/soberania-digital/opengraph-image`,
    );
  });
});
