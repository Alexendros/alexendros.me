# Registro de actividades de tratamiento (ROPA)

### Propósito de este documento

- **Objetivos:** Registrar de forma resumida y verificable los tratamientos
  personales del sitio, sus bases jurídicas, destinatarios, transferencias y
  plazos, conforme al art. 30 RGPD.
- **Estructura:** Responsable → actividades → destinatarios → seguridad →
  revisión.
- **Contenido a integrar según contexto:** Este ROPA cubre solo
  `alexendros.me`. No incluye otros proyectos del titular. Si aparece un nuevo
  proveedor o una nueva finalidad, añade una fila antes de desplegar.

## Responsable y delegado

- **Responsable:** Alejandro Domingo Agustí, NIF 21002968N, C/ Puebla de
  Farnals 51-18, Valencia, España. Contacto: contacto@alexendros.me.
- **Delegado de Protección de Datos (DPD/DPO):** no consta obligación de
  designarlo conforme al art. 37 RGPD por el tipo y volumen de tratamientos.
- **Encargados:** Vercel Inc., Hostinger y Proton AG. Se relacionan en cada
  actividad y en `/legal/privacidad`.

## Actividades de tratamiento

### A1. Atención de consultas por correo electrónico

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
| Evidencia            | `app/legal/privacidad/page.tsx`, `SECURITY.md`, `public/.well-known/`            |

### A2. Servicio del sitio y seguridad del hosting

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
| Evidencia            | `vercel.json`, `SECURITY.md`, `docs/compliance/README.md`                |

### A3. Analítica web agregada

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

### A4. Registro y DNS del dominio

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

## Categorías especiales y decisiones automatizadas

- No se tratan datos de categorías especiales (art. 9 RGPD).
- No se elaboran perfiles ni se adoptan decisiones individuales automatizadas
  (art. 22 RGPD).
- No se realiza transferencia adicional a terceros distintos de los
  encargados listados.

## Seguridad de los tratamientos

- Medidas técnicas: TLS/HSTS, CSP con atributos inline bloqueados, COOP
  `same-origin`, COEP `credentialless`, CORP `same-origin`, `nosniff`,
  `Referrer-Policy` estricta y `Permissions-Policy` restrictiva.
- Medidas organizativas: acceso mínimo a paneles, autenticación con segundo
  factor cuando el proveedor lo permite y revisión de dependencias en CI.
- Violaciones de seguridad: se notificarían a la AEPD en 72 horas cuando
  proceda (arts. 33 y 34 RGPD).

## Revisión

- Última revisión: 2026-12.
- Próxima revisión: 2027-06 o antes si cambia un proveedor, una finalidad o la
  normativa aplicable.
