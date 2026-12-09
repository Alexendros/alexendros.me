import { test, expect } from "@playwright/test";

test.describe("modo lectura", () => {
  test("se desactiva al volver al listado y devuelve la navegación", async ({ page }) => {
    await page.goto("/opinion/soberania-digital");
    await page.waitForLoadState("networkidle");

    const toggle = page.locator(".reader-toggle");
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-reader", "on");
    await expect(page.locator(".site-nav")).toBeHidden();

    await page.locator('.article-nav a[href="/opinion"]').click();
    await page.waitForURL("**/opinion");
    await expect(page.locator(".site-nav")).toBeVisible();
    await expect(page.locator("html")).not.toHaveAttribute("data-reader", "on");
  });
});

test.describe("cambio de idioma", () => {
  test("/en → ES deja la página en español y con lang correcto", async ({ page }) => {
    await page.goto("/en");
    await page.waitForLoadState("networkidle");

    await page.locator('button[lang="es"]').click();
    await page.waitForURL("**/");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator(".site-nav__links")).toContainText("Opinión");
  });

  test("/search cambia a /en/search sin 404", async ({ page }) => {
    await page.goto("/search");
    await page.waitForLoadState("networkidle");

    await page.locator('button[lang="en"]').click();
    await page.waitForURL("**/en/search");
    await expect(page.locator("h1")).toContainText("Search");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
});
