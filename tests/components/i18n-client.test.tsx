import { act, createElement } from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider, useI18n } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

const LOCALE_KEY = "ax-locale";

function Probe(): ReactElement {
  const { locale, t, setLocale } = useI18n();
  return createElement(
    "div",
    null,
    createElement("span", { "data-testid": "locale" }, locale),
    createElement("span", { "data-testid": "label" }, t("nav.opinion")),
    createElement("button", { "data-testid": "set-en", onClick: () => setLocale("en") }, "en"),
    createElement("button", { "data-testid": "set-es", onClick: () => setLocale("es") }, "es"),
    createElement(
      "button",
      {
        "data-testid": "set-invalid",
        onClick: () => setLocale("fr" as unknown as Locale),
      },
      "fr",
    ),
  );
}

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot> | null = null;

const happyWindow = window as unknown as { happyDOM: { setURL(url: string): void } };

async function mount(): Promise<void> {
  await act(async () => {
    root?.render(createElement(I18nProvider, null, createElement(Probe)));
  });
}

async function click(testId: string): Promise<void> {
  const button = container.querySelector<HTMLButtonElement>(`[data-testid="${testId}"]`);
  if (!button) throw new Error(`Falta el botón ${testId}`);
  await act(async () => {
    button.click();
  });
}

function text(testId: string): string {
  return container.querySelector(`[data-testid="${testId}"]`)?.textContent ?? "";
}

beforeEach(() => {
  document.documentElement.lang = "es";
  localStorage.clear();
  happyWindow.happyDOM.setURL("http://localhost:3000/");
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  if (root) {
    act(() => root?.unmount());
    root = null;
  }
  document.body.innerHTML = "";
  document.documentElement.lang = "es";
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("I18nProvider en cliente", () => {
  it("parte de español y cambia a inglés persistiendo la elección", async () => {
    await mount();

    expect(text("locale")).toBe("es");
    expect(text("label")).toBe("Opinión");

    await click("set-en");

    expect(text("locale")).toBe("en");
    expect(text("label")).toBe("Opinion");
    expect(localStorage.getItem(LOCALE_KEY)).toBe("en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("vuelve a español desde inglés", async () => {
    localStorage.setItem(LOCALE_KEY, "en");
    await mount();
    expect(text("locale")).toBe("en");

    await click("set-es");

    expect(text("locale")).toBe("es");
    expect(text("label")).toBe("Opinión");
    expect(localStorage.getItem(LOCALE_KEY)).toBe("es");
  });

  it("ignora una preferencia guardada no válida", async () => {
    localStorage.setItem(LOCALE_KEY, "de");
    await mount();

    expect(text("locale")).toBe("es");
  });

  it("cae al lang del documento cuando no hay preferencia ni prefijo", async () => {
    document.documentElement.lang = "en";
    await mount();

    expect(text("locale")).toBe("en");
  });

  it("prioriza el prefijo /en de la URL sobre localStorage", async () => {
    happyWindow.happyDOM.setURL("http://localhost:3000/en/opinion");
    localStorage.setItem(LOCALE_KEY, "es");
    await mount();

    expect(text("locale")).toBe("en");
  });

  it("ignora locales no soportados al cambiar", async () => {
    await mount();
    await click("set-invalid");

    expect(text("locale")).toBe("es");
  });

  it("sobrevive a localStorage bloqueado al leer y al escribir", async () => {
    document.documentElement.lang = "en";
    vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });

    await mount();
    expect(text("locale")).toBe("en");

    await click("set-es");
    expect(text("locale")).toBe("es");
  });

  it("se actualiza al recibir un evento storage de otra pestaña", async () => {
    await mount();
    expect(text("locale")).toBe("es");

    localStorage.setItem(LOCALE_KEY, "en");
    await act(async () => {
      window.dispatchEvent(new StorageEvent("storage", { key: LOCALE_KEY }));
    });

    expect(text("locale")).toBe("en");
  });

  it("acepta forcedLocale incluso en cliente", async () => {
    await act(async () => {
      root?.render(
        createElement(I18nProvider, {
          forcedLocale: "en",
          children: createElement(Probe),
        }),
      );
    });

    expect(text("locale")).toBe("en");
    expect(text("label")).toBe("Opinion");
  });
});
