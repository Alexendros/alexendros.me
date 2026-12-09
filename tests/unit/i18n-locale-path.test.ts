import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

import { pathForLocaleSwitch, withLocalePrefix } from "@/lib/i18n/locale-path";

describe("withLocalePrefix", () => {
  it("normaliza rutas relativas al árbol español", () => {
    expect(withLocalePrefix("", "opinion")).toBe("/opinion");
    expect(withLocalePrefix("", "/opinion")).toBe("/opinion");
    expect(withLocalePrefix("", "/")).toBe("/");
    expect(withLocalePrefix("", "")).toBe("/");
  });

  it("antepone /en cuando el prefijo está activo", () => {
    expect(withLocalePrefix("/en", "/opinion")).toBe("/en/opinion");
    expect(withLocalePrefix("/en", "opinion")).toBe("/en/opinion");
    expect(withLocalePrefix("/en", "/")).toBe("/en");
  });

  it("respeta enlaces externos y anclas", () => {
    expect(withLocalePrefix("/en", "https://alexendros.dev")).toBe("https://alexendros.dev");
    expect(withLocalePrefix("/en", "#biografia")).toBe("#biografia");
  });

  it("conserva el hash al prefijar", () => {
    expect(withLocalePrefix("", "/opinion#lista")).toBe("/opinion#lista");
    expect(withLocalePrefix("/en", "/opinion#lista")).toBe("/en/opinion#lista");
    expect(withLocalePrefix("/en", "/opinion#")).toBe("/en/opinion#");
  });
});

describe("pathForLocaleSwitch", () => {
  it("pasa de ES a EN conservando la ruta", () => {
    expect(pathForLocaleSwitch("/", "en")).toBe("/en");
    expect(pathForLocaleSwitch("/opinion", "en")).toBe("/en/opinion");
    expect(pathForLocaleSwitch("", "en")).toBe("/en");
  });

  it("desde un artículo ES cae en la colección EN (cuerpo sin traducir)", () => {
    expect(pathForLocaleSwitch("/opinion/soberania-digital", "en")).toBe("/en/opinion");
    expect(pathForLocaleSwitch("/opinion/soberania-digital/", "en")).toBe("/en/opinion");
  });

  it("no navega si ya está en el árbol EN", () => {
    expect(pathForLocaleSwitch("/en", "en")).toBeNull();
    expect(pathForLocaleSwitch("/en/opinion", "en")).toBeNull();
  });

  it("pasa de EN a ES eliminando el prefijo", () => {
    expect(pathForLocaleSwitch("/en", "es")).toBe("/");
    expect(pathForLocaleSwitch("/en/opinion", "es")).toBe("/opinion");
    expect(pathForLocaleSwitch("/en/opinion/soberania-digital", "es")).toBe(
      "/opinion/soberania-digital",
    );
    expect(pathForLocaleSwitch("/en/", "es")).toBe("/");
    expect(pathForLocaleSwitch("/en/opinion/", "es")).toBe("/opinion/");
  });

  it("no navega si ya está en el árbol ES", () => {
    expect(pathForLocaleSwitch("/", "es")).toBeNull();
    expect(pathForLocaleSwitch("/opinion", "es")).toBeNull();
  });

  it("colapsa barras duplicadas y evita rutas protocol-relative", () => {
    expect(pathForLocaleSwitch("//evil.example", "en")).toBe("/en/evil.example");
    expect(pathForLocaleSwitch("/en//evil.example", "es")).toBe("/evil.example");
  });
});
