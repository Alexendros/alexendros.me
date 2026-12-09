import { beforeEach, describe, expect, it, vi } from "vitest";
import { RelatedArticles } from "@/components/related-articles";
import { renderWithI18n } from "./render";

const { navState } = vi.hoisted(() => ({ navState: { pathname: "/" } }));

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
}));

beforeEach(() => {
  navState.pathname = "/";
});

const items = [
  {
    slug: "protocolos-vs-plataformas",
    title: "Menos plataformas, más protocolos",
    description: "La diferencia es política.",
    readingTime: 5,
  },
  {
    slug: "soberania-digital",
    title: "La soberanía digital no es opcional",
    readingTime: 4,
  },
];

describe("RelatedArticles", () => {
  it("no renderiza nada sin artículos", () => {
    expect(renderWithI18n(<RelatedArticles items={[]} />)).toBe("");
  });

  it("usa un aside etiquetado y enlaces a cada artículo", () => {
    const html = renderWithI18n(<RelatedArticles items={items} />);

    expect(html).toContain('<aside class="related" aria-labelledby="related-title"');
    expect(html).toContain('<h2 id="related-title"');
    expect(html).toContain("Sigue leyendo");
    expect(html).toMatch(/href="\/opinion\/protocolos-vs-plataformas"/);
    expect(html).toMatch(/href="\/opinion\/soberania-digital"/);
    expect(html).toContain("5");
    expect(html).toContain("min de lectura");
    expect(html).toContain("La diferencia es política.");
  });

  it("marca el icono decorativo como aria-hidden", () => {
    const html = renderWithI18n(<RelatedArticles items={items} />);
    expect(html).toContain('aria-hidden="true"');
  });

  it("traduce al inglés y prefija /en en los enlaces", () => {
    navState.pathname = "/en/opinion/critica-tecnologica";
    const html = renderWithI18n(<RelatedArticles items={items} />, "en");

    expect(html).toContain("Keep reading");
    expect(html).toContain("min read");
    expect(html).toContain('href="/en/opinion/protocolos-vs-plataformas"');
  });
});
