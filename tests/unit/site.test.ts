import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("siteConfig en desarrollo", () => {
  it("congela la configuración y sus colecciones anidadas", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.resetModules();

    const { siteConfig } = await import("@/lib/site");

    expect(Object.isFrozen(siteConfig)).toBe(true);
    expect(Object.isFrozen(siteConfig.nav)).toBe(true);
    expect(Object.isFrozen(siteConfig.legalNav)).toBe(true);
    expect(Object.isFrozen(siteConfig.links)).toBe(true);
    expect(Object.isFrozen(siteConfig.contact)).toBe(true);
  });
});
