import { beforeEach, describe, expect, it } from "vitest";
import { ContactFab } from "@/components/contact-fab";
import { mount } from "./helpers";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.lang = "es";
});

describe("ContactFab", () => {
  it("el nombre accesible incluye el texto visible", async () => {
    const { container, unmount } = await mount(<ContactFab />);
    const link = container.querySelector("a");
    const text = link?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    const name = link?.getAttribute("aria-label") ?? "";
    expect(text).toBe("Escríbeme");
    expect(name.toLowerCase()).toContain(text.toLowerCase());
    unmount();
  });

  it("en inglés el nombre incluye Write to me", async () => {
    localStorage.setItem("ax-locale", "en");
    const { container, unmount } = await mount(<ContactFab />);
    const link = container.querySelector("a");
    const text = link?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    const name = link?.getAttribute("aria-label") ?? "";
    expect(text).toBe("Write to me");
    expect(name.toLowerCase()).toContain("write to me");
    unmount();
  });
});
