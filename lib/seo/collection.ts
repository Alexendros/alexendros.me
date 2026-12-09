import { siteConfig } from "@/lib/site";

/** Stable Schema.org node ids shared by every JSON-LD block on the site. */
export const SITE_NODE_IDS = {
  website: `${siteConfig.url}/#website`,
  person: `${siteConfig.url}/#person`,
} as const;

export type JsonLdLanguage = "es" | "en";

export interface CollectionArticleRef {
  title: string;
  url: string;
  description?: string | undefined;
  date?: string | undefined;
}

interface CollectionPageInput {
  url: string;
  name: string;
  description?: string | undefined;
  inLanguage: JsonLdLanguage;
  articles: CollectionArticleRef[];
}

interface ItemListInput {
  url: string;
  name: string;
  description?: string | undefined;
  inLanguage: JsonLdLanguage;
  articles: CollectionArticleRef[];
}

function listItems(articles: CollectionArticleRef[]) {
  return articles.map((article, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: article.url,
    name: article.title,
  }));
}

function articleParts(articles: CollectionArticleRef[]) {
  return articles.map((article) => ({
    "@type": "Article",
    "@id": article.url,
    url: article.url,
    headline: article.title,
    ...(article.description ? { description: article.description } : {}),
    ...(article.date ? { datePublished: article.date } : {}),
  }));
}

/**
 * CollectionPage with `hasPart` article references, an `ItemList` as
 * `mainEntity` and `isPartOf` pointing at the site-level WebSite node.
 */
export function buildCollectionPageJsonLd({
  url,
  name,
  description,
  inLanguage,
  articles,
}: CollectionPageInput) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collectionpage`,
    url,
    name,
    ...(description ? { description } : {}),
    inLanguage,
    isPartOf: { "@id": SITE_NODE_IDS.website },
    about: { "@id": SITE_NODE_IDS.person },
    hasPart: articleParts(articles),
    mainEntity: {
      "@type": "ItemList",
      "@id": `${url}#articles`,
      numberOfItems: articles.length,
      itemListElement: listItems(articles),
    },
  };
}

/** Standalone ItemList for index/detail pages that list articles by tag. */
export function buildItemListJsonLd({
  url,
  name,
  description,
  inLanguage,
  articles,
}: ItemListInput) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${url}#itemlist`,
    url,
    name,
    ...(description ? { description } : {}),
    inLanguage,
    numberOfItems: articles.length,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    isPartOf: { "@id": SITE_NODE_IDS.website },
    itemListElement: listItems(articles),
  };
}
