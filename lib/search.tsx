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

/** Envuelve las coincidencias de `query` en `<mark>` para el resaltado. */
export function highlightMatches(text: string, query: string): ReactNode {
  if (!query.trim()) return text;
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escapedQuery})`, "gi"));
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

/** Extracto centrado en la primera coincidencia de `query`. */
export function contentSnippet(content: string, query: string, maxLength = 150): string {
  if (!query.trim()) return content.slice(0, maxLength) + (content.length > maxLength ? "..." : "");
  const lower = content.toLowerCase();
  const idx = lower.indexOf(query.toLowerCase());
  if (idx === -1) return content.slice(0, maxLength) + (content.length > maxLength ? "..." : "");

  const start = Math.max(0, idx - 60);
  const end = Math.min(content.length, idx + query.length + 60);
  let snippet = content.slice(start, end);
  if (start > 0) snippet = "…" + snippet;
  if (end < content.length) snippet += "…";
  return snippet;
}

/**
 * Puntúa el índice local: título > etiquetas > descripción > cuerpo.
 * Compartido por el diálogo (Ctrl/⌘K) y la página `/search`.
 */
export function searchIndex(items: SearchIndexItem[], query: string): ScoredResult[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  return items
    .map((item) => {
      let score = 0;
      const titleLower = item.title.toLowerCase();
      const descLower = item.description.toLowerCase();
      const tagLower = item.tags.join(" ").toLowerCase();
      const contentLower = item.content.toLowerCase();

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
