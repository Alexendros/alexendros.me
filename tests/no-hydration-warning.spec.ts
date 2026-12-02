import { test, expect, type ConsoleMessage } from "@playwright/test";

/**
 * Regeneration guard for the `<html suppressHydrationWarning>` attribute
 * on app/layout.tsx. If a future contributor removes it thinking it's
 * redundant, the inline pre-paint script (lib/theme-pre-paint.ts) will
 * mutate `<html>` (class + data-theme) BEFORE React hydrates and React
 * will emit a hydration warning into the console. This test catches
 * that — and any other hydration/server/client-text mismatches — under
 * a stress of 10 rapid theme-segment presses in well under 1 second.
 *
 * The regex is intentionally tight (does NOT match the broader
 * `/hydrat|server|client/i` from the original brief because that broad
 * pattern collides with legitimate Vercel Analytics init messages and
 * Next.js dev-mode output, causing flake).
 *
 * COUPLING SCOPE:
 * - This test ONLY guards `<html suppressHydrationWarning>` against
 *   removal that would surface a hydration warning during the
 *   React reconciliation phase.
 * - It does NOT detect whether `lib/theme-pre-paint.ts` actually
 *   mutates `<html>` before hydration (that module wraps the IIFE
 *   body in a silent try/catch; if it ever stops mutating, no warning
 *   fires, and this test passes regardless of suppressHydrationWarning).
 *   That second pillar would need a dedicated unit test of
 *   `lib/theme-pre-paint.ts` if the unit suite is ever restored.
 * - The theme segment is three pressed buttons. Popover UX is out of
 *   scope here.
 */

const HYDRATION_REGEX = /(hydration|did not match|Text content does not match|server HTML)/i;

test.describe("no-hydration-warning · regression guard", () => {
  // Force desktop viewport across all 3 projects (desktop, tablet,
  // mobile-sm): the regression we guard against is independent of
  // device size — the pre-paint script + hydration warning logic
  // fires identically at any viewport once `<html>` is rendered.
  // The trade-off is 3× wall-clock in CI (one webServer spin per
  // project) for the same payload, but each run is sub-second.
  test.use({ viewport: { width: 1440, height: 900 } });

  test("10 rapid theme toggles emit zero hydration/server/client warnings", async ({ page }) => {
    // Pre-dismiss the anti-monetization banner BEFORE the page mounts.
    // The banner sits at the top of the viewport with `position: fixed`
    // and high z-index, so without this addInitScript the trigger
    // button would receive click-interception errors from Playwright.
    // (Pattern lifted from tests/landing.spec.ts.)
    await page.addInitScript(() => {
      localStorage.setItem("anti-monetization-dismissed", "true");
    });

    const errors: string[] = [];

    page.on("console", (msg: ConsoleMessage) => {
      const type = msg.type();
      if ((type === "warning" || type === "error") && HYDRATION_REGEX.test(msg.text())) {
        const loc = msg.location();
        errors.push(`[${type}] ${msg.text()} @ ${loc.url}:${loc.lineNumber}`);
      }
    });

    page.on("pageerror", (err: Error) => {
      if (HYDRATION_REGEX.test(err.message)) {
        errors.push(`[pageerror] ${err.message}`);
      }
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // First paint + React steady-state: the inline pre-paint script
    // wrote data-theme synchronously; the theme-provider useEffect
    // converged on the same value. `<html>` now has the attribute
    // either way.
    await expect(page.locator("html")).toHaveAttribute("data-theme", /dark|light/);

    const choices = page.locator('.segment[aria-label="Tema"] button');
    await expect(choices).toHaveCount(3);

    // Stress: 10 rapid presses across Claro / Oscuro / Sistema.
    // The segment is always visible, so there is no popover to wait on.
    for (let i = 0; i < 10; i++) {
      await choices.nth(i % 3).click();
    }

    await page.waitForTimeout(500);

    expect(
      errors,
      `Hydration/server/client warnings detected during theme toggle stress:\n${errors.join("\n")}`,
    ).toHaveLength(0);
  });
});
