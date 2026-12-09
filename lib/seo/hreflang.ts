import { siteConfig } from "@/lib/site";

interface HreflangOptions {
  /**
   * El cuerpo editorial solo existe en español (p. ej. un artículo de opinión:
   * el chrome se traduce, el texto no). Declara únicamente `es` + `x-default`
   * para no anunciar una traducción inexistente.
   */
  esOnly?: boolean;
}

/** Absolute path starting with `/`, no trailing slash except root. */
export function hreflangAlternates(
  esPath: string,
  { esOnly = false }: HreflangOptions = {},
): {
  canonical: string;
  languages: Record<string, string>;
} {
  const path = esPath === "/" ? "" : esPath.replace(/\/$/, "");
  const esUrl = `${siteConfig.url}${path || "/"}`.replace(/([^:]\/)\/+/g, "$1");
  const trimmedEsUrl =
    esUrl.endsWith("/") && esUrl !== `${siteConfig.url}/` ? esUrl.slice(0, -1) : esUrl;

  if (esOnly) {
    return {
      canonical: path || "/",
      languages: {
        es: trimmedEsUrl,
        "x-default": trimmedEsUrl,
      },
    };
  }

  const enPath = path ? `/en${path}` : "/en";
  const enUrl = `${siteConfig.url}${enPath}`;

  return {
    canonical: path || "/",
    languages: {
      es: trimmedEsUrl,
      en: enUrl,
      "x-default": trimmedEsUrl,
    },
  };
}
