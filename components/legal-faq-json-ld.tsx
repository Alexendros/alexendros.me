import { buildLegalFaqJsonLd, legalFaq, type LegalFaqPage } from "@/lib/seo/legal-faq";
import { siteConfig } from "@/lib/site";
import type { Locale } from "@/lib/i18n/types";

interface LegalFaqJsonLdProps {
  page: LegalFaqPage;
  locale?: Locale;
}

/**
 * JSON-LD FAQPage de una página legal. Las preguntas y respuestas se
 * mantienen en lib/seo/legal-faq.ts y deben coincidir con el texto visible.
 */
export function LegalFaqJsonLd({ page, locale = "es" }: LegalFaqJsonLdProps) {
  const prefix = locale === "en" ? `${siteConfig.url}/en/legal` : `${siteConfig.url}/legal`;
  const jsonLd = buildLegalFaqJsonLd(legalFaq[locale][page], `${prefix}/${page}`);

  return (
    <script
      type="application/ld+json"
      id="legal-faq-json-ld"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
