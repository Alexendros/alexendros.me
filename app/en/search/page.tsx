import type { Metadata } from "next";
import { SearchPage } from "@/components/search-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the opinion articles on alexendros.me.",
  alternates: { canonical: "/en/search" },
  /** Empty/query-dependent results: keep out of the index, links followable. */
  robots: { index: false, follow: true },
  openGraph: {
    title: "Search · Alexendros",
    description: "Search the opinion articles on alexendros.me.",
    type: "website",
    url: `${siteConfig.url}/en/search`,
    locale: "en_US",
    siteName: siteConfig.name,
  },
};

export default function EnSearchRoute() {
  return <SearchPage />;
}
