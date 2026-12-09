import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

/**
 * Static export emits `out/robots.txt` at build time.
 * `/search` is the client-side search dialog target and `/_next/` holds build
 * assets; neither adds crawlable content.
 */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/search", "/_next/"],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
