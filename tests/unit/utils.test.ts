import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("combina clases simples", () => {
    expect(cn("flex", "items-center")).toBe("flex items-center");
  });

  it("resuelve conflictos de Tailwind quedándose con la última clase", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("bg-red-500 text-white", "bg-blue-500")).toBe("text-white bg-blue-500");
  });

  it("ignora valores falsy y acepta arrays y objetos", () => {
    expect(cn("flex", false, null, undefined, "", "gap-2")).toBe("flex gap-2");
    expect(cn(["flex", ["gap-2"]])).toBe("flex gap-2");
    expect(cn({ flex: true, hidden: false })).toBe("flex");
  });

  it("devuelve cadena vacía sin entradas", () => {
    expect(cn()).toBe("");
  });
});
