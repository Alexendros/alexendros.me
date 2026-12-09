import { defineConfig } from "vitest/config";

/**
 * Suite unitaria/contratos. Los e2e viven en Playwright (`tests/*.spec.ts`)
 * y no se tocan desde aquí.
 *
 * Proyectos:
 * - `unit`: lógica pura de `lib/` en entorno Node.
 * - `unit-dom`: piezas de `lib/` que dependen de document/localStorage.
 * - `components`: componentes puros renderizados con `renderToStaticMarkup`.
 * - `contracts`: contratos de artefactos públicos (XML/JSON) con DOMParser.
 */
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      include: ["lib/**/*.{ts,tsx}"],
      exclude: [
        "lib/**/*.test.ts",
        "lib/**/index.ts",
        "lib/**/types.ts",
        "lib/i18n/dictionaries/*.ts",
        "lib/og-image.tsx",
      ],
      reporter: ["text", "lcov", "html", "json-summary"],
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 80,
      },
    },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/unit/**/*.test.ts"],
          exclude: ["tests/unit/dom/**"],
        },
      },
      {
        extends: true,
        test: {
          name: "unit-dom",
          environment: "happy-dom",
          include: ["tests/unit/dom/**/*.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "components",
          environment: "happy-dom",
          include: ["tests/components/**/*.test.tsx"],
        },
      },
      {
        extends: true,
        test: {
          name: "contracts",
          environment: "happy-dom",
          include: ["tests/contracts/**/*.test.ts"],
        },
      },
    ],
  },
});
