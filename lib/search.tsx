import type { ReactNode } from "react";
import type { SearchIndexItem } from "@/lib/schemas/search-index";

export interface ScoredResult {
  item: SearchIndexItem;
  score: number;
}

/**
 * Descarga el índice estático. Único punto de acceso para el diálogo y la
 * página `/search`, de modo que el manejo de errores no se duplique.
 */
export async function loadSearchIndex(signal?: AbortSignal): Promise<SearchIndexItem[]> {
  const res = await fetch("/search-index.json", signal ? { signal } : undefined);
  if (!res.ok) throw new Error(`search index HTTP ${res.status}`);
  return (await res.json()) as SearchIndexItem[];
}

/** Normaliza para comparar sin depender de mayúsculas ni diacríticos. */
export function foldSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

const ACCENT_CLASSES: Record<string, string> = {
  a: "aáàä",
  e: "eéèë",
  i: "iíìï",
  o: "oóòö",
  u: "uúùü",
  n: "nñ",
  c: "cç",
};

/** Regex que acepta la letra con o sin diacrítico, para resaltar coincidencias. */
function accentInsensitivePattern(query: string): string {
  return Array.from(query)
    .map((char) => {
      const base = foldSearchText(char);
      const variants = ACCENT_CLASSES[base];
      if (variants) return `[${variants}]`;
      return char.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
}

/** Envuelve las coincidencias de `query` en `<mark>` para el resaltado. */
export function highlightMatches(text: string, query: string): ReactNode {
  if (!query.trim()) return text;
  const pattern = accentInsensitivePattern(query.trim());
  const parts = text.split(new RegExp(`(${pattern})`, "gi"));
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="bg-primary/20 text-foreground rounded-sm px-0.5">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/**
 * Extracto centrado en la primera coincidencia de `query`. La búsqueda se hace
 * sobre texto plegado y se recorta el original por posiciones equivalentes.
 */
export function contentSnippet(content: string, query: string, maxLength = 150): string {
  if (!query.trim()) return content.slice(0, maxLength) + (content.length > maxLength ? "..." : "");
  const idx = foldSearchText(content).indexOf(foldSearchText(query.trim()));
  if (idx === -1) return content.slice(0, maxLength) + (content.length > maxLength ? "..." : "");

  const start = Math.max(0, idx - 60);
  const end = Math.min(content.length, idx + query.trim().length + 60);
  let snippet = content.slice(start, end);
  if (start > 0) snippet = "…" + snippet;
  if (end < content.length) snippet += "…";
  return snippet;
}

/**
 * Puntúa el índice local: título > etiquetas > descripción > cuerpo.
 * Compartido por el diálogo (Ctrl/⌘K) y la página `/search`. Ignora
 * mayúsculas y diacríticos: «soberania» encuentra «Soberanía».
 */
export function searchIndex(items: SearchIndexItem[], query: string): ScoredResult[] {
  const q = foldSearchText(query).trim();
  if (!q) return [];

  return items
    .map((item) => {
      let score = 0;
      const titleLower = foldSearchText(item.title);
      const descLower = foldSearchText(item.description);
      const tagLower = foldSearchText(item.tags.join(" "));
      const contentLower = foldSearchText(item.content);

      if (titleLower.includes(q)) score += 100;
      if (titleLower.startsWith(q)) score += 50;
      if (tagLower.includes(q)) score += 30;
      if (descLower.includes(q)) score += 20;
      if (contentLower.includes(q)) score += 10;

      return { item, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score);
}
