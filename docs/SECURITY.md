# Seguridad y Cumplimiento Normativo — alexendros.me

> **Fuente única** para política de seguridad, normativa aplicable, ROPA
> (art. 30 RGPD) y evidencias técnicas. Sustituye los archivos eliminados
> `SECURITY.md` (raíz), `docs/compliance/README.md` y
> `docs/compliance/ropa.md`.

---

## 1. Política de Seguridad

### Versiones soportadas

| Versión        | Soporte de seguridad |
| -------------- | -------------------- |
| última estable | sí                   |
| previa estable | parches críticos     |
| anteriores     | no                   |

### Reportar una vulnerabilidad

**No abras un issue público** para reportar vulnerabilidades.

1. Preferible: [GitHub Security Advisory](https://github.com/Soluciones-Alexendros/website-alexendrosme/security/advisories/new).
2. Alternativa: correo privado a security@alexendros.me. Cifra el mensaje con
   la clave PGP publicada en el directorio Web Key Directory
   (`gpg --auto-key-locate wkd --locate-key security@alexendros.me`).

Incluye en el reporte:

- Descripción del problema y posible impacto.
- Pasos para reproducir o prueba de concepto.
- Versiones afectadas.
- Cualquier mitigación temporal conocida.

### SLA de respuesta

- Acuse de recibo: 72 horas hábiles.
- Evaluación inicial: 7 días naturales.
- Resolución o plan de mitigación: 30 días naturales (90 días para
  vulnerabilidades complejas que requieran reescritura).

### Divulgación coordinada

Trabajamos contigo para coordinar la divulgación. Si la vulnerabilidad es
explotable activamente publicaremos el aviso de seguridad lo antes posible
sin comprometer a las personas usuarias.

### Marco normativo aplicable

Este proyecto se desarrolla y mantiene desde España. La política de
divulgación responsable se inspira en el Reglamento General de Protección de
Datos (Reglamento (UE) 2016/679, RGPD, art. 33 y 34) y en la Ley 34/2002,
de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio
Electrónico (LSSI-CE) cuando aplique.

Para consultas no urgentes y solicitudes de información sobre seguridad del
proyecto: security@alexendros.me.

### Cabeceras de seguridad desplegadas

`vercel.json` aplica estas cabeceras a todas las rutas (regla `/(.*)`):

| Cabecera                            | Valor                                                  |
| ----------------------------------- | ------------------------------------------------------ |
| `Content-Security-Policy`           | `default-src 'self'` + directivas de la tabla inferior |
| `Strict-Transport-Security`         | `max-age=63072000; includeSubDomains; preload`         |
| `X-Frame-Options`                   | `DENY`                                                 |
| `X-Content-Type-Options`            | `nosniff`                                              |
| `X-Permitted-Cross-Domain-Policies` | `none`                                                 |
| `Referrer-Policy`                   | `strict-origin-when-cross-origin`                      |
| `Permissions-Policy`                | Lista cerrada de funciones deshabilitadas              |
| `Cross-Origin-Opener-Policy`        | `same-origin`                                          |
| `Cross-Origin-Embedder-Policy`      | `credentialless`                                       |
| `Cross-Origin-Resource-Policy`      | `same-origin`                                          |
| `X-DNS-Prefetch-Control`            | `on`                                                   |

Directivas CSP relevantes:

- `script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com`
- `script-src-attr 'none'` — sin manejadores inline.
- `style-src 'self' 'sha256-…'` — solo el bloque de estilos del build.
- `style-src-attr 'none'` — sin atributos `style` inline.
- `img-src 'self' data:`, `font-src 'self'`, `connect-src 'self'
https://vitals.vercel-insights.com`.
- `frame-ancestors 'none'`, `base-uri 'none'`, `form-action 'none'`,
  `object-src 'none'`.

`script-src-attr 'none'` y `style-src-attr 'none'` se añadieron después de
comprobar que el HTML exportado no contiene atributos `style="..."` ni
manejadores `on*="..."`:

```bash
grep -rl 'style="' out --include=*.html        # sin resultados
grep -rEo ' on[a-z]+="' out --include=*.html    # sin resultados
```

Las reglas de caché (`/_next/static/(.*)`, `/visualmanual/v0.2.0/(.*)`,
`/search-index.json`, `/manifest.json` y `/icon.svg`) y las de
`/.well-known/openpgpkey/**` se mantienen sin cambios.

### Dependencias

CI ejecuta `pnpm audit --prod --audit-level=high` en el job `quality`
como **aviso** (informativo). La **puerta** high es el job `sca`:
`pnpm audit --prod --audit-level=high`, `pnpm audit --audit-level=high` y
OSV-Scanner sobre `pnpm-lock.yaml` (falla solo con critical/high). El job
`secrets` (gitleaks) escanea el historial en cada PR/push. Renovate
(`.github/renovate.json`) cubre `npm` y `github-actions`. No hay Dependabot
de version-updates.

### Trade-offs de seguridad conocidos

#### Content-Security-Policy: `unsafe-inline` en `script-src`

El sitio usa `script-src 'self' 'unsafe-inline'` en la cabecera CSP. Esto
es una excepción al principio de defensa en profundidad, pero es
**necesaria y aceptada** por las siguientes razones:

- **Next.js RSC requiere scripts inline**: React Server Components
  serializa el árbol de componentes en scripts inline para hidratación
  client-side. Next.js 16 no soporta nonces automáticos para estos scripts.
- **Superficie de ataque mínima**: el sitio es 100% estático (export HTML),
  no hay input de usuarios, no hay forms, no hay comentarios, no hay
  API routes. No existe vector de inyección XSS runtime.
- **Los scripts inline son generados en build time**: todo el JavaScript
  embebido en el HTML es producido por `next build`, no por datos de
  usuario ni contenido dinámico.

**Si en el futuro se añadiese input de usuario** (comentarios, forms,
búsqueda), este trade-off debería reevaluarse y migrarse a un framework
que soporte nonces o eliminar `unsafe-inline`.

#### `dangerouslySetInnerHTML` en JSON-LD

El componente `JsonLd` y las páginas de artículos usan
`dangerouslySetInnerHTML` para renderizar JSON-LD estático. Esto es
**seguro** porque:

- El contenido proviene de archivos JSON en `/public/schema/` o se
  genera en build time.
- No hay input de usuario que pueda inyectar scripts.
- El sitio es 100% estático (export HTML).

**Si en el futuro se permitiese contenido dinámico en JSON-LD**, este
patrón debería reemplazarse por `JSON.stringify()` directo en el
atributo `children` del `<script>`.

---

## 2. Cumplimiento Normativo

### Alcance

- Titular: Alejandro Domingo Agustí (Alexendros), Valencia, España.
- Sitio: `https://alexendros.me`, export estático en Vercel, sin formularios,
  sin cuentas, sin pagos y sin publicidad.
- Tratamientos: correo recibido, registros técnicos de hosting y analítica
  agregada sin cookies.
- No se elaboran perfiles, no hay decisiones automatizadas y no se venden ni
  ceden datos con fines comerciales.

### Mapa normativo

| Norma                                                                | Aplicación | Dónde se cumple                                                                                                        |
| -------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| Reglamento (UE) 2016/679 (RGPD), arts. 5, 6, 12-14, 15-22, 30, 32-34 | Sí         | `/legal/privacidad`, este doc, `vercel.json`                                                                           |
| Ley Orgánica 3/2018 (LOPDGDD)                                        | Sí         | `/legal/privacidad` (identidad del responsable, derechos y AEPD)                                                       |
| Ley 34/2002 (LSSI-CE), arts. 10 y 22.2                               | Sí         | `/legal/aviso-legal` (art. 10) y `/legal/cookies` (art. 22.2)                                                          |
| Directiva 2002/58/CE (ePrivacy), art. 5.3                            | Sí         | `/legal/cookies`: solo almacenamiento técnico exento de consentimiento                                                 |
| Guía de la AEPD sobre el uso de cookies (mayo de 2024)               | Sí         | `/legal/cookies`: inventario, finalidad, atributos y ausencia de banner                                                |
| WCAG 2.2 nivel AA                                                    | Objetivo   | `docs/guides.md` (accesibilidad); axe-core en `tests/a11y.spec.ts` y `tests/a11y-wcag22.spec.ts` (WCAG 2.1 y 2.2 A/AA) |
| Directiva (UE) 2019/882 (European Accessibility Act)                 | No         | Sitio personal sin productos ni servicios comerciales ofrecidos a consumidores                                         |
| Real Decreto 1112/2018 y Directiva (UE) 2016/2102                    | No         | Obligaciones para el sector público; este sitio es privado                                                             |
| Reglamento (UE) 2024/1689 (AI Act)                                   | No         | No se usan sistemas de IA ni decisiones automatizadas                                                                  |

### Cookies y almacenamiento local

- Solo se usan dos cookies técnicas, `ax-th` y `ax-rd`, creadas desde
  JavaScript con `SameSite=Strict`, `Secure` en HTTPS, `HttpOnly=no` y sin
  `Partitioned`. No requieren consentimiento previo (art. 22.2 LSSI-CE).
- `localStorage` guarda preferencias de tema, idioma, aviso informativo y
  movimiento. No se transmite al servidor.
- No hay cookies analíticas, publicitarias ni de terceros; por eso no se
  muestra banner de consentimiento. Si en el futuro se añade una cookie no
  técnica, será obligatorio un CMP y esta decisión deberá revisarse.

### Analítica

- Vercel Web Analytics no usa cookies: identifica la visita con un hash de la
  solicitud y descarta la sesión a las 24 horas. La base jurídica es el interés
  legítimo (art. 6.1.f RGPD), documentado en la política de privacidad y en el
  ROPA.

### Transferencias internacionales

- Vercel Inc. (EE. UU.): EU-US Data Privacy Framework y cláusulas contractuales
  tipo como garantía adicional.
- Proton AG (Suiza): decisión de adecuación de la Comisión Europea.
- Hostinger: presta el servicio desde la Unión Europea.

### Seguridad

- Cabeceras en `vercel.json`: CSP con `script-src-attr` y `style-src-attr` a
  `'none'`, CORP `same-origin`, COOP `same-origin`, COEP `credentialless`,
  HSTS con `preload` y `Permissions-Policy` restrictiva.
- Dependencias: `pnpm audit` y OSV-Scanner en CI; Renovate como único bot de
  actualizaciones.
- Divulgación: `docs/SECURITY.md` y `public/.well-known/security.txt`.

### Evidencias verificables

- `lib/theme-cookie.ts`: nombres, atributos y duración de `ax-th` y `ax-rd`.
- `lib/theme-storage.ts`, `lib/i18n/context.tsx`, `lib/motion.ts` y
  `components/anti-monetization-banner.tsx`: claves de `localStorage`.
- `public/sw.js` y `lib/sw-strategy.ts`: cachés `ax-static-v3` y `ax-nav-v3`.
- `app/layout.tsx`: integración de Vercel Web Analytics.
- `vercel.json`: cabeceras y reglas de caché.
- `REUSE.toml` y `LICENSES/`: licencias del código y del contenido.

### Revisión

- Cadencia: cada 6 meses o cuando cambie un proveedor, una cookie, una
  finalidad o la normativa aplicable.
- Última revisión: 2026-12.
- Responsable: el titular del sitio.

---

## 3. ROPA — Registro de Actividades de Tratamiento (Art. 30 RGPD)

### Responsable y delegado

- **Responsable:** Alejandro Domingo Agustí, NIF 21002968N, C/ Puebla de
  Farnals 51-18, Valencia, España. Contacto: contacto@alexendros.me.
- **Delegado de Protección de Datos (DPD/DPO):** no consta obligación de
  designarlo conforme al art. 37 RGPD por el tipo y volumen de tratamientos.
- **Encargados:** Vercel Inc., Hostinger y Proton AG. Se relacionan en cada
  actividad y en `/legal/privacidad`.

### Actividades de tratamiento

#### A1. Atención de consultas por correo electrónico

| Campo                | Detalle                                                                          |
| -------------------- | -------------------------------------------------------------------------------- |
| Finalidad            | Atender y responder consultas recibidas en contacto@alexendros.me                |
| Categorías de datos  | Dirección de correo, contenido del mensaje y adjuntos voluntarios                |
| Personas interesadas | Cualquier persona que escriba al correo del sitio                                |
| Base jurídica        | Consentimiento (art. 6.1.a RGPD)                                                 |
| Origen               | La propia persona interesada                                                     |
| Destinatarios        | Proton AG (correo); no hay cesiones comerciales                                  |
| Transferencias       | Suiza, con decisión de adecuación de la Comisión Europea                         |
| Conservación         | Hasta 1 año desde el último contacto; después se suprimen salvo obligación legal |
| Medidas              | Cifrado en tránsito, acceso restringido al buzón y PGP en security@              |
| Evidencia            | `app/legal/privacidad/page.tsx`, `docs/SECURITY.md`, `public/.well-known/`       |

#### A2. Servicio del sitio y seguridad del hosting

| Campo                | Detalle                                                                  |
| -------------------- | ------------------------------------------------------------------------ |
| Finalidad            | Entregar el contenido estático, prevenir abusos y diagnosticar fallos    |
| Categorías de datos  | IP, agente de usuario, URL, cabeceras de la petición y marca temporal    |
| Personas interesadas | Visitantes del sitio                                                     |
| Base jurídica        | Interés legítimo (art. 6.1.f RGPD): seguridad y disponibilidad           |
| Origen               | Conexión de la persona visitante a la infraestructura de Vercel          |
| Destinatarios        | Vercel Inc. (hosting, CDN y logs)                                        |
| Transferencias       | EE. UU.; EU-US Data Privacy Framework y cláusulas contractuales tipo     |
| Conservación         | Logs de ejecución de 1 hora a 30 días según el plan de Vercel            |
| Medidas              | HTTPS/HSTS, CSP, COOP/COEP/CORP, `X-Content-Type-Options`, auditorías CI |
| Evidencia            | `vercel.json`, `docs/SECURITY.md`                                        |

#### A3. Analítica web agregada

| Campo                | Detalle                                                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Finalidad            | Medir de forma agregada el uso del sitio y detectar contenido roto                                                          |
| Categorías de datos  | URL y ruta, referente, país y ciudad aproximada, SO, navegador, dispositivo y fecha                                         |
| Personas interesadas | Visitantes del sitio                                                                                                        |
| Base jurídica        | Interés legítimo (art. 6.1.f RGPD): mejora del sitio sin perfilado                                                          |
| Origen               | Script de `@vercel/analytics` en el navegador                                                                               |
| Destinatarios        | Vercel Inc. (Web Analytics)                                                                                                 |
| Transferencias       | EE. UU.; EU-US Data Privacy Framework y cláusulas contractuales tipo                                                        |
| Conservación         | Ventana de informes de 1 mes (Hobby), 12 meses (Pro) o 24 meses (Enterprise); sesión de visitante descartada a las 24 horas |
| Medidas              | Sin cookies, hash de solicitud, datos agregados, sin perfilado                                                              |
| Evidencia            | `app/layout.tsx` (componente `Analytics`), `/legal/privacidad`, `/legal/cookies`                                            |

#### A4. Registro y DNS del dominio

| Campo                | Detalle                                                                            |
| -------------------- | ---------------------------------------------------------------------------------- |
| Finalidad            | Mantener el dominio `alexendros.me` y su resolución DNS                            |
| Categorías de datos  | Datos de contacto y facturación del titular del dominio                            |
| Personas interesadas | El titular del sitio (no los visitantes)                                           |
| Base jurídica        | Ejecución de contrato (art. 6.1.b RGPD)                                            |
| Origen               | Contratación del dominio con Hostinger                                             |
| Destinatarios        | Hostinger (registrador y DNS)                                                      |
| Transferencias       | No; servicio prestado desde la Unión Europea                                       |
| Conservación         | Durante la vigencia del dominio y los plazos legales/fiscales aplicables           |
| Medidas              | Doble factor en el panel, WHOIS con datos redactados cuando el registro lo permite |
| Evidencia            | `ARCHITECTURE.md`, `/legal/privacidad`                                             |

### Categorías especiales y decisiones automatizadas

- No se tratan datos de categorías especiales (art. 9 RGPD).
- No se elaboran perfiles ni se adoptan decisiones individuales automatizadas
  (art. 22 RGPD).
- No se realiza transferencia adicional a terceros distintos de los
  encargados listados.

### Seguridad de los tratamientos

- Medidas técnicas: TLS/HSTS, CSP con atributos inline bloqueados, COOP
  `same-origin`, COEP `credentialless`, CORP `same-origin`, `nosniff`,
  `Referrer-Policy` estricta y `Permissions-Policy` restrictiva.
- Medidas organizativas: acceso mínimo a paneles, autenticación con segundo
  factor cuando el proveedor lo permite y revisión de dependencias en CI.
- Violaciones de seguridad: se notificarían a la AEPD en 72 horas cuando
  proceda (arts. 33 y 34 RGPD).

### Revisión

- Última revisión: 2026-12.
- Próxima revisión: 2027-06 o antes si cambia un proveedor, una finalidad o la
  normativa aplicable.
