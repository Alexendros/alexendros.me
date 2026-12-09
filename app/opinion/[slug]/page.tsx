import { notFound } from "next/navigation";
import { getRawContent, getRelatedContent, getContentCollection } from "@/lib/content/loader";
import { MarkdownRenderer } from "@/components/mdx";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { ArticleMeta } from "@/components/article-meta";
import { ArticleToc } from "@/components/article-toc";
import { extractToc } from "@/lib/content/toc";
import { siteConfig } from "@/lib/site";
import { articleOgImageUrl } from "@/lib/seo/og";
import { hreflangAlternates } from "@/lib/seo/hreflang";
import { BackOpinionLabel } from "@/components/translated-labels";
import { LocaleLink } from "@/components/locale-link";
import { RelatedArticles } from "@/components/related-articles";
import { ReadingProgress } from "@/components/reading-progress";
import { ReaderToggle } from "@/components/reader-toggle";
import { ShareArticle } from "@/components/share-article";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Restaura el modo lectura antes del primer pintado (misma clave que ReaderToggle). */
const READER_PRE_PAINT = `(function(){try{if(localStorage.getItem("ax-reader")==="on"){document.documentElement.setAttribute("data-reader","on")}}catch(e){}})()`;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const articles = await getContentCollection("opinion");
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getRawContent("opinion", slug);

  if (!article) return {};

  const alts = hreflangAlternates(`/opinion/${slug}`, { esOnly: true });

  return {
    title: article.frontmatter.title,
    description: article.frontmatter.description ?? article.frontmatter.title,
    alternates: {
      canonical: alts.canonical,
      languages: alts.languages,
    },
    openGraph: {
      title: `${article.frontmatter.title} · Alexendros`,
      description: article.frontmatter.description ?? article.frontmatter.title,
      type: "article",
      publishedTime: article.frontmatter.date,
      modifiedTime: article.frontmatter.date,
      tags: article.frontmatter.tags,
      url: `${siteConfig.url}/opinion/${slug}`,
      images: [articleOgImageUrl("opinion", slug)],
      locale: "es_ES",
      siteName: siteConfig.name,
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.frontmatter.title} · Alexendros`,
      description: article.frontmatter.description ?? article.frontmatter.title,
      images: [articleOgImageUrl("opinion", slug)],
    },
  };
}

export default async function OpinionArticle({ params }: Props) {
  const { slug } = await params;
  return <OpinionArticleView slug={slug} locale="es" />;
}

/**
 * Vista compartida ES/EN para que ambos árboles emitan el mismo HTML, pero con
 * `url`, `@id` e `inLanguage` coherentes con su prefijo real.
 */
export async function OpinionArticleView({ slug, locale }: { slug: string; locale: "es" | "en" }) {
  const article = await getRawContent("opinion", slug);

  if (!article) notFound();

  const related = (await getRelatedContent("opinion", slug, 2)).map((item) => ({
    slug: item.slug,
    title: item.frontmatter.title,
    description: item.frontmatter.description,
    readingTime: item.readingTime,
  }));
  const tocItems = extractToc(article.content);
  const ogImage = articleOgImageUrl("opinion", slug);
  const published = article.frontmatter.date;
  const prefix = locale === "en" ? "/en" : "";
  const canonicalUrl = `${siteConfig.url}${prefix}/opinion/${slug}`;
  const sectionUrl = `${siteConfig.url}${prefix}/opinion`;
  const sectionLabel = locale === "en" ? "Opinion" : "Opinión";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.frontmatter.title,
    description: article.frontmatter.description,
    datePublished: published,
    dateModified: published,
    // El cuerpo editorial sigue en español en ambos árboles; el idioma de la
    // página (chrome) no es el idioma del artículo.
    inLanguage: "es",
    keywords: article.frontmatter.tags?.join(", "),
    image: ogImage,
    author: {
      "@type": "Person",
      name: siteConfig.fullName,
      alternateName: siteConfig.name,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Person",
      name: siteConfig.fullName,
      alternateName: siteConfig.name,
      url: siteConfig.url,
    },
    url: canonicalUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
  };

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: READER_PRE_PAINT }} />
      <script
        type="application/ld+json"
        id="article-json-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: sectionLabel, href: sectionUrl },
          { name: article.frontmatter.title, href: canonicalUrl },
        ]}
      />

      <ReadingProgress targetId="article-main" />
      <div className="site-shell article-shell">
        <div className="article-nav">
          <LocaleLink href="/opinion" className="ds-caption back-link">
            <BackOpinionLabel />
          </LocaleLink>
          <ReaderToggle />
        </div>

        <div className="article-layout">
          <ArticleToc items={tocItems} />
          <article className="article-main" id="article-main" lang="es">
            <header className="article-head">
              <h1 className="headline article-title">{article.frontmatter.title}</h1>
              <ArticleMeta
                date={article.frontmatter.date}
                readingTime={article.readingTime}
                tags={article.frontmatter.tags}
              />
              <div className="article-actions">
                <ShareArticle
                  url={canonicalUrl}
                  title={article.frontmatter.title}
                  text={article.frontmatter.description}
                />
              </div>
              {article.frontmatter.description ? (
                <p className="article-lead">{article.frontmatter.description}</p>
              ) : null}
            </header>

            <MarkdownRenderer content={article.content} />
            <RelatedArticles items={related} />
          </article>
        </div>

        <footer className="section-footer">
          <LocaleLink href="/opinion" className="back-link">
            <BackOpinionLabel />
          </LocaleLink>
        </footer>
      </div>
    </>
  );
}
