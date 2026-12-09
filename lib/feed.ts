import type { CollectionType, Frontmatter } from "@/lib/content/types";

interface FeedSite {
  name: string;
  description: string;
  url: string;
  email: string;
}

interface FeedItem {
  slug: string;
  frontmatter: Frontmatter;
}

interface FeedOptions {
  site: FeedSite;
  collections: Record<CollectionType, FeedItem[]>;
}

interface JsonFeedItem {
  id: string;
  url: string;
  title: string;
  summary: string;
  date_published: string;
  image: string;
}

interface JsonFeed {
  version: "https://jsonfeed.org/version/1.1";
  title: string;
  home_page_url: string;
  feed_url: string;
  description: string;
  language: string;
  items: JsonFeedItem[];
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function itemUrl(site: FeedSite, type: CollectionType, slug: string): string {
  return `${site.url}/${type}/${slug}`;
}

function itemImageUrl(site: FeedSite, type: CollectionType, slug: string): string {
  return `${itemUrl(site, type, slug)}/opengraph-image`;
}

function itemDescription(frontmatter: Frontmatter): string {
  return frontmatter.description ?? frontmatter.title;
}

function rssItemXml(site: FeedSite, type: CollectionType, slug: string, frontmatter: Frontmatter) {
  const url = itemUrl(site, type, slug);
  const image = itemImageUrl(site, type, slug);
  const description = itemDescription(frontmatter);
  const pubDate = new Date(frontmatter.date).toUTCString();
  return `    <item>
      <title>${escapeXml(frontmatter.title)}</title>
      <link>${escapeXml(url)}</link>
      <description>${escapeXml(description)}</description>
      <pubDate>${pubDate}</pubDate>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <media:content url="${escapeXml(image)}" medium="image" type="image/png" />
    </item>`;
}

function atomEntryXml(
  site: FeedSite,
  type: CollectionType,
  slug: string,
  frontmatter: Frontmatter,
) {
  const url = itemUrl(site, type, slug);
  const image = itemImageUrl(site, type, slug);
  const description = itemDescription(frontmatter);
  const updated = new Date(frontmatter.date).toISOString();
  return `  <entry>
    <title>${escapeXml(frontmatter.title)}</title>
    <link rel="alternate" type="text/html" href="${escapeXml(url)}" />
    <link rel="enclosure" type="image/png" href="${escapeXml(image)}" />
    <id>${escapeXml(url)}</id>
    <updated>${updated}</updated>
    <summary>${escapeXml(description)}</summary>
  </entry>`;
}

function jsonFeedItem(
  site: FeedSite,
  type: CollectionType,
  slug: string,
  frontmatter: Frontmatter,
): JsonFeedItem {
  return {
    id: itemUrl(site, type, slug),
    url: itemUrl(site, type, slug),
    title: frontmatter.title,
    summary: itemDescription(frontmatter),
    date_published: new Date(frontmatter.date).toISOString(),
    image: itemImageUrl(site, type, slug),
  };
}

function jsonFeed(
  title: string,
  homePageUrl: string,
  feedUrl: string,
  description: string,
  items: JsonFeedItem[],
): string {
  const feed: JsonFeed = {
    version: "https://jsonfeed.org/version/1.1",
    title,
    home_page_url: homePageUrl,
    feed_url: feedUrl,
    description,
    language: "es",
    items,
  };
  return `${JSON.stringify(feed, null, 2)}\n`;
}

export function generateFeeds({ site, collections }: FeedOptions): {
  rss: string;
  atom: string;
  json: string;
} {
  const items = (Object.entries(collections) as [CollectionType, FeedItem[]][])
    .flatMap(([type, list]) => list.map((item) => ({ type, item })))
    .sort(
      (a, b) =>
        new Date(b.item.frontmatter.date).getTime() - new Date(a.item.frontmatter.date).getTime(),
    );

  const lastBuildDate = new Date().toUTCString();
  const lastBuildIso = new Date().toISOString();
  const feedUrl = `${site.url}/feed.xml`;
  const atomUrl = `${site.url}/feed.atom`;
  const jsonUrl = `${site.url}/feed.json`;

  const rssItems = items
    .map(({ type, item }) => rssItemXml(site, type, item.slug, item.frontmatter))
    .join("\n");

  const atomItems = items
    .map(({ type, item }) => atomEntryXml(site, type, item.slug, item.frontmatter))
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(site.name)}</title>
    <link>${escapeXml(site.url)}</link>
    <description>${escapeXml(site.description)}</description>
    <language>es</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <atom:link href="${escapeXml(atomUrl)}" rel="alternate" type="application/atom+xml" />
    <atom:link href="${escapeXml(jsonUrl)}" rel="alternate" type="application/feed+json" />
${rssItems}
  </channel>
</rss>`;

  const atom = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(site.name)}</title>
  <link rel="alternate" type="text/html" href="${escapeXml(site.url)}" />
  <link rel="self" type="application/atom+xml" href="${escapeXml(atomUrl)}" />
  <link rel="alternate" type="application/feed+json" href="${escapeXml(jsonUrl)}" />
  <id>${escapeXml(site.url)}</id>
  <updated>${lastBuildIso}</updated>
  <subtitle>${escapeXml(site.description)}</subtitle>
  <author>
    <name>${escapeXml(site.name)}</name>
    <email>${escapeXml(site.email)}</email>
  </author>
${atomItems}
</feed>`;

  const json = jsonFeed(
    site.name,
    site.url,
    jsonUrl,
    site.description,
    items.map(({ type, item }) => jsonFeedItem(site, type, item.slug, item.frontmatter)),
  );

  return { rss, atom, json };
}

function collectionFeedRss(
  site: FeedSite,
  type: CollectionType,
  label: string,
  items: FeedItem[],
): string {
  const lastBuildDate = new Date().toUTCString();
  const feedUrl = `${site.url}/feed-${type}.xml`;
  const rssItems = items
    .map((item) => rssItemXml(site, type, item.slug, item.frontmatter))
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(label)} · ${escapeXml(site.name)}</title>
    <link>${escapeXml(site.url)}/${type}</link>
    <description>${escapeXml(label)} — ${escapeXml(site.description)}</description>
    <language>es</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <atom:link href="${escapeXml(site.url)}/feed-${type}.atom" rel="alternate" type="application/atom+xml" />
    <atom:link href="${escapeXml(site.url)}/feed-${type}.json" rel="alternate" type="application/feed+json" />
${rssItems}
  </channel>
</rss>`;
}

function collectionFeedAtom(
  site: FeedSite,
  type: CollectionType,
  label: string,
  items: FeedItem[],
): string {
  const lastBuildIso = new Date().toISOString();
  const atomUrl = `${site.url}/feed-${type}.atom`;
  const atomItems = items
    .map((item) => atomEntryXml(site, type, item.slug, item.frontmatter))
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(label)} · ${escapeXml(site.name)}</title>
  <link rel="alternate" type="text/html" href="${escapeXml(site.url)}/${type}" />
  <link rel="self" type="application/atom+xml" href="${escapeXml(atomUrl)}" />
  <link rel="alternate" type="application/feed+json" href="${escapeXml(site.url)}/feed-${type}.json" />
  <id>${escapeXml(site.url)}/${type}</id>
  <updated>${lastBuildIso}</updated>
  <subtitle>${escapeXml(label)} — ${escapeXml(site.description)}</subtitle>
  <author>
    <name>${escapeXml(site.name)}</name>
    <email>${escapeXml(site.email)}</email>
  </author>
${atomItems}
</feed>`;
}

export function generateCollectionFeeds(
  site: FeedSite,
  type: CollectionType,
  label: string,
  items: FeedItem[],
): { rss: string; atom: string; json: string } {
  return {
    rss: collectionFeedRss(site, type, label, items),
    atom: collectionFeedAtom(site, type, label, items),
    json: jsonFeed(
      `${label} · ${site.name}`,
      `${site.url}/${type}`,
      `${site.url}/feed-${type}.json`,
      `${label} — ${site.description}`,
      items.map((item) => jsonFeedItem(site, type, item.slug, item.frontmatter)),
    ),
  };
}
