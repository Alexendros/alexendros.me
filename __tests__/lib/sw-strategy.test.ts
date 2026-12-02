import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CACHE_VERSION, NEVER_CACHE, STATIC_PATTERNS, selectStrategy } from "@/lib/sw-strategy";

function regexLiteralsFromConst(source: string, constName: string): string[] {
  const match = source.match(new RegExp(`const ${constName} = \\[([\\s\\S]*?)\\];`));
  expect(match, `${constName} missing in public/sw.js`).toBeTruthy();
  const block = match?.[1] ?? "";
  return [...block.matchAll(/(\/(?:\\.|[^/])+\/)/g)].flatMap((m) =>
    m[1] !== undefined ? [m[1]] : [],
  );
}

describe("SW selectStrategy", () => {
  const swSource = readFileSync(join(process.cwd(), "public/sw.js"), "utf8");

  it("CACHE_VERSION matches public/sw.js", () => {
    const match = swSource.match(/const CACHE_VERSION = "([^"]+)"/);
    expect(match?.[1]).toBe(CACHE_VERSION);
  });

  it("STATIC_PATTERNS match public/sw.js", () => {
    expect(regexLiteralsFromConst(swSource, "STATIC_PATTERNS")).toEqual(
      STATIC_PATTERNS.map(String),
    );
  });

  it("NEVER_CACHE match public/sw.js", () => {
    expect(regexLiteralsFromConst(swSource, "NEVER_CACHE")).toEqual(NEVER_CACHE.map(String));
  });

  it("/_next/static/foo.js → static-cache-first", () => {
    expect(selectStrategy("/_next/static/foo.js", "no-cors")).toBe("static-cache-first");
  });

  it("/fonts/source-sans.woff2 → static-cache-first", () => {
    expect(selectStrategy("/fonts/source-sans.woff2", "no-cors")).toBe("static-cache-first");
  });

  it("/og/opengraph-image.png → static-cache-first", () => {
    expect(selectStrategy("/og/opengraph-image.png", "no-cors")).toBe("static-cache-first");
  });

  it("/search-index.json → static-cache-first", () => {
    expect(selectStrategy("/search-index.json", "no-cors")).toBe("static-cache-first");
  });

  it("/opinion with navigate mode → navigation", () => {
    expect(selectStrategy("/opinion", "navigate")).toBe("navigation");
  });

  it("/ with navigate mode → navigation", () => {
    expect(selectStrategy("/", "navigate")).toBe("navigation");
  });

  it("/opinion without navigate mode → passthrough", () => {
    expect(selectStrategy("/opinion", "no-cors")).toBe("passthrough");
  });

  it("/sw.js → never-cache (CRITICAL)", () => {
    expect(selectStrategy("/sw.js", "navigate")).toBe("never-cache");
  });

  it("/workbox-abc123.js → never-cache", () => {
    expect(selectStrategy("/workbox-abc123.js", "no-cors")).toBe("never-cache");
  });
});
