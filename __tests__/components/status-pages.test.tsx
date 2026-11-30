import { afterEach, describe, expect, it, vi } from "vitest";
import { NotFoundContent } from "@/app/not-found-content";
import ErrorPage from "@/app/error";
import { mount } from "./helpers";

afterEach(() => {
  localStorage.clear();
  document.documentElement.lang = "es";
});

describe("NotFoundContent", () => {
  it("pinta el 404 en español cuando el idioma activo es es", async () => {
    const { container, unmount } = await mount(<NotFoundContent />);
    expect(container.querySelector("h1")?.textContent).toBe("Página no encontrada");
    expect(container.querySelector("p")?.textContent).toBe(
      "La página que buscas no existe o ha sido movida.",
    );
    expect(container.querySelector("a")?.textContent).toBe("Volver al inicio");
    expect(container.querySelector("a")?.getAttribute("href")).toBe("/");
    unmount();
  });

  it("pinta el 404 en inglés cuando el idioma activo es en", async () => {
    localStorage.setItem("ax-locale", "en");
    const { container, unmount } = await mount(<NotFoundContent />);
    expect(container.querySelector("h1")?.textContent).toBe("Page not found");
    expect(container.querySelector("p")?.textContent).toBe(
      "The page you're looking for doesn't exist or has been moved.",
    );
    expect(container.querySelector("a")?.textContent).toBe("Back to home");
    unmount();
  });
});

describe("Error", () => {
  it("pinta el error en español cuando el idioma activo es es", async () => {
    const reset = vi.fn();
    const { container, unmount } = await mount(
      <ErrorPage error={new Error("boom")} reset={reset} />,
    );
    expect(container.querySelector("h1")?.textContent).toBe("Algo ha ido mal");
    expect(container.querySelector("p")?.textContent).toBe(
      "Se ha producido un error inesperado. Puedes reintentarlo o volver al inicio.",
    );
    const buttons = container.querySelectorAll("button");
    expect(buttons[0]?.textContent).toBe("Reintentar");
    expect(container.querySelector("a")?.textContent).toBe("Volver al inicio");

    buttons[0]?.click();
    expect(reset).toHaveBeenCalledOnce();
    unmount();
  });

  it("pinta el error en inglés cuando el idioma activo es en", async () => {
    localStorage.setItem("ax-locale", "en");
    const { container, unmount } = await mount(
      <ErrorPage error={new Error("boom")} reset={() => {}} />,
    );
    expect(container.querySelector("h1")?.textContent).toBe("Something went wrong");
    expect(container.querySelector("button")?.textContent).toBe("Try again");
    expect(container.querySelector("a")?.textContent).toBe("Back to home");
    unmount();
  });
});
