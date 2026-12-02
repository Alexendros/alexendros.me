import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("índice móvil", () => {
  it("queda plano: el manual no pone sombra en el disclosure", () => {
    const css = readFileSync(join(process.cwd(), "app/styles/visualmanual.css"), "utf8");
    const start = css.indexOf(".toc-mobile {");
    const block = css.slice(start, css.indexOf("}", start));
    expect(start).toBeGreaterThan(-1);
    expect(block).toContain("box-shadow: none");
    expect(block).not.toContain("ax-shadow-inner-highlight");
  });
});
