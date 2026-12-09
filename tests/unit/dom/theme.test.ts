import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ThemeValue } from "@/lib/theme-storage";
import { isTheme, THEME_KEY, themeStorage, VALID_THEMES } from "@/lib/theme-storage";
import { clearThemeCookie, readThemeCookie, writeThemeCookie } from "@/lib/theme-cookie";
import { prePaintScriptString } from "@/lib/theme-pre-paint";
import {
  applyMotionPref,
  isMotionPref,
  MOTION_EVENT,
  MOTION_KEY,
  motionAllowed,
  readMotionPref,
  writeMotionPref,
} from "@/lib/motion";

function clearCookies(): void {
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim();
    if (name) document.cookie = `${name}=; Path=/; Max-Age=0`;
  }
}

function captureCookieWrites(): string[] {
  const writes: string[] = [];
  Object.defineProperty(document, "cookie", {
    configurable: true,
    get: () => "",
    set: (value: string) => {
      writes.push(String(value));
    },
  });
  return writes;
}

function resetHtml(): void {
  document.documentElement.className = "";
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.removeAttribute("data-theme-choice");
  document.documentElement.removeAttribute("data-reduce");
}

function stubMatchMedia(options: { light: boolean; reduce: boolean }): void {
  vi.stubGlobal("matchMedia", (query: string): MediaQueryList => ({
    matches: query.includes("prefers-color-scheme: light")
      ? options.light
      : query.includes("prefers-reduced-motion: reduce")
        ? options.reduce
        : false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
}

beforeEach(() => {
  localStorage.clear();
  clearCookies();
  resetHtml();
});

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "cookie");
  vi.restoreAllMocks();
});

describe("theme-storage", () => {
  it("expone los temas válidos", () => {
    expect([...VALID_THEMES]).toEqual(["light", "dark", "system"]);
    expect(isTheme("dark")).toBe(true);
    expect(isTheme("blue")).toBe(false);
  });

  it("devuelve null cuando no hay preferencia guardada", async () => {
    await expect(themeStorage.get()).resolves.toBeNull();
  });

  it("persiste y recupera un tema válido", async () => {
    await themeStorage.set("dark");
    await expect(themeStorage.get()).resolves.toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
  });

  it("ignora valores no válidos al escribir y al leer", async () => {
    await themeStorage.set("blue" as ThemeValue);
    expect(localStorage.getItem(THEME_KEY)).toBeNull();

    localStorage.setItem(THEME_KEY, "blue");
    await expect(themeStorage.get()).resolves.toBeNull();
  });

  it("no rompe si localStorage lanza al leer o escribir", async () => {
    vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new Error("storage bloqueado");
    });
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });

    await expect(themeStorage.get()).resolves.toBeNull();
    await expect(themeStorage.set("light")).resolves.toBeUndefined();
  });
});

describe("theme-cookie", () => {
  it("devuelve null sin cookies de tema", () => {
    expect(readThemeCookie()).toBeNull();
  });

  it("serializa y recupera tema + reducción de movimiento", () => {
    writeThemeCookie({ theme: "dark", reduce: true });

    expect(document.cookie).toContain("ax-th=dark");
    expect(document.cookie).toContain("ax-rd=1");
    expect(readThemeCookie()).toEqual({ theme: "dark", reduce: true });
  });

  it("emite atributos Path, SameSite y Max-Age", () => {
    const writes = captureCookieWrites();

    writeThemeCookie({ theme: "dark", reduce: false });

    expect(writes).toHaveLength(2);
    expect(writes[0]).toContain("ax-th=dark");
    expect(writes[0]).toContain("Path=/");
    expect(writes[0]).toContain("SameSite=Strict");
    expect(writes[0]).toContain("Max-Age=31536000");
    expect(writes[1]).toContain("ax-rd=0");
  });

  it("recupera tema light con reduce desactivado", () => {
    writeThemeCookie({ theme: "light", reduce: false });

    expect(readThemeCookie()).toEqual({ theme: "light", reduce: false });
  });

  it("deduce sistema si solo existe la cookie de reducción", () => {
    document.cookie = "ax-rd=1; Path=/";

    expect(readThemeCookie()).toEqual({ theme: "system", reduce: true });
  });

  it("ignora cookies de tema no válidas", () => {
    document.cookie = "ax-th=blue; Path=/";
    document.cookie = "ax-rd=0; Path=/";

    expect(readThemeCookie()).toBeNull();
  });

  it("también deduce sistema cuando el tema no es válido pero reduce está activo", () => {
    document.cookie = "ax-th=blue; Path=/";
    document.cookie = "ax-rd=1; Path=/";

    expect(readThemeCookie()).toEqual({ theme: "system", reduce: true });
  });

  it("limpia ambas cookies", () => {
    writeThemeCookie({ theme: "dark", reduce: true });
    clearThemeCookie();

    expect(readThemeCookie()).toBeNull();
  });

  it("añade Secure cuando el contexto es https", () => {
    const original = window.location.href;
    const happyWindow = window as unknown as { happyDOM: { setURL(url: string): void } };
    happyWindow.happyDOM.setURL("https://example.test/");
    const writes = captureCookieWrites();

    writeThemeCookie({ theme: "light", reduce: false });

    expect(writes[0]).toContain("Secure");

    happyWindow.happyDOM.setURL(original);
  });

  it("es inerte sin document (SSR)", () => {
    vi.stubGlobal("document", undefined);

    expect(readThemeCookie()).toBeNull();
    expect(() => writeThemeCookie({ theme: "dark", reduce: true })).not.toThrow();
    expect(() => clearThemeCookie()).not.toThrow();
  });
});

describe("theme-pre-paint", () => {
  it("genera un script pequeño con la cadena cookie → localStorage → sistema", () => {
    const script = prePaintScriptString();

    expect(script).toContain("ax-th");
    expect(script).toContain("ax-rd");
    expect(script).toContain(THEME_KEY);
    expect(script).toContain("document.documentElement.classList.add");
    expect(script).toContain("prefers-color-scheme: light");
    expect(script).toContain("prefers-reduced-motion: reduce");
    expect(script).not.toContain("console.");
  });

  it("aplica el tema de la cookie antes del primer paint", () => {
    document.cookie = "ax-th=light; Path=/";
    document.cookie = "ax-rd=1; Path=/";
    stubMatchMedia({ light: false, reduce: false });

    new Function(prePaintScriptString())();

    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-theme-choice")).toBe("light");
    expect(document.documentElement.getAttribute("data-reduce")).toBe("true");
  });

  it("usa localStorage cuando no hay cookie de tema", () => {
    localStorage.setItem(THEME_KEY, "dark");
    stubMatchMedia({ light: true, reduce: false });

    new Function(prePaintScriptString())();

    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme-choice")).toBe("dark");
    expect(document.documentElement.hasAttribute("data-reduce")).toBe(false);
  });

  it("cae al sistema y respeta reduced-motion", () => {
    stubMatchMedia({ light: true, reduce: true });

    new Function(prePaintScriptString())();

    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-theme-choice")).toBe("system");
    expect(document.documentElement.getAttribute("data-reduce")).toBe("true");
  });

  it("ignora valores no válidos en localStorage y resuelve por sistema", () => {
    localStorage.setItem(THEME_KEY, "system");
    stubMatchMedia({ light: false, reduce: false });

    new Function(prePaintScriptString())();

    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme-choice")).toBe("system");
    expect(document.documentElement.hasAttribute("data-reduce")).toBe(false);
  });
});

describe("motion", () => {
  it("valida las preferencias", () => {
    expect(isMotionPref("auto")).toBe(true);
    expect(isMotionPref("off")).toBe(true);
    expect(isMotionPref("on")).toBe(true);
    expect(isMotionPref("sometimes")).toBe(false);
    expect(isMotionPref(null)).toBe(false);
  });

  it("lee auto por defecto y descarta valores inválidos", () => {
    expect(readMotionPref()).toBe("auto");

    localStorage.setItem(MOTION_KEY, "invalid");
    expect(readMotionPref()).toBe("auto");
  });

  it("escribe y borra la preferencia", () => {
    writeMotionPref("off");
    expect(localStorage.getItem(MOTION_KEY)).toBe("off");
    expect(readMotionPref()).toBe("off");

    writeMotionPref("auto");
    expect(localStorage.getItem(MOTION_KEY)).toBeNull();
    expect(readMotionPref()).toBe("auto");
  });

  it("no rompe si localStorage lanza", () => {
    vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });

    expect(readMotionPref()).toBe("auto");
    expect(() => writeMotionPref("on")).not.toThrow();
  });

  it("aplica data-motion y emite el evento", () => {
    const listener = vi.fn();
    window.addEventListener(MOTION_EVENT, listener);

    applyMotionPref("off");
    expect(document.documentElement.getAttribute("data-motion")).toBe("off");
    expect(listener).toHaveBeenCalledTimes(1);

    applyMotionPref("auto");
    expect(document.documentElement.hasAttribute("data-motion")).toBe(false);

    window.removeEventListener(MOTION_EVENT, listener);
  });

  it("decide si se permite movimiento con prioridad explícita > sistema > data-reduce", () => {
    expect(motionAllowed({ attr: "off", systemReduce: false, dataReduce: false })).toBe(false);
    expect(motionAllowed({ attr: "on", systemReduce: true, dataReduce: true })).toBe(true);
    expect(motionAllowed({ attr: null, systemReduce: true, dataReduce: false })).toBe(false);
    expect(motionAllowed({ attr: null, systemReduce: false, dataReduce: true })).toBe(false);
    expect(motionAllowed({ attr: "auto", systemReduce: false, dataReduce: false })).toBe(true);
  });
});
