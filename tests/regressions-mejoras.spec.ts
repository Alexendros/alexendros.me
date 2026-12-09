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

test.describe("búsqueda", () => {
  test("/search?q=soberania encuentra resultados aunque falte la tilde", async ({ page }) => {
    await page.goto("/search?q=soberania");
    await page.waitForLoadState("networkidle");

    await expect(page.locator(".search-page__row")).toHaveCount(3);
    await expect(page.locator(".search-page__status")).toContainText("3 resultado(s)");
    await expect(page.locator(".search-page__row mark").first()).toBeVisible();
  });
});

test.describe("idioma del contenido", () => {
  test("/en/opinion declara el cuerpo editorial en español", async ({ page }) => {
    await page.goto("/en/opinion/soberania-digital");
    await page.waitForLoadState("networkidle");

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("#article-main")).toHaveAttribute("lang", "es");

    const jsonLd = await page.locator("#article-json-ld").innerText();
    expect(JSON.parse(jsonLd).inLanguage).toBe("es");
    expect(JSON.parse(jsonLd).url).toContain("/en/opinion/soberania-digital");
  });
});
