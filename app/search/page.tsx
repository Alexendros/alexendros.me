import type { Metadata } from "next";
import { SearchPage } from "@/components/search-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Buscar",
  description: "Busca en los artículos de opinión de alexendros.me.",
  alternates: { canonical: "/search" },
  /** Resultados vacíos según consulta: fuera del índice, enlaces seguibles. */
  robots: { index: false, follow: true },
  openGraph: {
    title: "Buscar · Alexendros",
    description: "Busca en los artículos de opinión de alexendros.me.",
    type: "website",
    url: `${siteConfig.url}/search`,
    locale: "es_ES",
    siteName: siteConfig.name,
  },
};

export default function SearchRoute() {
  return <SearchPage />;
}
