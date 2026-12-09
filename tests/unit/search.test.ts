import { describe, expect, it } from "vitest";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { contentSnippet, highlightMatches, searchIndex } from "@/lib/search";
import type { SearchIndexItem } from "@/lib/schemas/search-index";

function item(
  overrides: Partial<SearchIndexItem> & Pick<SearchIndexItem, "slug">,
): SearchIndexItem {
  return {
    type: "opinion",
    title: `Título ${overrides.slug}`,
    description: "Descripción neutra",
    tags: [],
    content: "Cuerpo neutro",
    url: `/opinion/${overrides.slug}`,
    ...overrides,
  };
}

const index: SearchIndexItem[] = [
  item({
    slug: "soberania",
    title: "Soberanía digital",
    description: "Sobre el control de tus datos",
    tags: ["privacidad", "soberanía"],
    content: "Los protocolos abiertos frente a las plataformas cerradas.",
  }),
  item({
    slug: "atencion",
    title: "Economía de la atención",
    description: "Por qué tu tiempo vale dinero",
    tags: ["atención"],
    content: "El diseño persuasivo captura la atención.",
  }),
  item({
    slug: "protocolos",
    title: "Protocolos frente a plataformas",
    description: "Arquitectura abierta",
    tags: ["protocolos", "privacidad"],
    content: "Federar en lugar de centralizar.",
  }),
];

describe("searchIndex", () => {
  it("devuelve [] con consulta vacía", () => {
    expect(searchIndex(index, "   ")).toEqual([]);
  });

  it("prioriza el título sobre la descripción y el cuerpo", () => {
    const results = searchIndex(index, "protocolos");
    expect(results[0]?.item.slug).toBe("protocolos");
    expect(results.map((r) => r.item.slug)).toContain("soberania");
  });

  it("puntúa etiquetas y descripción", () => {
    const results = searchIndex(index, "privacidad");
    expect(results.map((r) => r.item.slug).sort()).toEqual(["protocolos", "soberania"]);
    expect(results[0]?.score).toBeGreaterThan(0);
  });

  it("ignora mayúsculas y espacios sobrantes", () => {
    expect(searchIndex(index, "  SOBERANÍA ").map((r) => r.item.slug)).toEqual(["soberania"]);
  });

  it("ignora diacríticos: «soberania» encuentra «Soberanía»", () => {
    expect(searchIndex(index, "soberania").map((r) => r.item.slug)).toEqual(["soberania"]);
  });
});

describe("contentSnippet", () => {
  it("recorta con puntos suspensivos cuando no hay coincidencia", () => {
    const body = "a".repeat(200);
    expect(contentSnippet(body, "zzz", 50)).toBe(`${"a".repeat(50)}...`);
  });

  it("centra el extracto en la coincidencia", () => {
    const body = `${"x".repeat(100)} objetivo ${"y".repeat(100)}`;
    const snippet = contentSnippet(body, "objetivo", 60);
    expect(snippet).toContain("objetivo");
    expect(snippet.startsWith("…")).toBe(true);
    expect(snippet.endsWith("…")).toBe(true);
  });

  it("devuelve el inicio cuando la consulta está vacía", () => {
    expect(contentSnippet("uno dos tres", "", 7)).toBe("uno dos...");
  });
});

describe("highlightMatches", () => {
  it("envuelve todas las coincidencias en <mark>", () => {
    const html = renderToStaticMarkup(
      createElement(Fragment, null, highlightMatches("Soberanía y soberanía", "soberanía")),
    );
    expect(html.match(/<mark/g)).toHaveLength(2);
  });

  it("resalta aunque la consulta no lleve tilde", () => {
    const html = renderToStaticMarkup(
      createElement(Fragment, null, highlightMatches("Soberanía digital", "soberania")),
    );
    expect(html).toContain("<mark");
    expect(html).toContain("Soberanía");
  });

  it("devuelve el texto intacto sin consulta", () => {
    expect(renderToStaticMarkup(createElement(Fragment, null, highlightMatches("texto", "")))).toBe(
      "texto",
    );
  });
});
