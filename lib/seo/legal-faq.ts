import type { Locale } from "@/lib/i18n/types";

/** Páginas legales que publican un bloque FAQPage. */
export type LegalFaqPage = "aviso-legal" | "privacidad" | "cookies" | "licencia";

export interface LegalFaqEntry {
  question: string;
  answer: string;
}

/**
 * Fuente de las preguntas y respuestas del JSON-LD.
 *
 * Cada `question` reproduce el H2 visible de la página y cada `answer` el
 * párrafo que lo acompaña. Si cambia el texto de una página legal, actualiza
 * aquí la entrada correspondiente: Google exige que la respuesta del marcado
 * sea visible para la persona usuaria.
 */
export const legalFaq: Record<Locale, Record<LegalFaqPage, LegalFaqEntry[]>> = {
  es: {
    "aviso-legal": [
      {
        question: "Identificación del titular",
        answer:
          "Alejandro Domingo Agustí, NIF 21002968N, C/ Puebla de Farnals 51-18, Valencia, España. Correo electrónico: contacto@alexendros.me. Dominio: alexendros.me. Actividad: Desarrollo de software y creación de contenido digital.",
      },
      {
        question: "Actividad del sitio",
        answer:
          "alexendros.me es un sitio personal de carácter informativo y editorial. Publica artículos de opinión y reflexión. No vende productos ni servicios a través del sitio, no aloja formularios de recogida de datos y no incorpora publicidad ni enlaces de afiliación.",
      },
      {
        question: "Propiedad intelectual e industrial",
        answer:
          "Los contenidos editoriales originales (textos, imágenes propias y diseño) se publican bajo la licencia Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional (CC BY-NC-SA 4.0). Se permite copiar, distribuir y transformar la obra con atribución, sin fines comerciales y manteniendo la misma licencia en las obras derivadas.",
      },
      {
        question: "Legislación aplicable",
        answer:
          "Este Aviso Legal se rige por la legislación española. Para cualquier controversia derivada del uso del sitio serán competentes los juzgados y tribunales que correspondan conforme a la normativa aplicable.",
      },
    ],
    privacidad: [
      {
        question: "¿Quién es el responsable del tratamiento?",
        answer:
          "Alejandro Domingo Agustí, NIF 21002968N, C/ Puebla de Farnals 51-18, Valencia, España. contacto@alexendros.me.",
      },
      {
        question: "¿Se usan cookies para la analítica?",
        answer:
          "El sitio utiliza Vercel Web Analytics para obtener estadísticas agregadas de visitas. Este sistema no instala cookies ni rastrea a las personas usuarias entre sitios: identifica cada visita con un hash derivado de la solicitud, no con datos que permitan identificarte directamente, y descarta la sesión de visitante a las 24 horas. No se elaboran perfiles ni se muestra publicidad, y los datos no se venden ni se ceden con fines comerciales.",
      },
      {
        question: "¿Cuánto tiempo se conservan los datos?",
        answer:
          "Los correos que envíes se conservan mientras sea necesario para gestionar la conversación y, después, hasta un año desde el último contacto, salvo que una obligación legal exija conservarlos más tiempo. La información técnica de hosting se conserva según los periodos de retención del plan de Vercel (de 1 hora a 30 días) y la de analítica según la ventana de informes del plan (de 1 a 24 meses). Cuando dejan de ser necesarios, se suprimen o se anonimizan.",
      },
      {
        question: "¿A quién se comunican los datos?",
        answer:
          "No cedemos datos a terceros con fines comerciales. Acceden a datos técnicos, como encargados del tratamiento y con contratos conformes al RGPD, los siguientes proveedores: Vercel Inc., Hostinger y Proton AG (Proton Mail).",
      },
      {
        question: "¿Hay transferencias internacionales?",
        answer:
          "Vercel Inc. está establecida en Estados Unidos y está adherida al Marco de Privacidad de Datos UE-EE. UU. (EU-US Data Privacy Framework). Como garantía adicional, su contrato de encargo del tratamiento incorpora las cláusulas contractuales tipo aprobadas por la Comisión Europea. Proton AG tiene su sede en Suiza, país con decisión de adecuación de la Comisión Europea. Hostinger presta el servicio desde la Unión Europea.",
      },
    ],
    cookies: [
      {
        question: "¿Qué es una cookie?",
        answer:
          "Una cookie es un pequeño archivo que un sitio web almacena en tu dispositivo para recordar información entre visitas. Las cookies que no sean estrictamente necesarias para prestar el servicio solicitado requieren consentimiento previo e informado.",
      },
      {
        question: "¿Qué cookies utiliza este sitio?",
        answer:
          "Ambas son propias, técnicas y estrictamente necesarias para conservar preferencias que la persona usuaria ha elegido expresamente. No identifican ni perfilan al visitante y no se comparten con terceros. Se crean desde JavaScript en el propio navegador, por lo que no se marcan como HttpOnly; el atributo Secure se aplica únicamente cuando la página se sirve por HTTPS y no se usa Partitioned (CHIPS) porque no hay cookies de terceros ni contenido incrustado en otros sitios.",
      },
      {
        question: "¿Qué otros datos guarda el navegador?",
        answer:
          "El tema se guarda a la vez en la cookie ax-th y en la clave theme; el movimiento reducido, en la cookie ax-rd, y la elección explícita de pausa, en la clave motion. El idioma, el cierre del aviso y el modo lectura (ax-reader) solo viven en localStorage. Nada de esto se envía al servidor.",
      },
      {
        question: "¿Se usa analítica o publicidad?",
        answer:
          "Las estadísticas de visitas se obtienen con Vercel Web Analytics, un sistema que no instala cookies ni rastrea a las personas usuarias entre sitios. No se emplea Google Analytics, Meta Pixel ni ninguna otra plataforma publicitaria. Puedes consultar el detalle del tratamiento en la Política de privacidad.",
      },
      {
        question: "¿Cómo puedo gestionar las cookies?",
        answer:
          "Puedes bloquear o eliminar las cookies desde la configuración de tu navegador (Chrome, Firefox o Safari). Si las eliminas, el sitio seguirá funcionando, pero perderá tus preferencias de tema e idioma.",
      },
      {
        question: "¿Qué normativa se aplica?",
        answer:
          "Esta política se elabora conforme al artículo 22.2 de la Ley 34/2002 (LSSI-CE), al Reglamento (UE) 2016/679 (RGPD) y a la Guía sobre el uso de las cookies publicada por la AEPD en mayo de 2024.",
      },
    ],
    licencia: [
      {
        question: "¿Qué licencia tienen los contenidos editoriales?",
        answer:
          "Los artículos, textos e ilustraciones originales se publican bajo la licencia Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional.",
      },
      {
        question: "¿Qué licencia tiene el código fuente?",
        answer:
          "El código fuente de este sitio se publica bajo la licencia MIT, que permite usar, copiar, modificar y distribuir el software, incluso con fines comerciales, siempre que se conserve el aviso de copyright y de licencia.",
      },
      {
        question: "¿Qué queda fuera de las licencias?",
        answer:
          "Ninguna de las dos licencias cubre el nombre, el logotipo ni los signos distintivos del titular. Tampoco cubren los materiales de terceros —tipografías, librerías de software y recursos gráficos—, que se rigen por sus propias licencias.",
      },
      {
        question: "¿Qué identificadores SPDX se usan?",
        answer:
          "El repositorio declara las licencias con identificadores SPDX: MIT para el código fuente y CC-BY-NC-SA-4.0 para los contenidos editoriales y los recursos del manual de diseño, mediante el archivo REUSE.toml y los textos de LICENSES/. Las tipografías incluidas se distribuyen bajo la SIL Open Font License 1.1 (OFL-1.1).",
      },
    ],
  },
  en: {
    "aviso-legal": [
      {
        question: "Owner identification",
        answer:
          "Alejandro Domingo Agustí, Tax ID (NIF) 21002968N, C/ Puebla de Farnals 51-18, Valencia, Spain. Email: contacto@alexendros.me. Domain: alexendros.me. Activity: Software development and digital content creation.",
      },
      {
        question: "Activity of the site",
        answer:
          "alexendros.me is a personal site of an informative and editorial nature. It publishes opinion and reflection articles. It does not sell products or services through the site, does not host data-collection forms and contains no advertising or affiliate links.",
      },
      {
        question: "Intellectual and industrial property",
        answer:
          "Original editorial content (texts, own images and design) is published under the Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0) licence. You may copy, distribute and adapt the work with attribution, for non-commercial purposes and keeping the same licence on derivative works.",
      },
      {
        question: "Applicable law",
        answer:
          "This Legal notice is governed by Spanish law. Any dispute arising from the use of the site shall be subject to the courts and tribunals competent under applicable regulations.",
      },
    ],
    privacidad: [
      {
        question: "Who is the data controller?",
        answer:
          "Alejandro Domingo Agustí, NIF 21002968N, C/ Puebla de Farnals 51-18, Valencia, Spain. contacto@alexendros.me.",
      },
      {
        question: "Are cookies used for analytics?",
        answer:
          "The site uses Vercel Web Analytics to obtain aggregated visit statistics. This system does not set cookies or track users across sites: it identifies each visit with a hash derived from the request, not with data that could identify you directly, and discards the visitor session after 24 hours. No profiles are created, no advertising is shown, and the data is neither sold nor shared for commercial purposes.",
      },
      {
        question: "How long is data kept?",
        answer:
          "Emails you send are kept for as long as necessary to handle the conversation and then, for up to one year from the last contact, unless a legal obligation requires a longer period. Technical hosting information is kept according to the retention periods of the Vercel plan (1 hour to 30 days) and analytics data according to the plan's reporting window (1 to 24 months). When they are no longer needed, they are deleted or anonymised.",
      },
      {
        question: "Who is data shared with?",
        answer:
          "We do not share data with third parties for commercial purposes. The following providers access technical data as data processors, under contracts compliant with the GDPR: Vercel Inc., Hostinger and Proton AG (Proton Mail).",
      },
      {
        question: "Are there international transfers?",
        answer:
          "Vercel Inc. is established in the United States and is certified under the EU-US Data Privacy Framework. As an additional safeguard, its data processing addendum incorporates the standard contractual clauses approved by the European Commission. Proton AG is based in Switzerland, a country with an adequacy decision from the European Commission. Hostinger provides the service from the European Union.",
      },
    ],
    cookies: [
      {
        question: "What is a cookie?",
        answer:
          "A cookie is a small file that a website stores on your device to remember information between visits. Cookies that are not strictly necessary to provide the requested service require prior, informed consent.",
      },
      {
        question: "Which cookies does this site use?",
        answer:
          "Both are first-party, technical and strictly necessary to keep preferences that the user has expressly chosen. They do not identify or profile the visitor and are not shared with third parties. They are created from JavaScript in your own browser, so they are not marked HttpOnly; the Secure attribute applies only when the page is served over HTTPS, and Partitioned (CHIPS) is not used because there are no third-party cookies or embedded content on other sites.",
      },
      {
        question: "What other data does the browser store?",
        answer:
          "The theme is stored both in the ax-th cookie and in the theme key; reduced motion in the ax-rd cookie, and the explicit pause choice in the motion key. Language, the dismissal of the notice and reading mode (ax-reader) live only in localStorage. None of this is sent to the server.",
      },
      {
        question: "Is analytics or advertising used?",
        answer:
          "Visit statistics are obtained with Vercel Web Analytics, a system that sets no cookies and does not track users across sites. Neither Google Analytics nor Meta Pixel nor any other advertising platform is used. See the Privacy policy for details of the processing.",
      },
      {
        question: "How can I manage cookies?",
        answer:
          "You can block or delete cookies from your browser settings (Chrome, Firefox or Safari). If you delete them, the site will keep working, but your theme and language preferences will be lost.",
      },
      {
        question: "What rules apply?",
        answer:
          "This policy is drawn up under Article 22.2 of Law 34/2002 (LSSI-CE), Regulation (EU) 2016/679 (GDPR) and the guide on the use of cookies published by the AEPD in May 2024.",
      },
    ],
    licencia: [
      {
        question: "What licence applies to the editorial content?",
        answer:
          "Original articles, texts and illustrations are published under the Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International licence.",
      },
      {
        question: "What licence applies to the source code?",
        answer:
          "The source code of this site is published under the MIT licence, which allows using, copying, modifying and distributing the software, including for commercial purposes, provided the copyright and licence notice is retained.",
      },
      {
        question: "What is not covered by the licences?",
        answer:
          "Neither licence covers the owner's name, logo or distinctive signs. Nor do they cover third-party materials — fonts, software libraries and graphic resources — which are governed by their own licences.",
      },
      {
        question: "Which SPDX identifiers are used?",
        answer:
          "The repository declares its licences with SPDX identifiers: MIT for the source code and CC-BY-NC-SA-4.0 for the editorial content and the design manual resources, through the REUSE.toml file and the texts in LICENSES/. The bundled fonts are distributed under the SIL Open Font License 1.1 (OFL-1.1).",
      },
    ],
  },
};

export function buildLegalFaqJsonLd(entries: LegalFaqEntry[], pageUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: entries.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: entry.answer,
      },
    })),
  };
}
