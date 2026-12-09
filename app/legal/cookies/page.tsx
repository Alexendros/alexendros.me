import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { LegalFaqJsonLd } from "@/components/legal-faq-json-ld";
import { siteConfig } from "@/lib/site";
import { hreflangAlternates } from "@/lib/seo/hreflang";

const alts = hreflangAlternates("/legal/cookies");

export const metadata: Metadata = {
  title: "Política de cookies",
  description:
    "Política de cookies de alexendros.me conforme al artículo 22.2 de la LSSI-CE y la Guía de la AEPD.",
  alternates: { canonical: alts.canonical, languages: alts.languages },
};

export default function CookiesPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "Política de cookies", href: `${siteConfig.url}/legal/cookies` }]}
      />
      <LegalFaqJsonLd page="cookies" />
      <h1>Política de cookies</h1>

      <p>
        alexendros.me <strong>no utiliza cookies de análisis, publicidad ni de terceros</strong>. La
        única información que se guarda en tu navegador es la necesaria para recordar tus
        preferencias de visualización y de movimiento. Por ese motivo no se muestra un banner de
        consentimiento: ninguna de las cookies empleadas requiere autorización previa según el
        artículo 22.2 de la LSSI-CE.
      </p>

      <section aria-labelledby="ck-que">
        <h2 id="ck-que">¿Qué es una cookie?</h2>
        <p>
          Una cookie es un pequeño archivo que un sitio web almacena en tu dispositivo para recordar
          información entre visitas. Las cookies que no sean estrictamente necesarias para prestar
          el servicio solicitado requieren consentimiento previo e informado.
        </p>
      </section>

      <section aria-labelledby="ck-inventario">
        <h2 id="ck-inventario">¿Qué cookies utiliza este sitio?</h2>
        <table className="legal-table">
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Titularidad</th>
              <th scope="col">Tipo</th>
              <th scope="col">Finalidad</th>
              <th scope="col">Duración</th>
              <th scope="col">Atributos</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Nombre">
                <code>ax-th</code>
              </td>
              <td data-label="Titularidad">Propia</td>
              <td data-label="Tipo">Técnica necesaria</td>
              <td data-label="Finalidad">
                Recordar el tema visual elegido (claro, oscuro o sistema)
              </td>
              <td data-label="Duración">1 año (Max-Age)</td>
              <td data-label="Atributos">
                SameSite=Strict · Secure solo en HTTPS · HttpOnly=no · Partitioned=no
              </td>
            </tr>
            <tr>
              <td data-label="Nombre">
                <code>ax-rd</code>
              </td>
              <td data-label="Titularidad">Propia</td>
              <td data-label="Tipo">Técnica necesaria</td>
              <td data-label="Finalidad">
                Recordar la preferencia de movimiento reducido aplicada
              </td>
              <td data-label="Duración">1 año (Max-Age)</td>
              <td data-label="Atributos">
                SameSite=Strict · Secure solo en HTTPS · HttpOnly=no · Partitioned=no
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          Ambas son propias, técnicas y estrictamente necesarias para conservar preferencias que la
          persona usuaria ha elegido expresamente. No identifican ni perfilan al visitante y no se
          comparten con terceros. Se crean desde JavaScript en el propio navegador, por lo que no se
          marcan como <code>HttpOnly</code>; el atributo <code>Secure</code> se aplica únicamente
          cuando la página se sirve por HTTPS y no se usa <code>Partitioned</code> (CHIPS) porque no
          hay cookies de terceros ni contenido incrustado en otros sitios.
        </p>
      </section>

      <section aria-labelledby="ck-almacenamiento">
        <h2 id="ck-almacenamiento">¿Qué otros datos guarda el navegador?</h2>
        <p>
          Además de las cookies, el sitio usa el almacenamiento local del navegador mediante{" "}
          <code>localStorage</code>. No se transmite a ningún servidor y contiene estas claves:
        </p>
        <table className="legal-table">
          <thead>
            <tr>
              <th scope="col">Clave</th>
              <th scope="col">Contenido</th>
              <th scope="col">Finalidad</th>
              <th scope="col">Duración</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Clave">
                <code>theme</code>
              </td>
              <td data-label="Contenido">light, dark o system</td>
              <td data-label="Finalidad">Tema visual, como respaldo de la cookie ax-th</td>
              <td data-label="Duración">Hasta que la borres</td>
            </tr>
            <tr>
              <td data-label="Clave">
                <code>ax-locale</code>
              </td>
              <td data-label="Contenido">es o en</td>
              <td data-label="Finalidad">Idioma de la interfaz</td>
              <td data-label="Duración">Hasta que la borres</td>
            </tr>
            <tr>
              <td data-label="Clave">
                <code>anti-monetization-dismissed</code>
              </td>
              <td data-label="Contenido">true</td>
              <td data-label="Finalidad">Recordar que cerraste el aviso informativo</td>
              <td data-label="Duración">Hasta que la borres</td>
            </tr>
            <tr>
              <td data-label="Clave">
                <code>motion</code>
              </td>
              <td data-label="Contenido">on u off (la clave se elimina con el modo automático)</td>
              <td data-label="Finalidad">Pausar o reanudar las animaciones decorativas</td>
              <td data-label="Duración">Hasta que la borres</td>
            </tr>
            <tr>
              <td data-label="Clave">
                <code>ax-reader</code>
              </td>
              <td data-label="Contenido">on u off</td>
              <td data-label="Finalidad">Recordar el modo lectura inmersivo de los artículos</td>
              <td data-label="Duración">Hasta que la borres</td>
            </tr>
          </tbody>
        </table>
        <p>
          El tema se guarda a la vez en la cookie <code>ax-th</code> y en la clave{" "}
          <code>theme</code>; el movimiento reducido, en la cookie <code>ax-rd</code>, y la elección
          explícita de pausa, en la clave <code>motion</code>. El idioma, el cierre del aviso y el
          modo lectura solo viven en <code>localStorage</code>. Nada de esto se envía al servidor.
        </p>
        <p>
          El sitio ofrece una versión instalable (PWA) que guarda en caché los archivos necesarios
          para funcionar sin conexión. Las cachés actuales (<code>ax-static-v4</code>,{" "}
          <code>ax-pages-v4</code> y <code>ax-data-v4</code>) contienen únicamente contenido del
          propio sitio y se eliminan al desinstalar la aplicación o limpiar los datos del navegador.
        </p>
      </section>

      <section aria-labelledby="ck-analitica">
        <h2 id="ck-analitica">¿Se usa analítica o publicidad?</h2>
        <p>
          Las estadísticas de visitas se obtienen con Vercel Web Analytics, un sistema que{" "}
          <strong>no instala cookies</strong> ni rastrea a las personas usuarias entre sitios. No se
          emplea Google Analytics, Meta Pixel ni ninguna otra plataforma publicitaria. Puedes
          consultar el detalle del tratamiento en la{" "}
          <a href="/legal/privacidad">Política de privacidad</a>.
        </p>
      </section>

      <section aria-labelledby="ck-gestion">
        <h2 id="ck-gestion">¿Cómo puedo gestionar las cookies?</h2>
        <p>
          Puedes bloquear o eliminar las cookies desde la configuración de tu navegador:{" "}
          <a
            href="https://support.google.com/chrome/answer/95647"
            target="_blank"
            rel="noopener noreferrer"
          >
            Chrome
          </a>
          {" · "}
          <a
            href="https://support.mozilla.org/es/kb/habilitar-y-deshabilitar-cookies-sitios-web-rastrear-preferencias"
            target="_blank"
            rel="noopener noreferrer"
          >
            Firefox
          </a>
          {" · "}
          <a
            href="https://support.apple.com/es-es/guide/safari/sfri11471/mac"
            target="_blank"
            rel="noopener noreferrer"
          >
            Safari
          </a>
          . Si las eliminas, el sitio seguirá funcionando, pero perderá tus preferencias de tema e
          idioma.
        </p>
      </section>

      <section aria-labelledby="ck-derechos">
        <h2 id="ck-derechos">¿Cuáles son tus derechos?</h2>
        <p>
          Puedes ejercer tus derechos de acceso, rectificación, supresión, limitación, oposición y
          portabilidad escribiendo a{" "}
          <a href="mailto:contacto@alexendros.me">contacto@alexendros.me</a>. Tienes el detalle
          completo en la <a href="/legal/privacidad">Política de privacidad</a> y puedes reclamar
          ante la{" "}
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
            Agencia Española de Protección de Datos
          </a>
          .
        </p>
      </section>

      <section aria-labelledby="ck-formal">
        <h2 id="ck-formal">¿Qué normativa se aplica?</h2>
        <p>
          Esta política se elabora conforme al artículo 22.2 de la Ley 34/2002 (LSSI-CE), al
          Reglamento (UE) 2016/679 (RGPD) y a la Guía sobre el uso de las cookies publicada por la
          AEPD en mayo de 2024.
        </p>
        <p>
          <em>Última revisión: diciembre de 2026 (2026-12).</em>
        </p>
      </section>
    </>
  );
}
