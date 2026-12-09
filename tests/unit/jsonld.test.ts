import { describe, expect, it } from "vitest";
import {
  buildCollectionPageJsonLd,
  buildItemListJsonLd,
  SITE_NODE_IDS,
} from "@/lib/seo/collection";
import { buildLegalFaqJsonLd, legalFaq } from "@/lib/seo/legal-faq";
import { siteConfig } from "@/lib/site";

const articles = [
  {
    title: "Uno",
    url: `${siteConfig.url}/opinion/uno`,
    description: "Primero",
    date: "2026-01-01",
  },
  { title: "Dos", url: `${siteConfig.url}/opinion/dos` },
];

describe("buildCollectionPageJsonLd", () => {
  it("declara CollectionPage con hasPart, ItemList y nodos del sitio", () => {
    const jsonLd = buildCollectionPageJsonLd({
      url: `${siteConfig.url}/opinion`,
      name: "Opinión",
      description: "Ensayos",
      inLanguage: "es",
      articles,
    });

    expect(jsonLd["@type"]).toBe("CollectionPage");
    expect(jsonLd["@id"]).toBe(`${siteConfig.url}/opinion#collectionpage`);
    expect(jsonLd.isPartOf).toEqual({ "@id": SITE_NODE_IDS.website });
    expect(jsonLd.about).toEqual({ "@id": SITE_NODE_IDS.person });
    expect(jsonLd.hasPart).toHaveLength(2);
    expect(jsonLd.hasPart[0]).toMatchObject({
      "@type": "Article",
      headline: "Uno",
      description: "Primero",
      datePublished: "2026-01-01",
    });
    expect(jsonLd.hasPart[1]).not.toHaveProperty("description");

    expect(jsonLd.mainEntity["@type"]).toBe("ItemList");
    expect(jsonLd.mainEntity.numberOfItems).toBe(2);
    expect(jsonLd.mainEntity.itemListElement[1]).toMatchObject({
      position: 2,
      url: `${siteConfig.url}/opinion/dos`,
      name: "Dos",
    });
  });

  it("omite description cuando no se pasa", () => {
    const jsonLd = buildCollectionPageJsonLd({
      url: `${siteConfig.url}/tags`,
      name: "Etiquetas",
      inLanguage: "en",
      articles,
    });
    expect(jsonLd).not.toHaveProperty("description");
  });
});

describe("buildItemListJsonLd", () => {
  it("declara ItemList descendente con posiciones", () => {
    const jsonLd = buildItemListJsonLd({
      url: `${siteConfig.url}/tags/privacidad`,
      name: "#privacidad",
      inLanguage: "es",
      articles,
    });

    expect(jsonLd["@type"]).toBe("ItemList");
    expect(jsonLd["@id"]).toBe(`${siteConfig.url}/tags/privacidad#itemlist`);
    expect(jsonLd.itemListOrder).toBe("https://schema.org/ItemListOrderDescending");
    expect(jsonLd.numberOfItems).toBe(2);
    expect(jsonLd.isPartOf).toEqual({ "@id": SITE_NODE_IDS.website });
  });
});

describe("FAQ legal", () => {
  it("cada página legal tiene preguntas en ES y EN", () => {
    for (const page of ["aviso-legal", "privacidad", "cookies", "licencia"] as const) {
      expect(legalFaq.es[page].length).toBeGreaterThan(0);
      expect(legalFaq.en[page].length).toBeGreaterThan(0);
      for (const entry of legalFaq.es[page]) {
        expect(entry.question).not.toBe("");
        expect(entry.answer).not.toBe("");
      }
    }
  });

  it("construye FAQPage con Question/Answer y @id por página", () => {
    const entries = legalFaq.es.cookies;
    const jsonLd = buildLegalFaqJsonLd(entries, `${siteConfig.url}/legal/cookies`);

    expect(jsonLd["@type"]).toBe("FAQPage");
    expect(jsonLd["@id"]).toBe(`${siteConfig.url}/legal/cookies#faq`);
    expect(jsonLd.mainEntity).toHaveLength(entries.length);
    expect(jsonLd.mainEntity[0]).toMatchObject({
      "@type": "Question",
      name: entries[0]?.question,
      acceptedAnswer: { "@type": "Answer", text: entries[0]?.answer },
    });
  });
});
