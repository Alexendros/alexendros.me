import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { LegalFaqJsonLd } from "@/components/legal-faq-json-ld";
import { siteConfig } from "@/lib/site";
import { hreflangAlternates } from "@/lib/seo/hreflang";
import { rootOgImageUrl } from "@/lib/seo/og";

const alts = hreflangAlternates("/legal/licencia");

export const metadata: Metadata = {
  title: "Licence",
  description:
    "Licences for the content and source code of alexendros.me: CC BY-NC-SA 4.0 and MIT.",
  alternates: { canonical: "/en/legal/licencia", languages: alts.languages },
  openGraph: {
    title: "Licence · Alexendros",
    description:
      "Licences for the content and source code of alexendros.me: CC BY-NC-SA 4.0 and MIT.",
    type: "website",
    url: `${siteConfig.url}/en/legal/licencia`,
    images: [rootOgImageUrl()],
    locale: "en_US",
    siteName: siteConfig.name,
  },
  twitter: { card: "summary_large_image", images: [rootOgImageUrl()] },
};

export default function LicencePage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "Licence", href: `${siteConfig.url}/en/legal/licencia` }]}
      />
      <LegalFaqJsonLd page="licencia" locale="en" />
      <h1>Licence</h1>

      <p>
        Two kinds of work coexist on this site with different licences: the editorial content and
        the source code. Each has its own terms.
      </p>

      <section aria-labelledby="lic-contenido">
        <h2 id="lic-contenido">What licence applies to the editorial content?</h2>
        <p>
          Original articles, texts and illustrations are published under the{" "}
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
            target="_blank"
            rel="noopener noreferrer license"
          >
            Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
          </a>{" "}
          licence.
        </p>
        <ul>
          <li>
            <strong>Attribution</strong> — credit Alejandro Domingo Agustí (Alexendros), link to the
            licence and indicate whether you made changes.
          </li>
          <li>
            <strong>NonCommercial</strong> — you may not use the material for commercial purposes.
          </li>
          <li>
            <strong>ShareAlike</strong> — if you adapt the material, you must distribute your
            contribution under the same licence.
          </li>
        </ul>
        <p>
          Full legal text:{" "}
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.en"
            target="_blank"
            rel="noopener noreferrer"
          >
            creativecommons.org/licenses/by-nc-sa/4.0/legalcode.en
          </a>
          .
        </p>
      </section>

      <section aria-labelledby="lic-codigo">
        <h2 id="lic-codigo">What licence applies to the source code?</h2>
        <p>
          The source code of this site is published under the{" "}
          <a href="https://opensource.org/license/mit" target="_blank" rel="noopener noreferrer">
            MIT
          </a>{" "}
          licence, which allows using, copying, modifying and distributing the software, including
          for commercial purposes, provided the copyright and licence notice is retained.
        </p>
        <p>
          Licence text:{" "}
          <a href="https://opensource.org/license/mit" target="_blank" rel="noopener noreferrer">
            opensource.org/license/mit
          </a>
          .
        </p>
      </section>

      <section aria-labelledby="lic-exclusiones">
        <h2 id="lic-exclusiones">What is not covered by the licences?</h2>
        <p>
          Neither licence covers the owner's name, logo or distinctive signs. Nor do they cover
          third-party materials — fonts, software libraries and graphic resources — which are
          governed by their own licences.
        </p>
      </section>

      <section aria-labelledby="lic-spdx">
        <h2 id="lic-spdx">Which SPDX identifiers are used?</h2>
        <p>
          The repository declares its licences with SPDX identifiers: <code>MIT</code> for the
          source code and <code>CC-BY-NC-SA-4.0</code> for the editorial content and the design
          manual resources, through the <code>REUSE.toml</code> file and the texts in{" "}
          <code>LICENSES/</code>. The bundled fonts are distributed under the SIL Open Font License
          1.1 (<code>OFL-1.1</code>).
        </p>
      </section>

      <section aria-labelledby="lic-contacto">
        <h2 id="lic-contacto">How can I ask about using these materials?</h2>
        <p>
          If you have any questions about the use of these materials, write to me at{" "}
          <a href="mailto:contacto@alexendros.me">contacto@alexendros.me</a>.
        </p>
        <p>
          <em>Last reviewed: December 2026 (2026-12).</em>
        </p>
      </section>
    </>
  );
}
