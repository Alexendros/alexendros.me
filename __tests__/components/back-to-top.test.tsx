import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { BackToTop } from "@/components/back-to-top";
import { mount } from "./helpers";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.lang = "es";
});

function hoverRule(): string {
  const css = readFileSync(join(process.cwd(), "app/styles/components.css"), "utf8");
  const section = css.slice(css.indexOf("/* ── Volver arriba"), css.indexOf("/* Motion: nav link"));
  const start = section.indexOf(".back-to-top:hover {");
  const end = section.indexOf(".back-to-top:focus-visible");
  return section.slice(start, end);
}

describe("BackToTop", () => {
  it("el hover no lo eleva ni le añade sombra", () => {
    const hover = hoverRule();
    expect(hover).toContain("color: var(--primary)");
    expect(hover).not.toContain("translateY");
    expect(hover).not.toContain("translate(");
    expect(hover).not.toContain("box-shadow");
    expect(hover).not.toContain("filter");
    expect(hover).not.toContain("blur");
  });

  it("el nombre accesible coincide con el título visible", async () => {
    const { container, unmount } = await mount(<BackToTop />);
    const button = container.querySelector("button.back-to-top");
    expect(button?.getAttribute("aria-label")).toBe("Volver arriba");
    expect(button?.getAttribute("title")).toBe("Volver arriba");
    expect(button?.querySelector("svg[aria-hidden='true']")).toBeTruthy();
    unmount();
  });

  it("en inglés el nombre y el título siguen siendo Back to top", async () => {
    localStorage.setItem("ax-locale", "en");
    const { container, unmount } = await mount(<BackToTop />);
    const button = container.querySelector("button.back-to-top");
    expect(button?.getAttribute("aria-label")).toBe("Back to top");
    expect(button?.getAttribute("title")).toBe("Back to top");
    unmount();
  });
});
