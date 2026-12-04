# ZENDA · Entrega final v12.0.0

![Encabezado ZENDA CGMLTI](Recursos/encabezado-zenda.png)

Servicio Nacional de Aprendizaje · Centro de Gestión de Mercados, Logística y Tecnologías de la Información

Proyecto formativo de Análisis y Desarrollo de Software · 4 de diciembre de 2026

## Evidencias para los 12 criterios

La numeración sigue la [lista de chequeo T4](Complementarios/20-Lista-de-chequeo-T4.md).

| N.º | Dim. | Criterio | Evidencia y fuente |
| --- | --- | --- | --- |
| 1 | D1 | Backlog y retrospectiva | [Backlog final](Fuentes/01-Backlog-final.md) · [CSV](../gestion/backlog.csv) · [Retrospectiva](Fuentes/10-Retrospectiva.md) |
| 2 | D1 | Plan de implantación | [Secuencia, responsables y criterios de cierre](Fuentes/03-Plan-de-implantacion.md) · [Control de implantación](Complementarios/21-Control-de-implantacion.md) |
| 3 | D2 | Sistema integrado | [Arquitectura de producción](../Diagramas/produccion-v12.md) · [Acta de liberación](Fuentes/12-Acta-de-liberacion.md) · [Verificación](Fuentes/09-Informe-final-de-calidad.md) |
| 4 | D2 | Manejo de errores e integridad referencial | [Manual técnico](Fuentes/02-Manual-tecnico.md) · [Migración 002](../../Database/migrations/002_semana2.sql) · [Seguimiento SEG-01](Complementarios/19-Reporte-de-defectos.md) |
| 5 | D2 | Roles, permisos y organización del código | [Matriz de permisos](../Requisitos/matriz-permisos.md) · [Aceptación por HU](../Testing/aceptacion-hu-v12.md) · [CI del corte liberado](https://github.com/player7842/ZENDA/actions/runs/47285324778) |
| 6 | D2* | IoT y móvil, si aplica | El alcance de v12 es web adaptable en navegador. [Arquitectura](../Diagramas/produccion-v12.md) · [Acta de liberación](Fuentes/12-Acta-de-liberacion.md) |
| 7 | D3 | Despliegue y configuración por ambiente | [Guía de despliegue](Fuentes/05-Guia-de-despliegue.md) · [Sistema publicado](https://zenda-flax.vercel.app/) · [Acta oficial](../gestion/acta-liberacion-v12.md) |
| 8 | D3 | Instalación técnica y manual de usuario | [Instalación](Fuentes/04-Manual-de-instalacion.md) · [Manual y plan de capturas](Fuentes/07-Manual-de-usuario.md) · [Guía web](../Manual-Usuario/index.md) |
| 9 | D3 | Copias y migración | [Estrategia](Fuentes/06-Copias-y-migracion.md) · [Restauración de PostgreSQL](../Setup/restauracion-postgresql.md) |
| 10 | D4 | Plan de aseguramiento de calidad | [Plan de calidad](Fuentes/08-Plan-de-aseguramiento-de-calidad.md) · [Índice QA](../Testing/README.md) · [Registro de métricas](Complementarios/17-Registro-de-metricas.md) |
| 11 | D4 | Verificación y defectos | [Informe final](Fuentes/09-Informe-final-de-calidad.md) · [Informe PSI de E5](../Testing/informe-verificacion-psi.md) · [Defectos](Complementarios/19-Reporte-de-defectos.md) |
| 12 | D5 | Dominio del sistema y reflexiones | [Guion del 5 de diciembre](Fuentes/11-Guion-de-sustentacion.md) · [Retrospectiva y reflexiones](Fuentes/10-Retrospectiva.md) · [Asignaciones](../gestion/reparto-equipo.md) |

Los doce documentos principales están en [Markdown](Fuentes/) y [Word](Word/). Los [complementarios](Complementarios/README.md) reúnen los adjuntos y registros de QA. La [revisión de las carpetas](Revision-docs.md) explica el alcance del dossier.

## Referencias de producción

| Componente | Registro |
| --- | --- |
| Código liberado | `5a58c41b95ee84655089a093718cbd7f0ab0403e`, repositorio original |
| Frontend | [ZENDA en Vercel](https://zenda-flax.vercel.app/), espejo personal `510a5f4e0bdaf8e852bed25d65723859348289f5` |
| Backend | [API en Render](https://zenda-q14s.onrender.com/api/health), Docker |
| Datos, archivos y correo | PostgreSQL en Neon, Supabase Storage por S3 y Brevo por HTTPS |
| Evidencia | Pruebas confirmadas por el responsable en el acta, CI verificado y resultados históricos identificados por entorno |

El [backlog](../gestion/backlog.csv) registra 42/42 HU implementadas (100 %). La [matriz de aceptación](../Testing/aceptacion-hu-v12.md) documenta aceptación individual para 12/42 (28,57 %), con 10 locales y 2 en producción. El [ensayo E5](../Testing/informe-verificacion-psi.md) corresponde al candidato `d76989e`. En `main`, el [CI de la liberación](https://github.com/player7842/ZENDA/actions/runs/47285324778) corresponde a `5a58c41` y el [CI del dossier](https://github.com/player7842/ZENDA/actions/runs/47351427973) a `969d889`.
