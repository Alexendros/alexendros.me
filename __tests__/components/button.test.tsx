import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("el principal es ds-button y no lleva el barrido", () => {
    const html = renderToStaticMarkup(<Button>Escríbeme</Button>);
    expect(html).toContain("ds-button");
    expect(html).toContain("Escríbeme");
    expect(html).not.toContain("btn-sheen");
  });

  it("el contorno no es el principal", () => {
    const html = renderToStaticMarkup(<Button variant="outline">Conóceme</Button>);
    expect(html).toContain("ds-button--outline");
    expect(html).toContain("Conóceme");
  });

  it("la hoja apaga halo y aplastado, y el barrido ya no existe", () => {
    const css = readFileSync(join(process.cwd(), "app/styles/visualmanual.css"), "utf8");
    const components = readFileSync(join(process.cwd(), "app/styles/components.css"), "utf8");
    const start = css.indexOf('[data-slot="button"].ds-button:hover');
    const block = css.slice(start, css.indexOf(".ds-button--icon"));
    expect(block).toContain("box-shadow: none");
    expect(block).toContain("transform: none");
    expect(block).toContain("border-color: var(--ds-border)");
    expect(css).not.toContain("btn-sheen");
    expect(components).not.toContain("btn-sheen");
    expect(components).not.toContain("btn-arrow");
  });
});
