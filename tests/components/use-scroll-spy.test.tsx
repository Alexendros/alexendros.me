import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useScrollSpy } from "@/lib/hooks/useScrollSpy";

type ObserverCallback = ConstructorParameters<typeof IntersectionObserver>[0];

let callback: ObserverCallback = () => {};
const observe = vi.fn();
const disconnect = vi.fn();

class FakeIntersectionObserver {
  constructor(cb: ObserverCallback) {
    callback = cb;
  }

  observe = observe;
  disconnect = disconnect;
  unobserve = vi.fn();
  takeRecords = (): IntersectionObserverEntry[] => [];
  root = null;
  rootMargin = "";
  thresholds: number[] = [];
}

function Probe({ ids }: { ids: string[] }) {
  const active = useScrollSpy(ids);
  return createElement("output", null, active);
}

function entry(
  id: string,
  isIntersecting: boolean,
  intersectionRatio: number,
): IntersectionObserverEntry {
  return {
    target: { id } as Element,
    isIntersecting,
    intersectionRatio,
  } as IntersectionObserverEntry;
}

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot> | null = null;

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  document.body.innerHTML = '<div id="a"></div><div id="b"></div>';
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
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("useScrollSpy", () => {
  it("observa solo las secciones presentes y devuelve la más visible", async () => {
    await act(async () => {
      root?.render(createElement(Probe, { ids: ["a", "b", "missing"] }));
    });

    expect(observe).toHaveBeenCalledTimes(2);
    expect(container.textContent).toBe("");

    await act(async () => {
      callback([entry("a", true, 0.3), entry("b", true, 0.9)], {} as IntersectionObserver);
    });
    expect(container.textContent).toBe("#b");

    await act(async () => {
      callback([entry("b", false, 0), entry("a", true, 0.5)], {} as IntersectionObserver);
    });
    expect(container.textContent).toBe("#a");
  });

  it("conserva la última sección activa cuando ninguna intersecta", async () => {
    await act(async () => {
      root?.render(createElement(Probe, { ids: ["a"] }));
    });

    await act(async () => {
      callback([entry("a", true, 0.4)], {} as IntersectionObserver);
    });
    expect(container.textContent).toBe("#a");

    await act(async () => {
      callback([entry("a", false, 0)], {} as IntersectionObserver);
    });
    expect(container.textContent).toBe("#a");
  });

  it("no crea observers sin ids", async () => {
    await act(async () => {
      root?.render(createElement(Probe, { ids: [] }));
    });

    expect(observe).not.toHaveBeenCalled();
    expect(container.textContent).toBe("");
  });

  it("reacciona a cambios en la lista de ids y limpia el observer anterior", async () => {
    await act(async () => {
      root?.render(createElement(Probe, { ids: ["a"] }));
    });
    expect(observe).toHaveBeenCalledTimes(1);

    await act(async () => {
      root?.render(createElement(Probe, { ids: ["a", "b"] }));
    });

    expect(disconnect).toHaveBeenCalled();
    expect(observe).toHaveBeenCalledTimes(3);
  });

  it("desconecta al desmontar", async () => {
    await act(async () => {
      root?.render(createElement(Probe, { ids: ["a"] }));
    });

    await act(async () => {
      root?.unmount();
    });
    root = null;

    expect(disconnect).toHaveBeenCalled();
  });
});
