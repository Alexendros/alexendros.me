import fs from "node:fs/promises";
import path from "node:path";
import { getAllTags, getContentCollection } from "@/lib/content/loader";
import { tagPath } from "@/lib/seo/tags";
import { siteConfig } from "@/lib/site";

const BASE = siteConfig.url;
const NOW = new Date().toISOString().split("T")[0] ?? new Date().toISOString().slice(0, 10);
const IMAGE_LICENSE = "https://creativecommons.org/licenses/by-nc-sa/4.0/";

function urlEntry(loc: string, lastmod: string, changefreq: string, priority: string) {
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

function urlEntryWithImage(
  loc: string,
  lastmod: string,
  changefreq: string,
  priority: string,
  imageUrl: string,
  imageTitle: string,
  imageCaption: string,
) {
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
    <image:image>
      <image:loc>${imageUrl}</image:loc>
      <image:title>${escapeXml(imageTitle)}</image:title>
      <image:caption>${escapeXml(imageCaption)}</image:caption>
      <image:license>${IMAGE_LICENSE}</image:license>
    </image:image>
  </url>`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sitemapXml(urls: string, withImageNamespace = false) {
  const ns = withImageNamespace
    ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'
    : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${ns}>
${urls}
</urlset>
`;
}

function sitemapIndex(entries: string) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>
`;
}

async function main() {
  const opinion = await getContentCollection("opinion");
  const tags = await getAllTags();

  const tagEntries = tags.flatMap((tag) => {
    const path = tagPath(tag);
    return [
      urlEntry(`${BASE}${path}`, NOW, "weekly", "0.5"),
      urlEntry(`${BASE}/en${path}`, NOW, "weekly", "0.4"),
    ];
  });

  const pages = [
    urlEntry(`${BASE}/`, NOW, "monthly", "1.0"),
    urlEntry(`${BASE}/opinion`, NOW, "weekly", "0.8"),
    urlEntry(`${BASE}/tags`, NOW, "monthly", "0.6"),
    urlEntry(`${BASE}/legal/aviso-legal`, NOW, "yearly", "0.2"),
    urlEntry(`${BASE}/legal/privacidad`, NOW, "yearly", "0.2"),
    urlEntry(`${BASE}/legal/cookies`, NOW, "yearly", "0.2"),
    urlEntry(`${BASE}/legal/licencia`, NOW, "yearly", "0.3"),
    urlEntry(`${BASE}/en`, NOW, "monthly", "0.9"),
    urlEntry(`${BASE}/en/opinion`, NOW, "weekly", "0.7"),
    urlEntry(`${BASE}/en/tags`, NOW, "monthly", "0.5"),
    urlEntry(`${BASE}/en/legal/aviso-legal`, NOW, "yearly", "0.2"),
    urlEntry(`${BASE}/en/legal/privacidad`, NOW, "yearly", "0.2"),
    urlEntry(`${BASE}/en/legal/cookies`, NOW, "yearly", "0.2"),
    urlEntry(`${BASE}/en/legal/licencia`, NOW, "yearly", "0.3"),
    ...tagEntries,
  ].join("\n");

  await fs.writeFile(
    path.join(process.cwd(), "public", "sitemap-pages.xml"),
    sitemapXml(pages),
    "utf-8",
  );

  const opinionUrls = [
    urlEntry(`${BASE}/opinion`, NOW, "weekly", "0.8"),
    urlEntry(`${BASE}/en/opinion`, NOW, "weekly", "0.7"),
    ...opinion.flatMap((a) => [
      urlEntryWithImage(
        `${BASE}/opinion/${a.slug}`,
        a.frontmatter.date ?? NOW,
        "monthly",
        "0.7",
        `${BASE}/opinion/${a.slug}/opengraph-image`,
        a.frontmatter.title,
        a.frontmatter.description ?? a.frontmatter.title,
      ),
      urlEntry(`${BASE}/en/opinion/${a.slug}`, a.frontmatter.date ?? NOW, "monthly", "0.6"),
    ]),
  ].join("\n");

  await fs.writeFile(
    path.join(process.cwd(), "public", "sitemap-opinion.xml"),
    sitemapXml(opinionUrls, true),
    "utf-8",
  );

  const index = [
    `<sitemap><loc>${BASE}/sitemap-pages.xml</loc><lastmod>${NOW}</lastmod></sitemap>`,
    `<sitemap><loc>${BASE}/sitemap-opinion.xml</loc><lastmod>${NOW}</lastmod></sitemap>`,
  ].join("\n");

  await fs.writeFile(
    path.join(process.cwd(), "public", "sitemap.xml"),
    sitemapIndex(index),
    "utf-8",
  );

  console.log(
    "Sitemaps generated:\n  public/sitemap.xml (index)\n  public/sitemap-pages.xml\n  public/sitemap-opinion.xml (with images)",
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
