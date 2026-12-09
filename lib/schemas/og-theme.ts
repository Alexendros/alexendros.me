import { z } from "zod";

/** Paleta hexadecimal que consume Satori para las imágenes OG. */
export const OgThemeSchema = z.object({
  /** Fondo degradado, p. ej. `linear-gradient(135deg, #17130f 0%, #2a2318 100%)`. */
  background: z.string(),
  /** Color de marca para la etiqueta y el separador. */
  accent: z.string(),
  /** Color del título. */
  title: z.string(),
  /** Color de la descripción. */
  description: z.string(),
  /** Color atenuado para metadatos. */
  muted: z.string(),
});

export type OgTheme = z.infer<typeof OgThemeSchema>;
