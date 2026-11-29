/**
 * WCAG 2.1 AA contrast ratio test for Alexendros.me Design System tokens.
 *
 * Parses the oklch(--ax-*) tokens from colors.css. The palette is one list
 * of light-dark(claro, oscuro); browsers without it use the @supports
 * literal blocks. The reader resolves both themes, including that fallback,
 * and checks every critical pair for a minimum ratio of 4.5:1 (AA normal text).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* ═══════════════════════════════════════════════════════════════════════
   OKLCH → sRGB → Relative Luminance conversion
   ═══════════════════════════════════════════════════════════════════════ */

/**
 * Based on the CSS Color Level 4 spec and the WCAG 2.1 relative luminance
 * definition (https://www.w3.org/TR/WCAG21/#dfn-relative-luminance).
 */

const DEG = Math.PI / 180;

/** oklch(L, C, h) → oklab(L, a, b) */
function oklchToOklab(L: number, C: number, h: number): [number, number, number] {
  return [L, C * Math.cos(h * DEG), C * Math.sin(h * DEG)];
}

/**
 * oklab → linear sRGB via the LMS matrix.
 *
 * Matrix from https://bottosson.github.io/posts/oklab/
 */
function oklabToLinearSrgb(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function linearSrgbToRelativeLuminance(r: number, g: number, b: number): number {
  // The WCAG formula expects linear (not gamma-corrected) sRGB values
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Parse an oklch(L C h) or oklch(L C h / alpha) CSS string into [L, C, h] */
function parseOklch(raw: string): [number, number, number] {
  const cleaned = raw.replace(/\s*\/\s*[\d.]+/, ""); // strip alpha
  const match = cleaned.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\)/);
  if (!match) throw new Error(`Cannot parse oklch: ${raw}`);
  // SAFE: guard clause ensures match is truthy and capture groups exist
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return [parseFloat(match[1]!), parseFloat(match[2]!), parseFloat(match[3]!)];
}

/** Full pipeline: oklch CSS string → relative luminance */
function oklchToLuminance(raw: string): number {
  const [L, C, h] = parseOklch(raw);
  const [l, a, b] = oklchToOklab(L, C, h);
  const [r, g, b_] = oklabToLinearSrgb(l, a, b);
  return linearSrgbToRelativeLuminance(r, g, b_);
}

/** WCAG 2.1 contrast ratio between two relative luminances */
function contrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/* ═══════════════════════════════════════════════════════════════════════
   Token definitions — three schemes
   ═══════════════════════════════════════════════════════════════════════ */

type TokenMap = Record<string, string>;

/**
 * Resolve a raw value that might be a `var(--ax-*)` reference
 * into the concrete oklch string by looking it up in the same map.
 */
function resolve(token: string, map: TokenMap): string {
  const varRef = token.match(/^var\((--[\w-]+)\)$/);
  if (varRef) {
    // SAFE: regex guarantees varRef[1] exists when varRef is truthy
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const resolved = map[varRef[1]!];
    if (resolved) return resolve(resolved, map);
  }
  return token;
}

function resolveAll(map: TokenMap): TokenMap {
  const out: TokenMap = {};
  for (const [key, raw] of Object.entries(map)) {
    out[key] = resolve(raw, map);
  }
  return out;
}

// ── Dark (default :root) ──
const DARK: TokenMap = resolveAll({
  "--ax-surface-0": "oklch(0.141 0 0)",
  "--ax-surface-50": "oklch(0.175 0 0)",
  "--ax-surface-100": "oklch(0.21 0 0)",
  "--ax-surface-200": "oklch(0.274 0 0)",
  "--ax-surface-300": "oklch(0.32 0 0)",
  "--ax-surface-400": "oklch(0.36 0 0)",
  "--ax-surface-500": "oklch(0.4 0 0)",
  "--ax-surface-600": "oklch(0.44 0 0)",
  "--ax-surface-700": "oklch(0.48 0 0)",
  "--ax-surface-800": "oklch(0.52 0 0)",
  "--ax-surface-900": "oklch(0.56 0 0)",
  "--ax-accent": "oklch(0.76 0.12 85)",
  "--ax-accent-dim": "oklch(0.58 0.1 85)",
  "--ax-accent-bright": "oklch(0.88 0.08 88)",
  "--ax-accent-fg": "oklch(0.12 0.014 50)",
  "--ax-text-primary": "oklch(0.985 0 0)",
  "--ax-text-secondary": "oklch(0.85 0 0)",
  "--ax-text-tertiary": "oklch(0.712 0 0)",
  "--ax-text-disabled": "oklch(0.46 0.014 310)",
  "--ax-text-inverse": "oklch(0.07 0.012 315)",
  // Brand aliases
  "--ax-brand-primary": "var(--ax-accent)",
  "--ax-brand-primary-fg": "var(--ax-accent-fg)",
  "--ax-brand-accent": "var(--ax-accent-dim)",
  "--ax-brand-accent-fg": "var(--ax-accent-fg)",
  // Estados. El lector de colors.css es la fuente; estos valores son el oráculo.
  "--ax-success-fg": "oklch(0.787 0.104 158)",
  "--ax-success-bg": "oklch(0.28 0.04 158)",
  "--ax-warning-fg": "oklch(0.781 0.156 72)",
  "--ax-warning-bg": "oklch(0.3 0.05 72)",
  "--ax-danger-fg": "oklch(0.757 0.146 31)",
  "--ax-danger-bg": "oklch(0.3 0.05 31)",
  "--ax-info-fg": "oklch(0.809 0.096 252)",
  "--ax-info-bg": "oklch(0.28 0.04 252)",
});

// ── Light (media query / [data-theme="light"]) ──
const LIGHT: TokenMap = resolveAll({
  "--ax-surface-0": "oklch(1 0 0)",
  "--ax-surface-50": "oklch(0.992 0 0)",
  "--ax-surface-100": "oklch(0.985 0 0)",
  "--ax-surface-200": "oklch(0.967 0 0)",
  "--ax-surface-300": "oklch(0.92 0 0)",
  "--ax-surface-400": "oklch(0.86 0 0)",
  "--ax-surface-500": "oklch(0.78 0 0)",
  "--ax-surface-600": "oklch(0.68 0 0)",
  "--ax-surface-700": "oklch(0.58 0 0)",
  "--ax-surface-800": "oklch(0.48 0 0)",
  "--ax-surface-900": "oklch(0.36 0 0)",
  "--ax-accent": "oklch(0.48 0.12 85)",
  "--ax-accent-dim": "oklch(0.4 0.1 85)",
  "--ax-accent-bright": "oklch(0.4 0.12 85)",
  "--ax-accent-fg": "oklch(1 0 0)",
  "--ax-text-primary": "oklch(0.141 0 0)",
  "--ax-text-secondary": "oklch(0.32 0 0)",
  "--ax-text-tertiary": "oklch(0.442 0 0)",
  "--ax-text-disabled": "oklch(0.62 0.012 315)",
  "--ax-text-inverse": "oklch(0.97 0.004 85)",
  // Brand aliases
  "--ax-brand-primary": "var(--ax-accent)",
  "--ax-brand-primary-fg": "var(--ax-accent-fg)",
  "--ax-brand-accent": "var(--ax-accent-dim)",
  "--ax-brand-accent-fg": "var(--ax-accent-fg)",
  // Estados claros. No copiar el fg oscuro: sobre blanco no llega a 4.5:1.
  "--ax-success-fg": "oklch(0.45 0.1 164)",
  "--ax-success-bg": "oklch(0.96 0.02 164)",
  "--ax-warning-fg": "oklch(0.47 0.1 76)",
  "--ax-warning-bg": "oklch(0.96 0.03 76)",
  "--ax-danger-fg": "oklch(0.505 0.19 27.5)",
  "--ax-danger-bg": "oklch(0.96 0.02 27)",
  "--ax-info-fg": "oklch(0.423 0.111 255)",
  "--ax-info-bg": "oklch(0.96 0.02 255)",
});

/* ═══════════════════════════════════════════════════════════════════════
   Foreground/Background pairs to test
   ═══════════════════════════════════════════════════════════════════════ */

interface ContrastPair {
  fg: string; // token name
  bg: string; // token name
  label: string;
  minRatio: number; // 4.5:1 for AA, 3:1 for large text
}

/**
 * Critical semantic pairs that appear in the UI. Each pair represents
 * an actual foreground-on-background combination used by components.
 */
const PAIRS: ContrastPair[] = [
  // Main text on backgrounds
  { fg: "--ax-text-primary", bg: "--ax-surface-0", label: "body text on page bg", minRatio: 4.5 },
  { fg: "--ax-text-primary", bg: "--ax-surface-100", label: "body text on card bg", minRatio: 4.5 },
  {
    fg: "--ax-text-primary",
    bg: "--ax-surface-200",
    label: "body text on muted bg",
    minRatio: 4.5,
  },
  {
    fg: "--ax-text-secondary",
    bg: "--ax-surface-0",
    label: "secondary text on page",
    minRatio: 4.5,
  },
  {
    fg: "--ax-text-secondary",
    bg: "--ax-surface-100",
    label: "secondary text on card",
    minRatio: 4.5,
  },
  { fg: "--ax-text-tertiary", bg: "--ax-surface-0", label: "tertiary text on page", minRatio: 4.5 },
  {
    fg: "--ax-text-tertiary",
    bg: "--ax-surface-200",
    label: "tertiary text on muted",
    minRatio: 4.5,
  },

  // Accent / brand
  { fg: "--ax-brand-primary", bg: "--ax-surface-0", label: "accent text on page", minRatio: 4.5 },
  {
    fg: "--ax-brand-primary-fg",
    bg: "--ax-brand-primary",
    label: "accent fg on accent bg (CTA)",
    minRatio: 4.5,
  },

  // Brand accent (dim) — used as accent shadcn background
  {
    fg: "--ax-brand-accent-fg",
    bg: "--ax-brand-accent",
    label: "accent foreground on accent background",
    minRatio: 4.5,
  },

  // Semantic states
  { fg: "--ax-success-fg", bg: "--ax-surface-0", label: "success text on page", minRatio: 4.5 },
  {
    fg: "--ax-success-fg",
    bg: "--ax-success-bg",
    label: "success text on success bg",
    minRatio: 4.5,
  },
  { fg: "--ax-warning-fg", bg: "--ax-surface-0", label: "warning text on page", minRatio: 4.5 },
  {
    fg: "--ax-warning-fg",
    bg: "--ax-warning-bg",
    label: "warning text on warning bg",
    minRatio: 4.5,
  },
  { fg: "--ax-danger-fg", bg: "--ax-surface-0", label: "danger text on page", minRatio: 4.5 },
  { fg: "--ax-danger-fg", bg: "--ax-danger-bg", label: "danger text on danger bg", minRatio: 4.5 },
  { fg: "--ax-info-fg", bg: "--ax-surface-0", label: "info text on page", minRatio: 4.5 },
  { fg: "--ax-info-fg", bg: "--ax-info-bg", label: "info text on info bg", minRatio: 4.5 },

  // Button variants (shadcn semantic mapping)
  {
    fg: "--ax-brand-primary-fg",
    bg: "--ax-brand-primary",
    label: "primary button text primary button bg",
    minRatio: 4.5,
  },
  {
    fg: "--ax-text-primary",
    bg: "--ax-surface-200",
    label: "muted button text on muted",
    minRatio: 4.5,
  },
  {
    fg: "--ax-accent-fg",
    bg: "--ax-accent-dim",
    label: "accent button text on accent dim",
    minRatio: 4.5,
  },
];

/* ═══════════════════════════════════════════════════════════════════════
   Test runner
   ═══════════════════════════════════════════════════════════════════════ */

/**
 * For each scheme, compute the luminance of every known token, then check
 * each pair's contrast ratio meets the minimum.
 */
function checkScheme(schemeName: string, tokens: TokenMap): void {
  // Pre-compute luminance for all tokens
  const luminance: Record<string, number> = {};
  for (const [token, raw] of Object.entries(tokens)) {
    try {
      luminance[token] = oklchToLuminance(raw);
    } catch {
      // skip non-oklch (gradients, calc, etc.)
    }
  }

  describe(`Scheme: ${schemeName}`, () => {
    for (const pair of PAIRS) {
      const fgL = luminance[pair.fg];
      const bgL = luminance[pair.bg];
      const ratio = fgL !== undefined && bgL !== undefined ? contrastRatio(fgL, bgL) : 0;

      it(`${pair.fg} on ${pair.bg} (${pair.label}): ${ratio.toFixed(2)}:1 ≥ ${pair.minRatio}:1`, () => {
        expect(fgL, `Missing luminance for fg: ${pair.fg}`).toBeDefined();
        expect(bgL, `Missing luminance for bg: ${pair.bg}`).toBeDefined();
        expect(ratio).toBeGreaterThanOrEqual(pair.minRatio);
      });
    }
  });
}

describe("WCAG 2.1 AA contrast ratio — ax tokens", () => {
  describe("Color conversion", () => {
    it("oklch(0 0 0) → luminance ~0 (pure black)", () => {
      expect(oklchToLuminance("oklch(0 0 0)")).toBeLessThan(0.001);
    });

    it("oklch(1 0 0) → luminance ~1 (pure white)", () => {
      expect(oklchToLuminance("oklch(1 0 0)")).toBeGreaterThan(0.9);
    });

    it("contrast between black and white is ~21:1", () => {
      const black = oklchToLuminance("oklch(0 0 0)");
      const white = oklchToLuminance("oklch(1 0 0)");
      expect(contrastRatio(white, black)).toBeGreaterThan(18);
    });
  });

  checkScheme("Dark (:root)", DARK);
  checkScheme("Light ([data-theme=light])", LIGHT);
});

/* Los mapas DARK/LIGHT de arriba son el oráculo de los pares y de los
   literales de superficie y texto. El contraste del borde se lee de colors.css. */

const COLORS_CSS = join(process.cwd(), "app/styles/tokens/colors.css");
const SPACING_CSS = join(process.cwd(), "app/styles/tokens/spacing.css");

const SPACE_SCALE = {
  "--ax-space-1": "0.25rem",
  "--ax-space-2": "0.5rem",
  "--ax-space-3": "0.75rem",
  "--ax-space-4": "1rem",
  "--ax-space-5": "1.5rem",
  "--ax-space-6": "2rem",
  "--ax-space-8": "3rem",
  "--ax-space-10": "4.5rem",
} as const;

const COLOR_BLOCKS = [
  ":root",
  "@media (prefers-color-scheme: light)",
  '[data-theme="light"]',
  '[data-theme="dark"]',
] as const;

const FORBIDDEN_BORDER_ALIASES = ["var(--ax-surface-500)", "var(--ax-surface-700)"];

const SUPPORTS_RE =
  /@supports\s+not\s*\(\s*color\s*:\s*light-dark\(\s*white\s*,\s*black\s*\)\s*\)\s*\{/;

function sliceBalanced(css: string, openBrace: number): string {
  return sliceDelimited(css, openBrace, "{", "}");
}

function sliceDelimited(css: string, open: number, opener: string, closer: string): string {
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    const ch = css[i];
    if (ch === opener) depth++;
    else if (ch === closer) {
      depth--;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  throw new Error("Bloque CSS sin cierre");
}

function normalizeCssValue(value: string): string {
  return value.replace(/\s+/g, " ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").trim();
}

function parseDeclarations(body: string): TokenMap {
  const map: TokenMap = {};
  const re = /(--[\w-]+)\s*:\s*([^;]+);/g;
  for (const match of body.matchAll(re)) {
    const name = match[1];
    const value = match[2];
    if (!name || !value) continue;
    map[name] = normalizeCssValue(value);
  }
  return map;
}

function splitTopLevelCommas(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) {
      parts.push(value.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(value.slice(start));
  return parts;
}

/** light-dark(claro, oscuro), también anidado dentro de una sombra o un gradiente. */
function expandLightDark(value: string, theme: "light" | "dark"): string {
  let result = value;
  const re = /light-dark\s*\(/g;
  for (;;) {
    let lastIndex = -1;
    let lastLength = 0;
    re.lastIndex = 0;
    for (let match = re.exec(result); match; match = re.exec(result)) {
      lastIndex = match.index;
      lastLength = match[0].length;
    }
    if (lastIndex === -1) break;
    const open = lastIndex + lastLength - 1;
    const inner = sliceDelimited(result, open, "(", ")");
    const args = splitTopLevelCommas(inner).map((part) => part.trim());
    const chosen = theme === "light" ? args[0] : args[1];
    if (args.length !== 2 || !chosen) {
      throw new Error(`light-dark() debe recibir claro y oscuro: ${inner}`);
    }
    const close = open + inner.length + 1;
    result = result.slice(0, lastIndex) + chosen + result.slice(close + 1);
  }
  return normalizeCssValue(result);
}

function expandMap(tokens: TokenMap, theme: "light" | "dark"): TokenMap {
  const out: TokenMap = {};
  for (const [name, raw] of Object.entries(tokens)) out[name] = expandLightDark(raw, theme);
  return out;
}

function parseRuleBlocks(css: string): { selector: string; tokens: TokenMap }[] {
  const blocks: { selector: string; tokens: TokenMap }[] = [];
  let cursor = 0;
  while (cursor < css.length) {
    const open = css.indexOf("{", cursor);
    if (open === -1) break;
    const selector = css.slice(cursor, open).trim();
    const body = sliceBalanced(css, open);
    if (body.includes("{")) blocks.push(...parseRuleBlocks(body));
    else if (selector && !selector.startsWith("@")) {
      blocks.push({ selector, tokens: parseDeclarations(body) });
    }
    cursor = open + body.length + 2;
  }
  return blocks;
}

function isLightSelector(selector: string): boolean {
  return selector.includes('[data-theme="light"]') || selector.includes(":not([data-theme])");
}

function isDarkSelector(selector: string): boolean {
  if (isLightSelector(selector)) return false;
  return selector.includes(":root") || selector.includes('[data-theme="dark"]');
}

function sameMap(left: TokenMap, right: TokenMap, label: string): void {
  const names = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const name of names) {
    if (left[name] !== right[name]) {
      throw new Error(`${label} ${name}: ${left[name] ?? "∅"} ≠ ${right[name] ?? "∅"}`);
    }
  }
}

function fold(blocks: { tokens: TokenMap }[], label: string): TokenMap {
  const first = blocks[0];
  if (!first) throw new Error(`Falta el bloque ${label}`);
  for (const block of blocks.slice(1)) sameMap(first.tokens, block.tokens, label);
  return first.tokens;
}

function extractSupports(css: string): { body: string; rest: string } {
  const match = SUPPORTS_RE.exec(css);
  if (!match) throw new Error("Falta @supports not (color: light-dark(white, black))");
  const open = match.index + match[0].length - 1;
  const body = sliceBalanced(css, open);
  const rest = css.slice(0, match.index) + css.slice(open + body.length + 2);
  return { body, rest };
}

function readThemes(css: string): { light: TokenMap; dark: TokenMap } {
  const { body, rest } = extractSupports(css.replace(/\/\*[\s\S]*?\*\//g, ""));
  const rules = parseRuleBlocks(rest);
  const primary = rules.find((rule) => rule.selector.replace(/\s+/g, " ") === ":root");
  if (!primary) throw new Error("Falta :root");

  const lightRules = rules.filter((rule) => isLightSelector(rule.selector));
  const darkOverrides = rules.filter(
    (rule) => isDarkSelector(rule.selector) && rule.selector.replace(/\s+/g, " ") !== ":root",
  );
  const lightOverride = fold(lightRules, "selectores claros");
  const darkOverride = darkOverrides.length ? fold(darkOverrides, "selectores oscuros") : {};
  const light = { ...expandMap(primary.tokens, "light"), ...expandMap(lightOverride, "light") };
  const dark = { ...expandMap(primary.tokens, "dark"), ...expandMap(darkOverride, "dark") };

  const supportRules = parseRuleBlocks(body);
  const supportLight = fold(
    supportRules.filter((rule) => isLightSelector(rule.selector)),
    "respaldo claro",
  );
  const supportDark = fold(
    supportRules.filter((rule) => isDarkSelector(rule.selector)),
    "respaldo oscuro",
  );
  for (const [name, value] of Object.entries(supportDark)) {
    if (dark[name] !== value) throw new Error(`respaldo oscuro ${name}: ${dark[name]} ≠ ${value}`);
  }
  for (const [name, value] of Object.entries(supportLight)) {
    if (light[name] !== value) throw new Error(`respaldo claro ${name}: ${light[name]} ≠ ${value}`);
  }
  for (const name of Object.keys(dark)) {
    if (light[name] === dark[name]) continue;
    if (supportLight[name] !== light[name] || supportDark[name] !== dark[name]) {
      throw new Error(`El respaldo no cubre ${name}`);
    }
  }
  for (const [name, raw] of Object.entries(primary.tokens)) {
    if (!raw.includes("light-dark(")) continue;
    if (supportLight[name] === undefined || supportDark[name] === undefined) {
      throw new Error(`El respaldo no repite ${name}`);
    }
  }
  if (
    supportLight["--ax-scrim"] !== "oklch(0 0 0 / 0.55)" ||
    supportDark["--ax-scrim"] !== "oklch(0 0 0 / 0.55)"
  ) {
    throw new Error("El respaldo debe repetir --ax-scrim en claro y en oscuro");
  }
  return { light, dark };
}

function readColorBlocks(css: string): { name: string; tokens: TokenMap }[] {
  const { light, dark } = readThemes(css);
  return [
    { name: ":root", tokens: dark },
    { name: "@media (prefers-color-scheme: light)", tokens: light },
    { name: '[data-theme="light"]', tokens: light },
    { name: '[data-theme="dark"]', tokens: dark },
  ];
}

function requireToken(tokens: TokenMap, name: string): string {
  const value = tokens[name];
  if (!value) throw new Error(`Falta ${name}`);
  return value;
}

describe("colors.css — borde de control", () => {
  const blocks = readColorBlocks(readFileSync(COLORS_CSS, "utf8"));

  it("encuentra los cuatro bloques", () => {
    expect(blocks.map((block) => block.name)).toEqual([...COLOR_BLOCKS]);
  });

  for (const block of blocks) {
    describe(block.name, () => {
      it("declara --ax-separator", () => {
        expect(block.tokens["--ax-separator"]).toBeTruthy();
      });

      it("default y strong no son alias de surface-500 ni surface-700", () => {
        for (const name of ["--ax-border-default", "--ax-border-strong"] as const) {
          const raw = requireToken(block.tokens, name).replace(/\s+/g, "");
          for (const alias of FORBIDDEN_BORDER_ALIASES) {
            expect(raw, name).not.toBe(alias);
          }
        }
      });

      it("default y strong contrastan ≥ 3:1 sobre surface-0", () => {
        const resolved = resolveAll(block.tokens);
        const surface = oklchToLuminance(requireToken(resolved, "--ax-surface-0"));
        for (const name of ["--ax-border-default", "--ax-border-strong"] as const) {
          const ratio = contrastRatio(oklchToLuminance(requireToken(resolved, name)), surface);
          expect(ratio, name).toBeGreaterThanOrEqual(3);
        }
      });
    });
  }
});

const INK_TOKENS = [
  "--ax-primary",
  "--ax-primary-hover",
  "--ax-destructive",
  "--ax-destructive-hover",
  "--ax-ring",
] as const;

const INK_PAIRS = [
  ["--ax-primary-foreground", "--ax-primary"],
  ["--ax-primary-foreground", "--ax-primary-hover"],
  ["--ax-destructive-foreground", "--ax-destructive"],
] as const;

describe("colors.css — tinta y destructivo", () => {
  const blocks = readColorBlocks(readFileSync(COLORS_CSS, "utf8"));

  for (const block of blocks) {
    describe(block.name, () => {
      it("declara la tinta, el destructivo y el anillo", () => {
        for (const name of INK_TOKENS) {
          expect(block.tokens[name], name).toBeTruthy();
        }
        expect(block.tokens["--ax-ring"]?.replace(/\s+/g, "")).toBe("var(--ax-text-primary)");
        expect(block.tokens["--ax-brand-primary"]?.replace(/\s+/g, "")).toBe("var(--ax-accent)");
      });

      it("primer plano de tinta y destructivo contrasta ≥ 4.5:1", () => {
        const resolved = resolveAll(block.tokens);
        for (const [fg, bg] of INK_PAIRS) {
          const ratio = contrastRatio(
            oklchToLuminance(requireToken(resolved, fg)),
            oklchToLuminance(requireToken(resolved, bg)),
          );
          expect(ratio, `${fg} sobre ${bg}`).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }
});

const SURFACE_STEPS = [
  "--ax-surface-0",
  "--ax-surface-50",
  "--ax-surface-100",
  "--ax-surface-200",
  "--ax-surface-300",
  "--ax-surface-400",
  "--ax-surface-500",
  "--ax-surface-600",
  "--ax-surface-700",
  "--ax-surface-800",
  "--ax-surface-900",
] as const;

describe("colors.css — cromo neutro y acento", () => {
  const blocks = readColorBlocks(readFileSync(COLORS_CSS, "utf8"));

  for (const block of blocks) {
    const dark = block.name === ":root" || block.name === '[data-theme="dark"]';

    describe(block.name, () => {
      it("declara --ax-popover como literal, no como alias", () => {
        const raw = requireToken(block.tokens, "--ax-popover");
        expect(raw.startsWith("var(")).toBe(false);
        expect(raw).toBe(dark ? "oklch(0.21 0 0)" : "oklch(1 0 0)");
      });

      it("declara --ax-popover-foreground", () => {
        expect(requireToken(block.tokens, "--ax-popover-foreground")).toBe(
          "var(--ax-text-primary)",
        );
      });

      it("superficies y texto coinciden con el oráculo", () => {
        const oracle = dark ? DARK : LIGHT;
        for (const name of SURFACE_STEPS) {
          expect(block.tokens[name], name).toBe(oracle[name]);
        }
        expect(block.tokens["--ax-text-primary"]).toBe(oracle["--ax-text-primary"]);
        expect(block.tokens["--ax-text-secondary"]).toBe(oracle["--ax-text-secondary"]);
        expect(block.tokens["--ax-text-tertiary"]).toBe(oracle["--ax-text-tertiary"]);
      });

      it("el acento sobre surface-0 mantiene el ratio publicado", () => {
        const resolved = resolveAll(block.tokens);
        const accent = requireToken(resolved, "--ax-accent");
        const surface = requireToken(resolved, "--ax-surface-0");
        expect(accent).toBe(dark ? "oklch(0.76 0.12 85)" : "oklch(0.48 0.12 85)");
        expect(surface).toBe(dark ? "oklch(0.141 0 0)" : "oklch(1 0 0)");
        const ratio = contrastRatio(oklchToLuminance(accent), oklchToLuminance(surface));
        const published = dark ? 9.2 : 6.62;
        expect(Number(ratio.toFixed(2))).toBe(published);
      });
    });
  }
});

describe("spacing.css — medida y escala", () => {
  const css = readFileSync(SPACING_CSS, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const match = /(?:^|\n):root\s*\{/.exec(css);
  if (!match) throw new Error("Falta :root en spacing.css");
  const tokens = parseDeclarations(sliceBalanced(css, match.index + match[0].length - 1));

  it("declara --ax-space-1 … --ax-space-10", () => {
    for (const name of Object.keys(SPACE_SCALE) as (keyof typeof SPACE_SCALE)[]) {
      expect(tokens[name], name).toBe(SPACE_SCALE[name]);
    }
  });

  it("fija --ax-measure en 68ch", () => {
    expect(tokens["--ax-measure"]).toBe("68ch");
  });
});

const STATE_NAMES = ["success", "warning", "danger", "info"] as const;

const STATE_LITERALS = {
  dark: {
    "--ax-success-fg": "oklch(0.787 0.104 158)",
    "--ax-success-bg": "oklch(0.28 0.04 158)",
    "--ax-warning-fg": "oklch(0.781 0.156 72)",
    "--ax-warning-bg": "oklch(0.3 0.05 72)",
    "--ax-danger-fg": "oklch(0.757 0.146 31)",
    "--ax-danger-bg": "oklch(0.3 0.05 31)",
    "--ax-info-fg": "oklch(0.809 0.096 252)",
    "--ax-info-bg": "oklch(0.28 0.04 252)",
  },
  light: {
    "--ax-success-fg": "oklch(0.45 0.1 164)",
    "--ax-success-bg": "oklch(0.96 0.02 164)",
    "--ax-warning-fg": "oklch(0.47 0.1 76)",
    "--ax-warning-bg": "oklch(0.96 0.03 76)",
    "--ax-danger-fg": "oklch(0.505 0.19 27.5)",
    "--ax-danger-bg": "oklch(0.96 0.02 27)",
    "--ax-info-fg": "oklch(0.423 0.111 255)",
    "--ax-info-bg": "oklch(0.96 0.02 255)",
  },
} as const;

describe("colors.css — estados", () => {
  const blocks = readColorBlocks(readFileSync(COLORS_CSS, "utf8"));

  for (const block of blocks) {
    const dark = block.name === ":root" || block.name === '[data-theme="dark"]';
    const expected = dark ? STATE_LITERALS.dark : STATE_LITERALS.light;

    describe(block.name, () => {
      it("declara los literales del manual y aliasa el borde al fg", () => {
        for (const [name, value] of Object.entries(expected)) {
          expect(block.tokens[name], name).toBe(value);
        }
        for (const state of STATE_NAMES) {
          expect(block.tokens[`--ax-${state}-border`]?.replace(/\s+/g, "")).toBe(
            `var(--ax-${state}-fg)`,
          );
        }
        expect(block.tokens["--ax-error-fg"]?.replace(/\s+/g, "")).toBe("var(--ax-danger-fg)");
      });

      it("cada fg contrasta ≥ 4.5:1 sobre surface-0 y sobre su bg", () => {
        const resolved = resolveAll(block.tokens);
        const surface = oklchToLuminance(requireToken(resolved, "--ax-surface-0"));
        for (const state of STATE_NAMES) {
          const fg = oklchToLuminance(requireToken(resolved, `--ax-${state}-fg`));
          const bg = oklchToLuminance(requireToken(resolved, `--ax-${state}-bg`));
          expect(contrastRatio(fg, surface), `${state} sobre surface-0`).toBeGreaterThanOrEqual(
            4.5,
          );
          expect(contrastRatio(fg, bg), `${state} sobre su bg`).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }
});

describe("colors.css — sombra de ficha", () => {
  const blocks = readColorBlocks(readFileSync(COLORS_CSS, "utf8"));

  for (const block of blocks) {
    const dark = block.name === ":root" || block.name === '[data-theme="dark"]';

    it(`${block.name} declara --ax-shadow`, () => {
      expect(requireToken(block.tokens, "--ax-shadow")).toBe(
        dark ? "0 1px 2px oklch(0 0 0 / 0.4)" : "0 1px 2px oklch(0.141 0 0 / 0.06)",
      );
    });
  }
});

describe("colors.css — scrim", () => {
  const blocks = readColorBlocks(readFileSync(COLORS_CSS, "utf8"));

  for (const block of blocks) {
    it(`${block.name} declara --ax-scrim`, () => {
      expect(requireToken(block.tokens, "--ax-scrim")).toBe("oklch(0 0 0 / 0.55)");
    });
  }
});

describe("colors.css — esquema", () => {
  const css = readFileSync(COLORS_CSS, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("arranca en oscuro y, sin data-theme, el sistema claro pasa a light", () => {
    expect(css).toMatch(/:root\s*\{[^{}]*color-scheme:\s*dark/);
    expect(css).toMatch(/\[data-theme="light"\]\s*\{[^{}]*color-scheme:\s*light/);
    expect(css).toMatch(/\[data-theme="dark"\]\s*\{[^{}]*color-scheme:\s*dark/);
    expect(css).toMatch(
      /@media\s*\(\s*prefers-color-scheme:\s*light\s*\)\s*\{\s*:root:not\(\[data-theme\]\)\s*\{[^{}]*color-scheme:\s*light/,
    );
  });
});
