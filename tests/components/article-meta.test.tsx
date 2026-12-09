import { beforeEach, describe, expect, it, vi } from "vitest";
import { ArticleMeta } from "@/components/article-meta";
import { LocaleLink } from "@/components/locale-link";
import { renderWithI18n } from "./render";

const { navState } = vi.hoisted(() => ({ navState: { pathname: "/" } }));

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
}));

beforeEach(() => {
  navState.pathname = "/";
});

describe("ArticleMeta", () => {
  it("renderiza fecha, tiempo de lectura y etiquetas enlazadas", () => {
    const html = renderWithI18n(
      <ArticleMeta
        date="2026-06-20T10:00:00Z"
        readingTime={4}
        tags={["Soberanía digital", "ética"]}
      />,
    );

    expect(html).toMatch(/<time[^>]*datetime="2026-06-20T10:00:00Z"/i);
    expect(html).toContain("20 de junio de 2026");
    expect(html).toContain("4");
    expect(html).toContain("min de lectura");
    expect(html).toContain('<ul class="cluster-sm article-meta__tags" aria-label="Etiquetas"');
    expect(html).toContain('href="/tags/soberania-digital"');
    expect(html).toContain("#Soberanía digital");
    expect(html).toContain('href="/tags/etica"');
    expect(html).toContain("#ética");
    expect(html).toContain('aria-hidden="true"');
  });

  it("omite el tiempo de lectura si es 0 o no se proporciona", () => {
    const zero = renderWithI18n(
      <ArticleMeta date="2026-06-20T10:00:00Z" readingTime={0} tags={[]} />,
    );
    const absent = renderWithI18n(<ArticleMeta date="2026-06-20T10:00:00Z" tags={[]} />);

    expect(zero).not.toContain("min de lectura");
    expect(absent).not.toContain("min de lectura");
    expect(zero).not.toContain("article-meta__tags");
    expect(absent).not.toContain("article-meta__tags");
  });

  it("traduce etiqueta y fechas al inglés y prefija los tags", () => {
    navState.pathname = "/en/opinion/soberania-digital";
    const html = renderWithI18n(
      <ArticleMeta date="2026-06-20T10:00:00Z" readingTime={4} tags={["Soberanía digital"]} />,
      "en",
    );

    expect(html).toContain("June 20, 2026");
    expect(html).toContain("min read");
    expect(html).toContain('aria-label="Tags"');
    expect(html).toContain('href="/en/tags/soberania-digital"');
  });
});

describe("LocaleLink", () => {
  it("renderiza un ancla con el href normalizado en ES", () => {
    const html = renderWithI18n(<LocaleLink href="/opinion/soberania-digital">Leer</LocaleLink>);
    expect(html).toBe('<a href="/opinion/soberania-digital">Leer</a>');
  });

  it("antepone /en dentro del árbol inglés", () => {
    navState.pathname = "/en/opinion";
    const html = renderWithI18n(
      <LocaleLink href="/opinion/soberania-digital">Read</LocaleLink>,
      "en",
    );
    expect(html).toBe('<a href="/en/opinion/soberania-digital">Read</a>');
  });

  it("no toca enlaces externos ni anclas", () => {
    expect(renderWithI18n(<LocaleLink href="https://alexendros.dev">dev</LocaleLink>)).toBe(
      '<a href="https://alexendros.dev">dev</a>',
    );
    expect(renderWithI18n(<LocaleLink href="#biografia">bio</LocaleLink>)).toBe(
      '<a href="#biografia">bio</a>',
    );
  });

  it("preserva clases y atributos adicionales", () => {
    const html = renderWithI18n(
      <LocaleLink href="/opinion" className="spot-card" aria-label="Ir a opinión">
        Opinión
      </LocaleLink>,
    );
    expect(html).toContain('class="spot-card"');
    expect(html).toContain('aria-label="Ir a opinión"');
  });
});
