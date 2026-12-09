import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { LegalFaqJsonLd } from "@/components/legal-faq-json-ld";
import { siteConfig } from "@/lib/site";
import { hreflangAlternates } from "@/lib/seo/hreflang";

const alts = hreflangAlternates("/legal/privacidad");

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Política de privacidad de alexendros.me conforme al RGPD y la LOPDGDD.",
  alternates: { canonical: alts.canonical, languages: alts.languages },
};

export default function PrivacidadPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: "Política de privacidad", href: `${siteConfig.url}/legal/privacidad` }]}
      />
      <LegalFaqJsonLd page="privacidad" />
      <h1>Política de privacidad</h1>

      <p>
        Esta política explica qué datos personales se tratan al visitar alexendros.me, con qué
        finalidad, sobre qué base jurídica y durante cuánto tiempo, conforme al Reglamento (UE)
        2016/679 (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD).
      </p>

      <section aria-labelledby="priv-responsable">
        <h2 id="priv-responsable">¿Quién es el responsable del tratamiento?</h2>
        <p>
          Alejandro Domingo Agustí, NIF 21002968N, C/ Puebla de Farnals 51-18, Valencia, España.{" "}
          <a href="mailto:contacto@alexendros.me">contacto@alexendros.me</a>.
        </p>
      </section>

      <section aria-labelledby="priv-datos">
        <h2 id="priv-datos">¿Qué datos se tratan y para qué?</h2>
        <table className="legal-table">
          <thead>
            <tr>
              <th scope="col">Origen</th>
              <th scope="col">Datos</th>
              <th scope="col">Finalidad</th>
              <th scope="col">Base jurídica</th>
              <th scope="col">Conservación</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Origen">Correo electrónico que tú envías</td>
              <td data-label="Datos">
                Dirección de correo, contenido del mensaje y, en su caso, archivos adjuntos
              </td>
              <td data-label="Finalidad">Atender y responder tu consulta</td>
              <td data-label="Base jurídica">Consentimiento (art. 6.1.a RGPD)</td>
              <td data-label="Conservación">
                Hasta 1 año desde el último contacto; después se suprimen, salvo obligación legal de
                conservación
              </td>
            </tr>
            <tr>
              <td data-label="Origen">Proveedor de despliegue y hosting (Vercel)</td>
              <td data-label="Datos">
                Dirección IP, agente de usuario, URL solicitada, cabeceras de la petición y marca
                temporal
              </td>
              <td data-label="Finalidad">
                Servir el sitio, garantizar su seguridad y prevenir abusos
              </td>
              <td data-label="Base jurídica">Interés legítimo (art. 6.1.f RGPD)</td>
              <td data-label="Conservación">
                Registros de ejecución: de 1 hora a 30 días según el plan contratado con Vercel
              </td>
            </tr>
            <tr>
              <td data-label="Origen">Analítica web (Vercel Web Analytics)</td>
              <td data-label="Datos">
                URL y ruta de la página, referente, país y ciudad aproximada, sistema operativo,
                navegador, tipo de dispositivo y fecha
              </td>
              <td data-label="Finalidad">Medir de forma agregada el uso del sitio</td>
              <td data-label="Base jurídica">Interés legítimo (art. 6.1.f RGPD)</td>
              <td data-label="Conservación">
                1 mes en Hobby, 12 meses en Pro y 24 meses en Enterprise o con Web Analytics Plus;
                la sesión de visitante se descarta a las 24 horas
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section aria-labelledby="priv-analitica">
        <h2 id="priv-analitica">¿Se usan cookies para la analítica?</h2>
        <p>
          El sitio utiliza Vercel Web Analytics para obtener estadísticas agregadas de visitas. Este
          sistema no instala cookies ni rastrea a las personas usuarias entre sitios: identifica
          cada visita con un hash derivado de la solicitud, no con datos que permitan identificarte
          directamente, y descarta la sesión de visitante a las 24 horas. No se elaboran perfiles ni
          se muestra publicidad, y los datos no se venden ni se ceden con fines comerciales.
        </p>
      </section>

      <section aria-labelledby="priv-conservacion">
        <h2 id="priv-conservacion">¿Cuánto tiempo se conservan los datos?</h2>
        <p>
          Los correos que envíes se conservan mientras sea necesario para gestionar la conversación
          y, después, hasta un año desde el último contacto, salvo que una obligación legal exija
          conservarlos más tiempo. La información técnica de hosting se conserva según los periodos
          de retención del plan de Vercel (de 1 hora a 30 días) y la de analítica según la ventana
          de informes del plan (de 1 a 24 meses). Cuando dejan de ser necesarios, se suprimen o se
          anonimizan.
        </p>
      </section>

      <section aria-labelledby="priv-destinatarios">
        <h2 id="priv-destinatarios">¿A quién se comunican los datos?</h2>
        <p>
          No cedemos datos a terceros con fines comerciales. Acceden a datos técnicos, como
          encargados del tratamiento y con contratos conformes al RGPD, los siguientes proveedores:
        </p>
        <ul>
          <li>
            <strong>Vercel Inc.</strong> — despliegue, hosting y CDN del sitio, y servicio de
            analítica web. Actúa como encargado del tratamiento de los datos del sitio y como
            responsable del tratamiento de los datos generados por el propio servicio, conforme a su
            aviso de privacidad.
          </li>
          <li>
            <strong>Hostinger</strong> — registro del dominio y servicio de nombres DNS. Trata los
            datos del titular del dominio, no los de las personas visitantes.
          </li>
          <li>
            <strong>Proton AG (Proton Mail)</strong> — servicio de correo electrónico con sede en
            Suiza y cifrado de extremo a extremo entre usuarios Proton.
          </li>
        </ul>
        <p>
          No se utilizan Google Analytics, Meta Pixel, plataformas publicitarias ni otros
          destinatarios.
        </p>
      </section>

      <section aria-labelledby="priv-transferencias">
        <h2 id="priv-transferencias">¿Hay transferencias internacionales?</h2>
        <p>
          Vercel Inc. está establecida en Estados Unidos y está adherida al Marco de Privacidad de
          Datos UE-EE. UU. (EU-US Data Privacy Framework). Como garantía adicional, su contrato de
          encargo del tratamiento incorpora las cláusulas contractuales tipo aprobadas por la
          Comisión Europea. Proton AG tiene su sede en Suiza, país con decisión de adecuación de la
          Comisión Europea. Hostinger presta el servicio desde la Unión Europea.
        </p>
      </section>

      <section aria-labelledby="priv-derechos">
        <h2 id="priv-derechos">¿Cuáles son tus derechos?</h2>
        <p>Puedes ejercer los siguientes derechos:</p>
        <ul>
          <li>
            <strong>Acceso</strong> — saber qué datos personales tratamos sobre ti.
          </li>
          <li>
            <strong>Rectificación</strong> — corregir datos inexactos o incompletos.
          </li>
          <li>
            <strong>Supresión</strong> — solicitar la eliminación de tus datos.
          </li>
          <li>
            <strong>Limitación</strong> — restringir el tratamiento en determinadas circunstancias.
          </li>
          <li>
            <strong>Oposición</strong> — oponerte al tratamiento basado en interés legítimo.
          </li>
          <li>
            <strong>Portabilidad</strong> — recibir tus datos en un formato estructurado y de uso
            común.
          </li>
          <li>
            <strong>No ser objeto de decisiones individuales automatizadas</strong> — este sitio no
            adopta ese tipo de decisiones.
          </li>
        </ul>
        <p>
          Ejerce cualquiera de ellos escribiendo a{" "}
          <a href="mailto:contacto@alexendros.me">contacto@alexendros.me</a>. Responderemos en el
          plazo de un mes, prorrogable otros dos meses cuando la solicitud sea compleja. También
          puedes reclamar ante la{" "}
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
            Agencia Española de Protección de Datos (AEPD)
          </a>
          , cuya sede electrónica permite presentar reclamaciones de forma gratuita.
        </p>
      </section>

      <section aria-labelledby="priv-seguridad">
        <h2 id="priv-seguridad">¿Qué medidas de seguridad se aplican?</h2>
        <p>
          Aplicamos medidas técnicas y organizativas adecuadas al riesgo para proteger los datos
          personales (art. 32 RGPD). Si se produjera una violación de seguridad que entrañara un
          riesgo para los derechos y libertades de las personas, se notificaría a la autoridad de
          control competente conforme a los artículos 33 y 34 del RGPD.
        </p>
        <p>
          <em>Última revisión: diciembre de 2026 (2026-12).</em>
        </p>
      </section>
    </>
  );
}
