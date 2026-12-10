import { test, expect } from "@playwright/test";

test.describe("Buscador: patrón combobox/listbox", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("el campo es un combobox que controla una listbox de opciones", async ({ page }) => {
    const input = page.getByRole("combobox");
    await expect(input).toHaveAttribute("aria-expanded", "false");

    await input.fill("soberania");
    await expect(input).toHaveAttribute("aria-expanded", "true");

    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();

    const controls = await input.getAttribute("aria-controls");
    expect(controls).toBeTruthy();
    await expect(page.locator(`#${controls}`)).toHaveAttribute("role", "listbox");

    const options = listbox.getByRole("option");
    await expect(options).toHaveCount(3);
    await expect(options.first()).toHaveAttribute("aria-selected", "true");
    const firstId = (await options.first().getAttribute("id")) ?? "";
    expect(firstId).toBeTruthy();
    await expect(input).toHaveAttribute("aria-activedescendant", firstId);
  });

  test("las flechas mueven la opción activa y Enter navega", async ({ page }) => {
    await page.getByRole("combobox").fill("soberania");
    const options = page.getByRole("listbox").getByRole("option");
    await expect(options).toHaveCount(3);

    await page.getByRole("combobox").press("ArrowDown");
    await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("combobox")).toHaveAttribute(
      "aria-activedescendant",
      (await options.nth(1).getAttribute("id")) ?? "",
    );

    await page.getByRole("combobox").press("Enter");
    await expect(page).toHaveURL(/\/opinion\//);
  });

  test("el estado se anuncia en una sola live region", async ({ page }) => {
    await page.getByRole("combobox").fill("soberania");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("status")).toContainText("3 resultado(s)");
    await expect(page.locator('[role="listbox"] [aria-live]')).toHaveCount(0);
  });

  test("Escape cierra el diálogo", async ({ page }) => {
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});
