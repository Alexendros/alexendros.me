import {
  buildCollectionPageJsonLd,
  buildItemListJsonLd,
  type CollectionArticleRef,
  type JsonLdLanguage,
} from "@/lib/seo/collection";

interface JsonLdBlockProps {
  /** Stable DOM id so validate-jsonld and tests can find the block. */
  id: string;
  data: unknown;
}

function JsonLdBlock({ id, data }: JsonLdBlockProps) {
  return (
    <script
      type="application/ld+json"
      id={id}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

interface CollectionPageJsonLdProps {
  id?: string;
  url: string;
  name: string;
  description?: string;
  inLanguage: JsonLdLanguage;
  articles: CollectionArticleRef[];
}

export function CollectionPageJsonLd({
  id = "collection-page-json-ld",
  url,
  name,
  description,
  inLanguage,
  articles,
}: CollectionPageJsonLdProps) {
  return (
    <JsonLdBlock
      id={id}
      data={buildCollectionPageJsonLd({ url, name, description, inLanguage, articles })}
    />
  );
}

interface ItemListJsonLdProps {
  id?: string;
  url: string;
  name: string;
  description?: string;
  inLanguage: JsonLdLanguage;
  articles: CollectionArticleRef[];
}

export function ItemListJsonLd({
  id = "item-list-json-ld",
  url,
  name,
  description,
  inLanguage,
  articles,
}: ItemListJsonLdProps) {
  return (
    <JsonLdBlock
      id={id}
      data={buildItemListJsonLd({ url, name, description, inLanguage, articles })}
    />
  );
}
