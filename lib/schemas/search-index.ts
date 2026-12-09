import { z } from "zod";

/**
 * Entrada de `public/search-index.json`.
 * El script de build la genera y el diálogo de búsqueda la consume.
 */
export const SearchIndexItemSchema = z.object({
  slug: z.string(),
  type: z.literal("opinion"),
  title: z.string(),
  description: z.string(),
  tags: z.array(z.string()),
  content: z.string(),
  /** Ruta absoluta del artículo en el sitio. */
  url: z.string(),
});

export type SearchIndexItem = z.infer<typeof SearchIndexItemSchema>;
