import { z } from "zod";

/**
 * Contrato de frontmatter de contenido MDX.
 * Fuente única de verdad para el loader y los scripts de generación.
 */
export const FrontmatterSchema = z.object({
  title: z.string(),
  date: z.string().datetime(),
  tags: z.array(z.string()).default([]),
  description: z.string().optional(),
  status: z.string().optional(),
  canonical: z.string().url().optional(),
  draft: z.boolean().default(false),
});

export type Frontmatter = z.infer<typeof FrontmatterSchema>;
