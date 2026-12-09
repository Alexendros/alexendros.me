import type { Metadata } from "next";
import { generateStaticParams as gen, OpinionArticleView } from "@/app/opinion/[slug]/page";
import { getRawContent } from "@/lib/content/loader";
import { siteConfig } from "@/lib/site";
import { articleOgImageUrl } from "@/lib/seo/og";
import { hreflangAlternates } from "@/lib/seo/hreflang";

export const generateStaticParams = gen;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getRawContent("opinion", slug);
  if (!article) return {};
  const alts = hreflangAlternates(`/opinion/${slug}`, { esOnly: true });
  const og = articleOgImageUrl("opinion", slug);
  return {
    title: article.frontmatter.title,
    description: article.frontmatter.description ?? article.frontmatter.title,
    // El artículo canónico es el ES; esta ruta EN se conserva para navegación
    // pero no se anuncia como versión traducida.
    alternates: { canonical: alts.canonical, languages: alts.languages },
    openGraph: {
      title: `${article.frontmatter.title} · Alexendros`,
      description: article.frontmatter.description ?? article.frontmatter.title,
      type: "article",
      publishedTime: article.frontmatter.date,
      modifiedTime: article.frontmatter.date,
      tags: article.frontmatter.tags,
      url: `${siteConfig.url}/en/opinion/${slug}`,
      images: [og],
      locale: "en_US",
      siteName: siteConfig.name,
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.frontmatter.title} · Alexendros`,
      description: article.frontmatter.description ?? article.frontmatter.title,
      images: [og],
    },
  };
}

export default async function EnOpinionArticle({ params }: Props) {
  const { slug } = await params;
  return <OpinionArticleView slug={slug} locale="en" />;
}
