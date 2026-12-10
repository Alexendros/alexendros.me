import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = [
  { name: "home", path: "/" },
  { name: "home (en)", path: "/en" },
  { name: "opinion (collection)", path: "/opinion" },
  { name: "opinion: crítica tecnológica", path: "/opinion/critica-tecnologica" },
  { name: "opinion: manifiesto elígete a ti", path: "/opinion/manifiesto-eligete-a-ti" },
  { name: "opinion: soberanía digital", path: "/opinion/soberania-digital" },
  { name: "opinion: escape del feudo", path: "/opinion/escape-del-feudo-algoritmico" },
  { name: "opinion: protocolos vs plataformas", path: "/opinion/protocolos-vs-plataformas" },
  { name: "tags (index)", path: "/tags" },
  { name: "buscar", path: "/search" },
  { name: "tags: Alexendros", path: "/tags/alexendros" },
  { name: "legal: aviso legal", path: "/legal/aviso-legal" },
  { name: "legal: privacidad", path: "/legal/privacidad" },
  { name: "legal: cookies", path: "/legal/cookies" },
  { name: "legal: licencia", path: "/legal/licencia" },
  { name: "error 404", path: "/nonexistent-page" },
];

/** axe deja fuera las reglas `experimental` aunque lleven tag WCAG. */
function analyze(page: Page) {
  return new AxeBuilder({ page })
    .options({
      rules: {
        "label-content-name-mismatch": { enabled: true },
      },
    })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
    .analyze();
}

for (const { name, path } of pages) {
  test.describe(`a11y WCAG 2.1 AA · ${name}`, () => {
    test("sin violaciones axe-core", async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");

      const results = await analyze(page);

      if (results.violations.length > 0) {
        const summary = results.violations
          .map(
            (v) =>
              `[${v.impact}] ${v.id}: ${v.description}\n  Nodes: ${v.nodes.map((n) => n.target.join(", ")).join(" | ")}`,
          )
          .join("\n\n");
        console.error(`Violations on ${path}:\n${summary}`);
      }

      expect(results.violations).toHaveLength(0);
    });
  });
}

test.describe("a11y WCAG 2.1 AA · buscador (diálogo)", () => {
  test("sin violaciones axe-core con resultados abiertos", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("soberania");
    await page.getByRole("option").first().waitFor();

    const results = await analyze(page);

    if (results.violations.length > 0) {
      const summary = results.violations
        .map(
          (v) =>
            `[${v.impact}] ${v.id}: ${v.description}\n  Nodes: ${v.nodes.map((n) => n.target.join(", ")).join(" | ")}`,
        )
        .join("\n\n");
      console.error(`Violations on search dialog:\n${summary}`);
    }

    expect(results.violations).toHaveLength(0);
  });
});

test.describe("a11y WCAG 2.5.3 · contacto", () => {
  for (const path of ["/", "/en"]) {
    test(`el nombre accesible incluye el texto visible en ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");

      const link = page.locator("a.fab-btn");
      await link.scrollIntoViewIfNeeded();
      const text = (await link.innerText()).replace(/\s+/g, " ").trim();
      const name = (await link.getAttribute("aria-label")) ?? "";
      expect(name.toLowerCase()).toContain(text.toLowerCase());

      const results = await analyze(page);
      const mismatch = results.violations.filter((v) => v.id === "label-content-name-mismatch");
      expect(mismatch).toHaveLength(0);
    });
  }
});

test.describe("a11y WCAG 2.5.3 · Products en /en", () => {
  test("el nombre accesible incluye el texto visible", async ({ page }) => {
    await page.goto("/en");
    await page.waitForLoadState("networkidle");

    const link = page.locator("a.site-nav__link--external");
    if (!(await link.isVisible())) {
      test.skip();
      return;
    }

    await expect(link).toHaveText(/Products/);
    const name = (await link.getAttribute("aria-label")) ?? "";
    expect(name.toLowerCase()).toContain("products");

    const results = await analyze(page);
    const mismatch = results.violations.filter((v) => v.id === "label-content-name-mismatch");
    expect(mismatch).toHaveLength(0);
  });
});
