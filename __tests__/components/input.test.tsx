import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Input } from "@/components/ui/input";

function htmlOf(node: React.ReactNode): string {
  return renderToStaticMarkup(<>{node}</>);
}

describe("Input", () => {
  // Contraste de tokens verificado en __tests__/lib/contrast.test.ts.
  // axe/playwright no está disponible a nivel unitario para un primitivo no montado
  // en página; la verificación a11y real se delega al job a11y existente (tests/a11y.spec.ts)
  // y no se ha bajado el listón de C3.
  it("renderiza un <input> con data-slot='input'", () => {
    const html = htmlOf(<Input placeholder="Buscar" />);
    expect(html).toContain("<input");
    expect(html).toContain('data-slot="input"');
    expect(html).toContain('placeholder="Buscar"');
  });

  it("consume tokens del manual, sin filete interior ni colores sueltos", () => {
    const html = htmlOf(<Input />);
    expect(html).toContain("ds-input");
    expect(html).toContain("var(--ds-input)");
    expect(html).toContain("var(--ds-background)");
    expect(html).toContain("var(--ds-foreground)");
    expect(html).toContain("var(--ds-radius)");
    expect(html).toContain("var(--ds-ring)");
    expect(html).not.toContain("ax-shadow-inner-highlight");
    expect(html).not.toContain("ax-ring-focus");
    expect(html).not.toMatch(/oklch\(/);
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,6}/);
  });

  it("incluye el outline de foco de 2 px", () => {
    const html = htmlOf(<Input />);
    expect(html).toContain("focus-visible:outline-2");
    expect(html).toContain("focus-visible:outline-offset-2");
    expect(html).toContain("focus-visible:[outline-color:var(--ds-ring)]");
    expect(html).not.toContain("outline-none");
  });

  it("estado disabled: atributo y clases consistentes", () => {
    const html = htmlOf(<Input disabled />);
    expect(html).toContain("disabled");
    expect(html).toContain("disabled:opacity-50");
    expect(html).toContain("disabled:cursor-not-allowed");
    expect(html).toContain("disabled:pointer-events-none");
  });

  it("estado inválido usa el token de peligro para el borde", () => {
    const html = htmlOf(<Input aria-invalid="true" />);
    expect(html).toContain("aria-invalid:border-[var(--ds-danger)]");
  });

  it("soporta type y es elemento nativo (teclado/accesibilidad nativos)", () => {
    const html = htmlOf(<Input type="search" />);
    expect(html).toContain('type="search"');
    expect(html).toContain("<input");
  });

  it("permite sobrescribir className sin perder clases base", () => {
    const html = htmlOf(<Input className="max-w-xs" />);
    expect(html).toContain("max-w-xs");
    expect(html).toContain("focus-visible:outline-2");
    expect(html).toContain("var(--ds-ring)");
  });

  it("variante size sm reduce la altura", () => {
    const html = htmlOf(<Input size="sm" />);
    expect(html).toContain("h-9");
    expect(html).not.toContain("h-11");
  });

  it("inputVariants es exportable y produce clases base", async () => {
    const { inputVariants } = await import("@/components/ui/input");
    const classes = inputVariants({ size: "default" });
    expect(classes).toContain("var(--ds-input)");
    expect(classes).toContain("focus-visible:outline-2");
    expect(classes).toContain("var(--ds-ring)");
    expect(classes).not.toContain("ax-ring-focus");
  });
});
