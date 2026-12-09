import type { Metadata } from "next";
import { getAllTags, getContentCollection } from "@/lib/content/loader";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { siteConfig } from "@/lib/site";
import { LocaleLink } from "@/components/locale-link";
import { tagPath } from "@/lib/seo/tags";
import { TagsIndexHeader, BackHomeLabel } from "@/components/translated-labels";
import { rootOgImageUrl } from "@/lib/seo/og";
import { hreflangAlternates } from "@/lib/seo/hreflang";
import type { JsonLdLanguage } from "@/lib/seo/collection";

const alts = hreflangAlternates("/tags");

export const metadata: Metadata = {
  title: "Etiquetas",
  description: "Navega los artículos por etiqueta.",
  alternates: {
    canonical: alts.canonical,
    languages: alts.languages,
  },
  openGraph: {
    title: "Etiquetas · Alexendros",
    description: "Navega los artículos por etiqueta.",
    type: "website",
    url: `${siteConfig.url}/tags`,
    images: [rootOgImageUrl()],
    locale: "es_ES",
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    images: [rootOgImageUrl()],
  },
};

interface TagsIndexPageProps {
  locale?: JsonLdLanguage;
}

export default async function TagsIndexPage({ locale = "es" }: TagsIndexPageProps) {
  const tags = await getAllTags();
  const articles = await getContentCollection("opinion");
  const counts = new Map<string, number>();
  for (const article of articles) {
    for (const tag of article.frontmatter.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  const tagsWithCount = tags.map((tag) => ({ tag, count: counts.get(tag) ?? 0 }));
  const prefix = locale === "en" ? "/en" : "";
  const pageUrl = `${siteConfig.url}${prefix}/tags`;
  const itemListName = locale === "en" ? "Tags" : "Etiquetas";
  const tagListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${pageUrl}#tags`,
    name: itemListName,
    inLanguage: locale,
    numberOfItems: tags.length,
    itemListElement: tags.map((tag, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `#${tag}`,
      url: `${siteConfig.url}${prefix}${tagPath(tag)}`,
    })),
  };

  if (tags.length === 0) {
    return (
      <>
        <script
          type="application/ld+json"
          id="tags-item-list-json-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(tagListJsonLd) }}
        />
        <BreadcrumbJsonLd
          items={[
            {
              name: locale === "en" ? "Tags" : "Etiquetas",
              href: `${siteConfig.url}${prefix}/tags`,
            },
          ]}
        />
        <div className="site-shell article-shell">
          <TagsIndexHeader count={0} />
          <footer className="section-footer">
            <LocaleLink href="/" className="back-link">
              <BackHomeLabel />
            </LocaleLink>
          </footer>
        </div>
      </>
    );
  }

  return (
    <>
      <script
        type="application/ld+json"
        id="tags-item-list-json-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tagListJsonLd) }}
      />
      <BreadcrumbJsonLd
        items={[
          {
            name: locale === "en" ? "Tags" : "Etiquetas",
            href: `${siteConfig.url}${prefix}/tags`,
          },
        ]}
      />
      <div className="site-shell article-shell">
        <TagsIndexHeader count={tags.length} />

        <div className="cluster">
          {tagsWithCount.map(({ tag, count }) => (
            <LocaleLink
              key={tag}
              href={tagPath(tag)}
              className="tag-pill hover:bg-muted transition-colors no-underline"
            >
              #{tag}
              <span className="ml-1 text-xs text-muted-foreground">({count})</span>
            </LocaleLink>
          ))}
        </div>

        <footer className="section-footer">
          <LocaleLink href="/" className="back-link">
            <BackHomeLabel />
          </LocaleLink>
        </footer>
      </div>
    </>
  );
}
