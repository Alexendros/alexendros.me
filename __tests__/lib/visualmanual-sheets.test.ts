import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(process.cwd(), "public/visualmanual/v0.2.0");

function sha384(name: string): string {
  const bytes = readFileSync(join(root, name));
  return `sha384-${createHash("sha384").update(bytes).digest("base64")}`;
}

describe("hojas VisualManual v0.2.0", () => {
  const sri = JSON.parse(readFileSync(join(root, "sri.json"), "utf8")) as Record<string, string>;
  const layout = readFileSync(join(process.cwd(), "app/layout.tsx"), "utf8");

  it("tokens.css y components.css coinciden con el SRI publicado", () => {
    expect(sha384("tokens.css")).toBe(sri["tokens.css"]);
    expect(sha384("components.css")).toBe(sri["components.css"]);
    expect(sri["tokens.css"]).toBe(
      "sha384-pJ6BOCLay6MsGPhgyVoFre2UYxbcssEQlfHrF01jlPjfsd77anC82bNdmTx+IbfC",
    );
    expect(sri["components.css"]).toBe(
      "sha384-mAh+imvvBXcDlHQMEM4WS460CEAPJomTjJwIB1VlDgSbvsTcU7hyMbQ6wqW13Flv",
    );
  });

  it("el layout enlaza esas hojas y no activa data-accent", () => {
    expect(layout).toContain('href="/visualmanual/v0.2.0/tokens.css"');
    expect(layout).toContain('href="/visualmanual/v0.2.0/components.css"');
    expect(layout).not.toContain("data-accent");
  });

  it("el velo de la hoja es el scrim del manual, sin desenfoque", () => {
    const sheet = readFileSync(join(process.cwd(), "components/ui/sheet.tsx"), "utf8");
    const css = readFileSync(join(process.cwd(), "app/styles/visualmanual.css"), "utf8");
    expect(sheet).not.toContain("backdrop-blur");
    expect(sheet).not.toContain("color-mix(in_oklab,var(--background)_60%");
    expect(sheet).toContain("[background:var(--ds-scrim)]");
    expect(css).toContain('[data-slot="sheet-overlay"]');
    expect(css).toContain("background: var(--ds-scrim)");
    expect(css).toContain("backdrop-filter: none");
    expect(css).toContain("-webkit-backdrop-filter: none");
  });
});
