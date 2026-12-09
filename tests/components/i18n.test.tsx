import { describe, expect, it } from "vitest";
import type { ReactElement } from "react";
import { useI18n } from "@/lib/i18n";
import { renderWithI18n } from "./render";

function Probe(): ReactElement {
  const { locale, t, tArray } = useI18n();
  return (
    <dl data-locale={locale}>
      <dd data-key="opinion">{t("nav.opinion")}</dd>
      <dd data-key="missing">{t("no.existe")}</dd>
      <dd data-key="object">{t("nav")}</dd>
      <dd data-key="array">{tArray("antiMonetization.chips").join("|")}</dd>
      <dd data-key="not-array">{tArray("nav.opinion").length}</dd>
    </dl>
  );
}

describe("resolución de diccionarios i18n", () => {
  it("resuelve claves anidadas en español", () => {
    const html = renderWithI18n(<Probe />);

    expect(html).toContain('data-locale="es"');
    expect(html).toContain(">Opinión<");
    expect(html).toContain("0 anuncios|0 afiliados|0 ventas");
  });

  it("resuelve las mismas claves en inglés", () => {
    const html = renderWithI18n(<Probe />, "en");

    expect(html).toContain('data-locale="en"');
    expect(html).toContain(">Opinion<");
    expect(html).toContain("0 ads|0 affiliates|0 sales");
  });

  it("devuelve la propia ruta cuando la clave falta o no es string", () => {
    const html = renderWithI18n(<Probe />);

    expect(html).toContain(">no.existe<");
    expect(html).toContain(">nav<");
  });

  it("tArray devuelve [] cuando la clave no es un array", () => {
    const html = renderWithI18n(<Probe />);
    expect(html).toContain('data-key="not-array">0<');
  });

  it("usa español como locale por defecto en SSR", () => {
    expect(renderWithI18n(<Probe />)).toContain('data-locale="es"');
  });
});
