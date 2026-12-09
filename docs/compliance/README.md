# Cumplimiento normativo

### Propósito de este documento

- **Objetivos:** Mapear cada norma aplicable al sitio con la página, el código o
  la configuración que la materializa, y separar lo aplicable de lo que no lo
  es.
- **Estructura:** Alcance → mapa normativo → evidencias → revisión.
- **Contenido a integrar según contexto:** Este sitio es personal, estático y
  sin ánimo de lucro. No copies obligaciones de una tienda o de una
  administración pública. Actualiza el mapa si cambian proveedores, cookies o
  finalidades.

## Alcance

- Titular: Alejandro Domingo Agustí (Alexendros), Valencia, España.
- Sitio: `https://alexendros.me`, export estático en Vercel, sin formularios,
  sin cuentas, sin pagos y sin publicidad.
- Tratamientos: correo recibido, registros técnicos de hosting y analítica
  agregada sin cookies.
- No se elaboran perfiles, no hay decisiones automatizadas y no se venden ni
  ceden datos con fines comerciales.

## Mapa normativo

| Norma                                                                | Aplicación | Dónde se cumple                                                                                                      |
| -------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------- |
| Reglamento (UE) 2016/679 (RGPD), arts. 5, 6, 12-14, 15-22, 30, 32-34 | Sí         | `/legal/privacidad`, `docs/compliance/ropa.md`, `SECURITY.md`, `vercel.json`                                         |
| Ley Orgánica 3/2018 (LOPDGDD)                                        | Sí         | `/legal/privacidad` (identidad del responsable, derechos y AEPD)                                                     |
| Ley 34/2002 (LSSI-CE), arts. 10 y 22.2                               | Sí         | `/legal/aviso-legal` (art. 10) y `/legal/cookies` (art. 22.2)                                                        |
| Directiva 2002/58/CE (ePrivacy), art. 5.3                            | Sí         | `/legal/cookies`: solo almacenamiento técnico exento de consentimiento                                               |
| Guía de la AEPD sobre el uso de cookies (mayo de 2024)               | Sí         | `/legal/cookies`: inventario, finalidad, atributos y ausencia de banner                                              |
| WCAG 2.2 nivel AA                                                    | Objetivo   | `docs/guides/accesibilidad.md`; axe-core en `tests/a11y.spec.ts` y `tests/a11y-wcag22.spec.ts` (WCAG 2.1 y 2.2 A/AA) |
| Directiva (UE) 2019/882 (European Accessibility Act)                 | No         | Sitio personal sin productos ni servicios comerciales ofrecidos a consumidores                                       |
| Real Decreto 1112/2018 y Directiva (UE) 2016/2102                    | No         | Obligaciones para el sector público; este sitio es privado                                                           |
| Reglamento (UE) 2024/1689 (AI Act)                                   | No         | No se usan sistemas de IA ni decisiones automatizadas                                                                |

## Decisiones de cumplimiento

### Cookies y almacenamiento local

- Solo se usan dos cookies técnicas, `ax-th` y `ax-rd`, creadas desde
  JavaScript con `SameSite=Strict`, `Secure` en HTTPS, `HttpOnly=no` y sin
  `Partitioned`. No requieren consentimiento previo (art. 22.2 LSSI-CE).
- `localStorage` guarda preferencias de tema, idioma, aviso informativo,
  movimiento y modo lectura (`ax-reader`). No se transmite al servidor.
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
- Divulgación: `SECURITY.md` y `public/.well-known/security.txt`.

## Evidencias verificables

- `lib/theme-cookie.ts`: nombres, atributos y duración de `ax-th` y `ax-rd`.
- `lib/theme-storage.ts`, `lib/i18n/context.tsx`, `lib/motion.ts`,
  `components/reader-toggle.tsx` y `components/anti-monetization-banner.tsx`:
  claves de `localStorage`.
- `public/sw.js` y `lib/sw-strategy.ts`: cachés `ax-static-v4`, `ax-pages-v4`
  y `ax-data-v4`.
- `app/layout.tsx`: integración de Vercel Web Analytics.
- `vercel.json`: cabeceras y reglas de caché.
- `REUSE.toml` y `LICENSES/`: licencias del código y del contenido.

## Revisión

- Cadencia: cada 6 meses o cuando cambie un proveedor, una cookie, una
  finalidad o la normativa aplicable.
- Última revisión: 2026-12.
- Responsable: el titular del sitio.
