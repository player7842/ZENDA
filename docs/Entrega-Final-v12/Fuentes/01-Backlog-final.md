# Backlog final y trazabilidad

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D1 · Gestión**

## 1. Resultado de implementación

El corte del backlog en `99390d6`, merge del acta, contiene 42 historias y las 42 tienen estado **Implementado**. El porcentaje de implementación declarado es **42 ÷ 42 = 100 %**. El estado describe el avance de construcción. La columna de aceptación evalúa los registros de prueba disponibles.

| Estado en la matriz de aceptación | Historias | Interpretación |
| --- | --- | --- |
| Aceptada en producción | 2 | HU-003 y HU-040, con confirmación explícita. |
| Aceptada local | 10 | Validación local documentada por el responsable. |
| Técnica | 19 | Código, pruebas o registro técnico vinculado. |
| Pendiente | 9 | Evidencia individual sin vincular para esa historia. |
| Pendiente de prueba en navegador | 2 | La matriz exige registro específico de navegador. |
| Total | 42 | Base del cálculo. |

La aceptación funcional individual registrada es **12/42 = 28,57 %**, combinando la evidencia local y de producción con esos estados. Las pruebas transversales de roles, entrega y operación también constan en el acta. No se reinterpretan las 30 filas restantes como aprobación individual.

## 2. Inventario de historias

| HU | Historia | Responsable | Aceptación |
| --- | --- | --- | --- |
| HU-001 | Registro de aprendiz | Hernán Robledo | Técnica |
| HU-002 | Inicio de sesión | Hernán Robledo | Técnica |
| HU-003 | Recuperación de contraseña | Hernán Robledo | Aceptada en producción |
| HU-004 | Sesión segura | Hernán Robledo | Técnica |
| HU-005 | Protección de rutas por rol | Hernán Robledo | Técnica |
| HU-006 | Gestión de usuarios | Hernán Robledo | Pendiente |
| HU-007 | Desactivación y eliminación de usuarios | Hernán Robledo | Técnica |
| HU-008 | Carga masiva de usuarios | Nicolás Aparicio | Aceptada local |
| HU-009 | Gestión de fichas | Hernán Robledo | Pendiente |
| HU-010 | Aprendices en una ficha | Nicolás Aparicio | Pendiente |
| HU-011 | Asignación de instructores a fichas | Hernán Robledo | Técnica |
| HU-012 | Gestión de programas de formación | Leyner Buitrago | Aceptada local |
| HU-013 | Diagnóstico y copia de seguridad | Hernán Robledo | Aceptada local |
| HU-014 | Creación de proyecto | Nicolás Aparicio | Técnica |
| HU-015 | Unirse a un proyecto | Nicolás Aparicio | Técnica |
| HU-016 | Consulta de mi proyecto | Nicolás Aparicio | Pendiente |
| HU-017 | Cambio de ficha del aprendiz | Nicolás Aparicio | Pendiente |
| HU-018 | Cesión de liderazgo | Hernán Robledo | Técnica |
| HU-019 | Carpetas de una fase | Nicolás Aparicio | Técnica |
| HU-020 | Subida de evidencias | Nicolás Aparicio | Aceptada local |
| HU-021 | Consulta de evidencias y fases | Nicolás Aparicio | Pendiente |
| HU-022 | Versiones y eliminación de evidencias | Nicolás Aparicio | Aceptada local |
| HU-023 | Evaluación de evidencias | Omar González | Técnica |
| HU-024 | Aprobación de carpetas en bloque | Omar González | Técnica |
| HU-025 | Estado y porcentaje de avance | Omar González | Técnica |
| HU-026 | Observaciones del instructor | Hernán Robledo | Técnica |
| HU-027 | Consulta de observaciones | Omar González | Pendiente |
| HU-028 | Creación y asignación de tareas | Omar González | Técnica |
| HU-029 | Avance de mis tareas | Omar González | Técnica |
| HU-030 | Confirmación de tareas | Omar González | Técnica |
| HU-031 | Tablero y progreso de tareas | Omar González | Pendiente |
| HU-032 | Paneles de resumen por rol | Omar González | Pendiente |
| HU-033 | Seguimiento académico de fichas y proyectos | Omar González | Técnica |
| HU-034 | Reporte en PDF | Leyner Buitrago | Aceptada local |
| HU-035 | Reporte en Excel | Leyner Buitrago | Aceptada local |
| HU-036 | Creación de lista de chequeo | Nicolás Aparicio | Aceptada local |
| HU-037 | Importación, exportación y copia de listas | Leyner Buitrago | Aceptada local |
| HU-038 | Evaluación con lista de chequeo | Leyner Buitrago | Aceptada local |
| HU-039 | Páginas legales y aviso de cookies | Leyner Buitrago | Pendiente de prueba en navegador |
| HU-040 | Tema e interfaz del panel | Leyner Buitrago | Aceptada en producción |
| HU-041 | Mensajes guiados | Leyner Buitrago | Pendiente de prueba en navegador |
| HU-042 | Página de inicio pública | Leyner Buitrago | Técnica |

## 3. Alcance del cierre y justificación

El equipo cerró la liberación con CI verde, pruebas de producción de los cuatro roles, recuperación en Gmail e integración de evidencias privadas. Las historias con evidencia técnica o individual por completar conservan su estado en la matriz. No se identificó una historia sin implementar en el CSV al corte. El seguimiento debe adjuntar evidencia por requisito cuando se requiera evaluación exhaustiva. No se incluyeron NoSQL, IoT ni aplicación móvil nativa.

Cada responsable y revisor se toman de la asignación del backlog. Los commits sirven para rastrear cambios, revisiones y merges. Su cantidad no mide esfuerzo ni reemplaza una evidencia individual.

## 4. Fuentes para sustentar

- [Backlog versionado](https://github.com/player7842/ZENDA/blob/99390d60bf4efbba69a557da7fe589ae9f4d1c2b/docs/gestion/backlog.csv).
- [Matriz de aceptación](https://github.com/player7842/ZENDA/blob/99390d60bf4efbba69a557da7fe589ae9f4d1c2b/docs/Testing/aceptacion-hu-v12.md).
- [Acta integrada](https://github.com/player7842/ZENDA/pull/38) y [base funcional v12](https://github.com/player7842/ZENDA/tree/v12.0.0).
