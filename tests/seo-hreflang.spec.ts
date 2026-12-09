import { test, expect } from "@playwright/test";

test.describe("hreflang + /en locale tree", () => {
  test("home ES exposes es/en/x-default alternates", async ({ page }) => {
    await page.goto("/");
    const es = page.locator('link[rel="alternate"][hreflang="es"]');
    const en = page.locator('link[rel="alternate"][hreflang="en"]');
    const xd = page.locator('link[rel="alternate"][hreflang="x-default"]');
    await expect(es).toHaveAttribute("href", /https:\/\/alexendros\.me\/?$/);
    await expect(en).toHaveAttribute("href", /https:\/\/alexendros\.me\/en\/?$/);
    await expect(xd).toHaveAttribute("href", /https:\/\/alexendros\.me\/?$/);
  });

  test("/en home loads with English chrome", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("banner")).toBeVisible();
  });

  test("artículo de opinión no anuncia traducción EN (cuerpo solo en ES)", async ({ page }) => {
    await page.goto("/opinion/critica-tecnologica");
    await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
      "href",
      "https://alexendros.me/opinion/critica-tecnologica",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      "https://alexendros.me/opinion/critica-tecnologica",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://alexendros.me/opinion/critica-tecnologica",
    );
  });

  test("/en/opinion/[slug] canonicaliza al artículo ES y no se anuncia como EN", async ({
    page,
  }) => {
    await page.goto("/en/opinion/critica-tecnologica");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://alexendros.me/opinion/critica-tecnologica",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(0);
  });

  test("locale toggle navigates to /en counterpart", async ({ page }, testInfo) => {
    // Desktop nav chrome: LocaleToggle stays visible; mobile-sm packs it with hamburger.
    test.skip(
      testInfo.project.name === "mobile-sm",
      "Locale toggle is not reliably clickable in the mobile-sm chrome",
    );
    await page.goto("/opinion");
    await page.getByRole("button", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en\/opinion\/?$/);
  });

  test("desde un artículo el toggle lleva a la colección EN", async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === "mobile-sm",
      "Locale toggle is not reliably clickable in the mobile-sm chrome",
    );
    await page.goto("/opinion/soberania-digital");
    await page.getByRole("button", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en\/opinion\/?$/);
  });
});
