import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCopyToClipboard } from "@/lib/hooks/useCopyToClipboard";

function Probe() {
  const { status, copy } = useCopyToClipboard(1000);
  return createElement(
    "div",
    null,
    createElement("output", null, status),
    createElement("button", { id: "copy", onClick: () => void copy("texto") }),
  );
}

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot> | null = null;

async function mount() {
  await act(async () => {
    root?.render(createElement(Probe));
  });
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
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
  vi.useRealTimers();
});

describe("useCopyToClipboard", () => {
  it("pasa a copied cuando la Clipboard API escribe", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    await mount();

    await act(async () => {
      container.querySelector<HTMLButtonElement>("#copy")?.click();
      await Promise.resolve();
    });

    const status = container.querySelector("output")?.textContent;
    expect(status).toBe("copied");
    expect(writeText).toHaveBeenCalledWith("texto");
  });

  it("pasa a error si la Clipboard API no está disponible", async () => {
    vi.stubGlobal("navigator", {});
    await mount();

    await act(async () => {
      container.querySelector<HTMLButtonElement>("#copy")?.click();
      await Promise.resolve();
    });

    expect(container.querySelector("output")?.textContent).toBe("error");
  });

  it("vuelve a idle pasado el tiempo de reinicio", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    await mount();

    await act(async () => {
      container.querySelector<HTMLButtonElement>("#copy")?.click();
      await Promise.resolve();
    });
    expect(container.querySelector("output")?.textContent).toBe("copied");

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(container.querySelector("output")?.textContent).toBe("idle");
  });
});
