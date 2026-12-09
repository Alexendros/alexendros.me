export interface ToCItem {
  id: string;
  text: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * Algoritmo que MATCHEA github-slugger (el que usa rehype-slug v6+) sobre el
 * TEXTO PLANO del encabezado: minúsculas, sin etiquetas ni puntuación ASCII,
 * espacios → guiones. A diferencia del slug ASCII antiguo, conserva letras
 * acentuadas y ñ (`Qué es` → `qué-es`), que es lo que emite `rehype-slug`.
 *
 * Antes de slugificar se elimina el marcado inline de Markdown para que el id
 * coincida con el texto renderizado (`**foo**` → `foo`, `[foo](url)` → `foo`).
 */
function plainHeadingText(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/<\/?[^>]+>/g, "")
    .replace(/[*_~]{1,3}/g, "")
    .trim();
}

function matchSlugify(text: string): string {
  return plainHeadingText(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s+/g, "-");
}

export function extractToc(markdown: string, minLevel = 2, maxLevel = 3): ToCItem[] {
  const safeMin = Math.max(1, Math.min(6, minLevel));
  const safeMax = Math.max(safeMin, Math.min(6, maxLevel));
  const headingRegex = new RegExp(`^(#{${safeMin},${safeMax}})\\s+(.+)$`, "gm");
  const items: ToCItem[] = [];
  let match: RegExpExecArray | null;

  while ((match = headingRegex.exec(markdown)) !== null) {
    const hashes = match[1] ?? "";
    const text = (match[2] ?? "").trim();
    const level = hashes.length as ToCItem["level"];
    items.push({ id: matchSlugify(text), text, level });
  }

  return items;
}
