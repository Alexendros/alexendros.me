import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = [
  { name: "home", path: "/" },
  { name: "home (en)", path: "/en" },
  { name: "opinion", path: "/opinion" },
  { name: "opinion (en)", path: "/en/opinion" },
  { name: "artículo: crítica tecnológica", path: "/opinion/critica-tecnologica" },
  { name: "artículo: manifiesto", path: "/opinion/manifiesto-eligete-a-ti" },
  { name: "artículo: soberanía digital", path: "/opinion/soberania-digital" },
  { name: "artículo: escape del feudo", path: "/opinion/escape-del-feudo-algoritmico" },
  { name: "artículo: protocolos", path: "/opinion/protocolos-vs-plataformas" },
  { name: "artículo (en): crítica tecnológica", path: "/en/opinion/critica-tecnologica" },
  { name: "artículo (en): manifiesto", path: "/en/opinion/manifiesto-eligete-a-ti" },
  { name: "artículo (en): soberanía digital", path: "/en/opinion/soberania-digital" },
  { name: "artículo (en): escape del feudo", path: "/en/opinion/escape-del-feudo-algoritmico" },
  { name: "artículo (en): protocolos", path: "/en/opinion/protocolos-vs-plataformas" },
  { name: "tags", path: "/tags" },
  { name: "tags (en)", path: "/en/tags" },
  { name: "buscar", path: "/search" },
  { name: "tag: Alexendros", path: "/tags/alexendros" },
  { name: "tag: Alexendros (en)", path: "/en/tags/alexendros" },
  { name: "legal: aviso legal", path: "/legal/aviso-legal" },
  { name: "legal: privacidad", path: "/legal/privacidad" },
  { name: "legal: cookies", path: "/legal/cookies" },
  { name: "legal: licencia", path: "/legal/licencia" },
  { name: "legal (en): aviso legal", path: "/en/legal/aviso-legal" },
  { name: "legal (en): privacidad", path: "/en/legal/privacidad" },
  { name: "legal (en): cookies", path: "/en/legal/cookies" },
  { name: "legal (en): licencia", path: "/en/legal/licencia" },
  { name: "error 404", path: "/nonexistent-page" },
];

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "summary",
  "[role='button']",
  "[role='link']",
  "[role='tab']",
  "[role='menuitem']",
].join(", ");

async function axe(page: Page) {
  return new AxeBuilder({ page })
    .options({ rules: { "label-content-name-mismatch": { enabled: true } } })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
    .analyze();
}

async function smallTargets(page: Page): Promise<string[]> {
  const locator = page.locator(INTERACTIVE_SELECTOR);
  const count = await locator.count();
  const failures: string[] = [];

  for (let index = 0; index < count; index += 1) {
    const element = locator.nth(index);
    // Visually hidden targets (skip link before focus, collapsed sheets) are out
    // of scope: 2.5.8 applies to targets rendered on screen.
    if (!(await element.isVisible())) continue;
    const box = await element.boundingBox();
    if (!box) continue;

    // WCAG 2.5.8 inline exception: targets embedded in a sentence are sized by
    // the surrounding line-height and cannot be enlarged without breaking copy.
    const display = await element.evaluate((node) => getComputedStyle(node).display);
    if (display === "inline") continue;

    if (box.width < 24 || box.height < 24) {
      const label = (await element.evaluate((node) => {
        const html = node as HTMLElement;
        return (
          html.getAttribute("aria-label") ??
          html.textContent?.trim().slice(0, 40) ??
          html.tagName.toLowerCase()
        );
      })) as string;
      failures.push(
        `${label || "<sin texto>"} (${Math.round(box.width)}×${Math.round(box.height)}px)`,
      );
    }
  }

  return failures;
}

for (const { name, path } of pages) {
  test.describe(`WCAG 2.2 AA · ${name}`, () => {
    test("sin violaciones axe-core (tags WCAG 2.2)", async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");

      const results = await axe(page);

      if (results.violations.length > 0) {
        const summary = results.violations
          .map(
            (violation) =>
              `[${violation.impact}] ${violation.id}: ${violation.description}\n  Nodes: ${violation.nodes
                .map((node) => node.target.join(", "))
                .join(" | ")}`,
          )
          .join("\n\n");
        console.error(`Violations on ${path}:\n${summary}`);
      }

      expect(results.violations).toHaveLength(0);
    });

    test("2.5.8 tamaño de objetivo ≥ 24×24 px", async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");

      const failures = await smallTargets(page);
      expect(failures, `Objetivos menores de 24×24 px en ${path}`).toEqual([]);
    });
  });
}

test.describe("WCAG 2.2 AA · reflow 1.4.10", () => {
  test("sin scroll horizontal a 320 px en todas las rutas canónicas", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const overflows: string[] = [];

    for (const { path } of pages) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth > window.innerWidth + 1;
      });
      if (overflow) overflows.push(path);
    }

    expect(overflows, "Rutas con scroll horizontal a 320 px").toEqual([]);
  });
});
