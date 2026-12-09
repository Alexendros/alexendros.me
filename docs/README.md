# Documentación de website-alexendrosme

### Propósito de este documento

- **Objetivos:** Indexar la documentación de producto y apuntar a los contratos de la raíz.
- **Estructura:** Tabla de fuentes de verdad (raíz) → tabla de documentación viva (docs/).
- **Contenido a integrar según contexto:** Adapta el índice al árbol de este repo. No copies guías de CLI/SaaS. El design system se documenta en `docs/DESIGN.md` y `docs/STYLEGUIDE.md`.

---

## Fuentes de Verdad (Raíz)

| Archivo                                     | Propósito                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| [README.md](../README.md)                   | Qué es el sitio, stack, comandos, arranque                               |
| [AGENTS.md](../AGENTS.md)                   | Contrato operativo para agentes/IA                                       |
| [ARCHITECTURE.md](../ARCHITECTURE.md)       | Arquitectura, módulos, decisiones cardinales, stack                      |
| [CONTRIBUTING.md](../CONTRIBUTING.md)       | Cómo contribuir (estándar GitHub)                                        |
| [SECURITY.md](../SECURITY.md)               | Política de seguridad, versiones soportadas, reporte de vulnerabilidades |
| [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) | Código de conducta                                                       |
| [CHANGELOG.md](../CHANGELOG.md)             | Historial de cambios (Keep a Changelog)                                  |

---

## Documentación Viva (Esta Carpeta)

| Archivo                          | Contenido                                                                                                        |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [DESIGN.md](./DESIGN.md)         | Perfil design system: tokens `--ax-*`, perfil VisualManual, reglas visuales, desempate, mapa `--ds-*` → `--ax-*` |
| [STYLEGUIDE.md](./STYLEGUIDE.md) | Convenciones código: TypeScript, React, estilos, naming, accesibilidad, tests, commits, documentación            |
| [SECURITY.md](./SECURITY.md)     | Normativa aplicable (RGPD, LSSI-CE, WCAG, ePrivacy) + ROPA art. 30 + evidencias + seguridad de la plataforma     |
| [guides.md](./guides.md)         | Guías técnicas: desarrollo local, calidad/CI, accesibilidad, design system, componentes                          |
| [runbooks.md](./runbooks.md)     | Runbooks: CI/deploy, política de despliegue, procedimiento de release                                            |
| [ROADMAP.md](./ROADMAP.md)       | Roadmap por fases (completado / en progreso / futuro)                                                            |

---

## Tests

- [tests/README.md](../tests/README.md) — Infraestructura Playwright e2e/a11y + Vitest con cobertura 80%

---

En la raíz: [README.md](../README.md), [AGENTS.md](../AGENTS.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [CONTRIBUTING.md](../CONTRIBUTING.md), [SECURITY.md](../SECURITY.md), [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md), [CHANGELOG.md](../CHANGELOG.md).
