import { beforeEach, describe, expect, it, vi } from "vitest";
import { OpinionArchive, OpinionFeatured } from "@/components/opinion-list";
import { renderWithI18n } from "./render";

const { navState } = vi.hoisted(() => ({ navState: { pathname: "/" } }));

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
}));

beforeEach(() => {
  navState.pathname = "/";
});

const featured = {
  slug: "soberania-digital",
  title: "La soberanía digital no es opcional",
  description: "Recuperar el control de lo digital es un acto de libertad.",
  date: "2026-06-20T10:00:00Z",
  readingTime: 4,
};

const archive = [
  featured,
  {
    slug: "critica-tecnologica",
    title: "Crítica tecnológica",
    date: "2026-06-15T14:30:00Z",
    readingTime: 3,
  },
];

describe("OpinionFeatured", () => {
  it("renderiza HTML semántico con etiqueta, título, fecha y tiempo de lectura", () => {
    const html = renderWithI18n(<OpinionFeatured {...featured} />);

    expect(html).toContain('<section aria-labelledby="opinion-featured"');
    expect(html).toContain('<p class="ds-label" id="opinion-featured">Lo más reciente</p>');
    expect(html).toContain("<article");
    expect(html).toContain("<h2");
    expect(html).toContain("La soberanía digital no es opcional");
    expect(html).toContain("Recuperar el control de lo digital es un acto de libertad.");
    expect(html).toContain('<a class="opinion-featured__link" href="/opinion/soberania-digital">');
    expect(html).toMatch(/<time[^>]*datetime="2026-06-20T10:00:00Z"/i);
    expect(html).toContain("4");
    expect(html).toContain("min de lectura");
  });

  it("omite la descripción cuando no existe", () => {
    const html = renderWithI18n(<OpinionFeatured {...featured} description={undefined} />);
    expect(html).not.toContain("opinion-featured__desc");
  });

  it("traduce etiqueta y tiempo de lectura al inglés", () => {
    const html = renderWithI18n(<OpinionFeatured {...featured} />, "en");
    expect(html).toContain("Latest");
    expect(html).toContain("min read");
  });

  it("prefija /en en el enlace dentro del árbol inglés", () => {
    navState.pathname = "/en/opinion";
    const html = renderWithI18n(<OpinionFeatured {...featured} />, "en");
    expect(html).toContain('href="/en/opinion/soberania-digital"');
  });
});

describe("OpinionArchive", () => {
  it("devuelve cadena vacía sin artículos", () => {
    expect(renderWithI18n(<OpinionArchive items={[]} />)).toBe("");
  });

  it("renderiza una lista semántica con fechas y enlaces", () => {
    const html = renderWithI18n(<OpinionArchive items={archive} />);

    expect(html).toContain('<section aria-labelledby="opinion-archive"');
    expect(html).toContain('<h2 id="opinion-archive"');
    expect(html).toContain("<ul");
    expect(html).toContain('role="list"');
    expect(html.match(/<li /g)).toHaveLength(2);
    expect(html).toMatch(/<time[^>]*datetime="2026-06-20T10:00:00Z"/i);
    expect(html).toContain('href="/opinion/soberania-digital"');
    expect(html).toContain('href="/opinion/critica-tecnologica"');
    expect(html).toContain("jun");
    expect(html).toContain("min de lectura");
  });

  it("formatea la fecha en inglés y traduce el encabezado", () => {
    const html = renderWithI18n(<OpinionArchive items={archive} />, "en");

    expect(html).toContain("Archive");
    expect(html).toContain("Jun");
    expect(html).toContain("min read");
  });
});
