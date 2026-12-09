import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

/**
 * Static export emits `out/robots.txt` at build time.
 * `/_next/` is intentionally crawlable: Google needs the JS/CSS bundles to
 * render the static pages. `/search` is `noindex` at the page level but remains
 * allowed so the `SearchAction` target can be used.
 */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: "alexendros.me",
  };
}
