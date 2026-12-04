# ZENDA · Entrega final v12.0.0

![Encabezado ZENDA CGMLTI](Recursos/encabezado-zenda.png)

Servicio Nacional de Aprendizaje · Centro de Gestión de Mercados, Logística y Tecnologías de la Información

Proyecto formativo de Análisis y Desarrollo de Software · 4 de diciembre de 2026

## Documentos de entrega

| Criterio | Documento Word | Fuente y verificación |
| --- | --- | --- |
| D1 · Gestión | [Backlog final](Word/01-Backlog-final.docx) | [Backlog](../gestion/backlog.csv) · [Matriz de aceptación](../Testing/aceptacion-hu-v12.md) |
| D2 · Artefactos técnicos | [Manual técnico](Word/02-Manual-tecnico.docx) | [Arquitectura actual](../Diagramas/produccion-v12.md) · [Permisos](../Requisitos/matriz-permisos.md) |
| D3 · Implantación | [Plan de implantación](Word/03-Plan-de-implantacion.docx) | [Acta oficial](../gestion/acta-liberacion-v12.md) |
| D3 | [Instalación técnica](Word/04-Manual-de-instalacion.docx) · [Despliegue](Word/05-Guia-de-despliegue.docx) | [Setup](../Setup/) |
| D3 | [Copias y migración](Word/06-Copias-y-migracion.docx) | [Restauración](../Setup/restauracion-postgresql.md) |
| D4 · Documentación y calidad | [Manual de usuario](Word/07-Manual-de-usuario.docx) | [Guía web](../Manual-Usuario/index.md) |
| D4 | [Plan de aseguramiento de calidad](Word/08-Plan-de-aseguramiento-de-calidad.docx) | [Índice QA](../Testing/README.md) · [Métricas y defectos](Metricas-y-defectos.xlsx) |
| D4 | [Informe final de verificación](Word/09-Informe-final-de-calidad.docx) | [Informe PSI](../Testing/informe-verificacion-psi.md) · [CI de la versión](https://github.com/player7842/ZENDA/actions/runs/47285324778) |
| D5 · Equipo y proceso | [Retrospectiva](Word/10-Retrospectiva.docx) · [Guion de sustentación](Word/11-Guion-de-sustentacion.docx) | [Asignaciones](../gestion/reparto-equipo.md) · [Historial](../../CHANGELOG.md) |
| D1 y D3 | [Acta de liberación](Word/12-Acta-de-liberacion.docx) | [PR del acta](https://github.com/player7842/ZENDA/pull/38) · [Etiqueta v12.0.0](https://github.com/player7842/ZENDA/tree/v12.0.0) |

Las [fuentes editables](Fuentes/) conservan el mismo contenido base que las ediciones Word. La [revisión de las carpetas](Revision-docs.md) indica qué referencias deben usarse para v12 y cuáles conservan evidencia de cortes anteriores.

## Referencias de producción

| Componente | Registro |
| --- | --- |
| Código liberado | `5a58c41b95ee84655089a093718cbd7f0ab0403e`, repositorio original |
| Frontend | [ZENDA en Vercel](https://zenda-flax.vercel.app/), espejo personal `510a5f4e0bdaf8e852bed25d65723859348289f5` |
| Backend | [API en Render](https://zenda-q14s.onrender.com/api/health), Docker |
| Datos, archivos y correo | PostgreSQL en Neon, Supabase Storage por S3 y Brevo por HTTPS |
| Evidencia | Pruebas confirmadas por el responsable en el acta, CI verificado y resultados históricos identificados por entorno |

**Lectura de porcentajes.** El backlog registra 42/42 HU implementadas. La matriz de aceptación conserva el estado y la evidencia individual de cada HU. Ambos registros miden cosas distintas. El alcance de esta entrega es una aplicación web adaptable en navegador.
