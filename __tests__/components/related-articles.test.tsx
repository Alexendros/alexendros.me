import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { RelatedArticles } from "@/components/related-articles";
import { mount } from "./helpers";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("RelatedArticles", () => {
  it("cierra el artículo con fichas ds-card, sin foco de luz", async () => {
    const { container, unmount } = await mount(
      <RelatedArticles
        items={[
          {
            slug: "soberania-digital",
            title: "La soberanía digital no es opcional",
            description: "Recuperar el control.",
            readingTime: 2,
          },
        ]}
      />,
    );
    const card = container.querySelector("a.spot-card");
    expect(card?.classList.contains("ds-card")).toBe(true);
    expect(card?.getAttribute("href")).toBe("/opinion/soberania-digital");
    expect(card?.textContent).toContain("La soberanía digital no es opcional");
    unmount();
  });

  it("la hoja de la ficha no pide desenfoque", () => {
    const css = readFileSync(join(process.cwd(), "app/styles/components.css"), "utf8");
    const block = css.slice(css.indexOf(".spot-card {"), css.indexOf(".related {"));
    expect(block).not.toContain("backdrop-filter");
    expect(block).not.toContain("translateY");
  });
});
