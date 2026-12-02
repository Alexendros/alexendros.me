import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("índice móvil", () => {
  it("queda plano: sin sombra en el disclosure del producto", () => {
    const product = readFileSync(join(process.cwd(), "app/styles/components.css"), "utf8");
    const start = product.indexOf(".toc-mobile {");
    expect(start).toBeGreaterThan(-1);
    const block = product.slice(start, product.indexOf("}", start));
    expect(block).not.toContain("box-shadow");
    expect(block).not.toContain("ax-shadow-inner-highlight");

    const visualmanual = readFileSync(join(process.cwd(), "app/styles/visualmanual.css"), "utf8");
    expect(visualmanual).not.toContain(".toc-mobile");
  });
});
