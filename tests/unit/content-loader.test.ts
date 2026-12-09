import { beforeEach, describe, expect, it, vi } from "vitest";
import path from "node:path";
import fs from "fs/promises";
import type { Mock } from "vitest";

vi.mock("fs/promises", () => ({
  default: { readdir: vi.fn(), readFile: vi.fn() },
}));

import {
  calculateReadingTime,
  getArticlesByTag,
  getAllSlugs,
  getAllTags,
  getContentCollection,
  getRawContent,
  getRelatedContent,
  resolveTagLabel,
} from "@/lib/content/loader";

const fsMock = fs as unknown as {
  readdir: Mock<(dir: string) => Promise<string[]>>;
  readFile: Mock<(file: string) => Promise<string>>;
};

function enoent(): NodeJS.ErrnoException {
  return Object.assign(new Error("ENOENT: no such file or directory"), { code: "ENOENT" });
}

function mdx(
  options: {
    title: string;
    date: string;
    tags?: string[];
    description?: string;
    draft?: boolean;
  },
  body = "Cuerpo del artículo.",
): string {
  const tags = options.tags
    ? `tags: [${options.tags.map((tag) => JSON.stringify(tag)).join(", ")}]`
    : "";
  const description = options.description
    ? `description: ${JSON.stringify(options.description)}`
    : "";
  const draft = options.draft ? "draft: true" : "";
  return [
    "---",
    `title: ${JSON.stringify(options.title)}`,
    `date: "${options.date}"`,
    tags,
    description,
    draft,
    "---",
    "",
    body,
  ]
    .filter((line) => line !== "")
    .join("\n");
}

function baseFiles(): Record<string, string> {
  return {
    "a.mdx": mdx({
      title: "Alfa",
      date: "2026-01-01T00:00:00Z",
      tags: ["Soberanía", "ética"],
      description: "Primera pieza.",
    }),
    "b.mdx": mdx({
      title: "Beta",
      date: "2026-03-01T00:00:00Z",
      tags: ["Soberanía", "Atención"],
    }),
    "c.md": mdx({
      title: "Gamma",
      date: "2026-02-01T00:00:00Z",
      tags: ["Atención", "privacidad"],
    }),
    "draft.mdx": mdx({
      title: "Borrador",
      date: "2026-04-01T00:00:00Z",
      tags: ["Soberanía"],
      draft: true,
    }),
    "notas.txt": "no es contenido",
  };
}

let files: Record<string, string>;

beforeEach(() => {
  vi.clearAllMocks();
  files = baseFiles();
  fsMock.readdir.mockImplementation(async () => Object.keys(files));
  fsMock.readFile.mockImplementation(async (file: string) => {
    const name = path.basename(file);
    const source = files[name];
    if (source === undefined) throw enoent();
    return source;
  });
});

describe("calculateReadingTime", () => {
  it("devuelve 1 minuto para contenido vacío o mínimo", () => {
    expect(calculateReadingTime("")).toBe(1);
    expect(calculateReadingTime("   \n\t ")).toBe(1);
    expect(calculateReadingTime("hola mundo")).toBe(1);
  });

  it("calcula 200 palabras por minuto con redondeo hacia arriba", () => {
    expect(calculateReadingTime("palabra ".repeat(200))).toBe(1);
    expect(calculateReadingTime("palabra ".repeat(201))).toBe(2);
    expect(calculateReadingTime("palabra ".repeat(450))).toBe(3);
  });

  it("ignora bloques de código e inline code", () => {
    const codeBlock = "```ts\nconst a = 1;\nconst b = 2;\n```";
    expect(calculateReadingTime(codeBlock)).toBe(1);
    expect(calculateReadingTime("Usa `pnpm test` para ejecutar.")).toBe(1);
  });

  it("ignora imágenes pero cuenta el texto de los enlaces", () => {
    expect(calculateReadingTime("![texto alternativo](https://example.test/imagen.png)")).toBe(1);

    const linkOnly = "[texto](https://example.test/pagina)";
    expect(calculateReadingTime(linkOnly)).toBe(1);

    const manyLinks = Array.from(
      { length: 210 },
      (_, index) => `[enlace${index}](https://x.test)`,
    ).join(" ");
    expect(calculateReadingTime(manyLinks)).toBe(2);
  });

  it("descarta la sintaxis markdown de encabezados, listas y énfasis", () => {
    const markdown = "## Título\n\n- uno\n- dos\n\n**negrita** y _cursiva_";
    expect(calculateReadingTime(markdown)).toBe(1);
  });
});

describe("getContentCollection", () => {
  it("devuelve los artículos ordenados por fecha descendente y excluye borradores", async () => {
    const items = await getContentCollection("opinion");

    expect(items.map((item) => item.slug)).toEqual(["b", "c", "a"]);
    expect(items.map((item) => item.frontmatter.title)).toEqual(["Beta", "Gamma", "Alfa"]);
    expect(items.every((item) => item.frontmatter.draft === false)).toBe(true);
  });

  it("filtra extensiones no markdown y calcula el readingTime del cuerpo", async () => {
    files["largo.mdx"] = mdx(
      { title: "Largo", date: "2026-05-01T00:00:00Z", tags: [] },
      "palabra ".repeat(450),
    );

    const items = await getContentCollection("opinion");
    const largo = items.find((item) => item.slug === "largo");

    expect(items.map((item) => item.slug)).not.toContain("notas");
    expect(largo?.readingTime).toBe(3);
  });

  it("devuelve [] si el directorio de contenido no existe", async () => {
    fsMock.readdir.mockRejectedValueOnce(enoent());
    await expect(getContentCollection("opinion")).resolves.toEqual([]);
  });

  it("propaga errores distintos de ENOENT", async () => {
    const error = Object.assign(new Error("permiso denegado"), { code: "EACCES" });
    fsMock.readdir.mockRejectedValueOnce(error);
    await expect(getContentCollection("opinion")).rejects.toThrow("permiso denegado");
  });

  it("falla si el frontmatter no cumple el esquema", async () => {
    files["roto.mdx"] = "---\ntitle: 42\n---\n\nSin fecha válida.";
    const items = getContentCollection("opinion");
    await expect(items).rejects.toThrow();
  });
});

describe("getRawContent", () => {
  it("devuelve frontmatter, cuerpo y readingTime", async () => {
    const item = await getRawContent("opinion", "a");

    expect(item).not.toBeNull();
    expect(item?.slug).toBe("a");
    expect(item?.frontmatter.title).toBe("Alfa");
    expect(item?.content.trim()).toBe("Cuerpo del artículo.");
    expect(item?.readingTime).toBe(1);
  });

  it("encuentra la extensión .md cuando no existe .mdx", async () => {
    const item = await getRawContent("opinion", "c");
    expect(item?.frontmatter.title).toBe("Gamma");
  });

  it("devuelve null para borradores y slugs inexistentes", async () => {
    await expect(getRawContent("opinion", "draft")).resolves.toBeNull();
    await expect(getRawContent("opinion", "no-existe")).resolves.toBeNull();
  });
});

describe("getAllSlugs", () => {
  it("lista solo los slugs publicados", async () => {
    await expect(getAllSlugs("opinion")).resolves.toEqual(["b", "c", "a"]);
  });
});

describe("getRelatedContent", () => {
  it("ordena por número de etiquetas compartidas y respeta el límite", async () => {
    const related = await getRelatedContent("opinion", "b", 1);
    expect(related.map((item) => item.slug)).toEqual(["c"]);
  });

  it("mantiene el orden de recencia cuando hay empate de etiquetas", async () => {
    const related = await getRelatedContent("opinion", "a");
    expect(related.map((item) => item.slug)).toEqual(["b", "c"]);
  });

  it("devuelve [] para un slug desconocido", async () => {
    await expect(getRelatedContent("opinion", "no-existe")).resolves.toEqual([]);
  });
});

describe("getAllTags / resolveTagLabel / getArticlesByTag", () => {
  it("deduplica y ordena las etiquetas con colación española", async () => {
    const tags = await getAllTags();
    const uniqueSorted = [...new Set(["Soberanía", "ética", "Atención", "privacidad"])].sort(
      (a, b) => a.localeCompare(b, "es"),
    );
    expect(tags).toEqual(uniqueSorted);
  });

  it("resuelve la etiqueta por nombre exacto, slug y valor codificado", async () => {
    await expect(resolveTagLabel("Soberanía")).resolves.toBe("Soberanía");
    await expect(resolveTagLabel("soberania")).resolves.toBe("Soberanía");
    await expect(resolveTagLabel(encodeURIComponent("Soberanía"))).resolves.toBe("Soberanía");
    await expect(resolveTagLabel("privacidad")).resolves.toBe("privacidad");
  });

  it("devuelve null cuando la etiqueta no existe", async () => {
    await expect(resolveTagLabel("inexistente")).resolves.toBeNull();
  });

  it("devuelve los artículos de una etiqueta ordenados por fecha", async () => {
    const articles = await getArticlesByTag("soberania");

    expect(articles.map((article) => article.slug)).toEqual(["b", "a"]);
    expect(articles.every((article) => article.type === "opinion")).toBe(true);
    expect(articles[0]?.frontmatter.tags).toContain("Soberanía");
  });

  it("usa el parámetro tal cual cuando no se puede resolver", async () => {
    await expect(getArticlesByTag("inexistente")).resolves.toEqual([]);
  });
});
