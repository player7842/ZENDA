# La gestión de defectos

**Material de referencia del instructor.** Los campos de ejemplo pertenecen al formato de origen. Los resultados de ZENDA se documentan en las ediciones aplicadas.

Es un proceso clave dentro del aseguramiento de la calidad del software (QA) que se encarga de identificar, registrar, clasificar, analizar, y dar seguimiento a los defectos encontrados durante el ciclo de vida del desarrollo del software.

¿Qué es un defecto?

Un defecto es cualquier desviación entre el comportamiento esperado y el comportamiento real de un sistema. También se le puede llamar bug, error o incidencia.

Fases de la Gestión de Defectos

Identificación del defecto

Puede ser detectado durante pruebas, revisiones de código, o incluso por el usuario final.

Se registra con detalles: descripción, pasos para reproducir, entorno, severidad, etc.

Registro del defecto

Se documenta en una herramienta de gestión (como Jira, Bugzilla, Redmine, etc.).

Se le asigna un ID único y se establecen campos como:

Prioridad

Severidad

Estado

Responsable

Clasificación del defecto

Según severidad (impacto técnico): Crítico, Mayor, Menor, Trivial.

Según prioridad (urgencia para corregir): Alta, Media, Baja.

Análisis del defecto

El equipo de desarrollo analiza la causa raíz del defecto.

Se decide si se corrige inmediatamente, se difiere o se descarta (en caso de ser irrelevante o duplicado).

Asignación y corrección

El defecto se asigna a un desarrollador para que lo corrija.

Se implementa una solución y se actualiza el estado del defecto (por ejemplo, de "Abierto" a "En progreso").

Verificación de la corrección

El equipo de QA realiza pruebas para verificar que el defecto ha sido corregido y que no ha introducido regresiones.

Cierre del defecto

Si la corrección es válida, el defecto se marca como "Cerrado".

Si persiste, se reabre para una nueva corrección.

Estados comunes de un defecto

| Estado | Descripción |
| --- | --- |
| Nuevo | Recién reportado, pendiente de análisis. |
| Asignado | Se ha asignado a un desarrollador. |
| En progreso | El desarrollador está trabajando en la solución. |
| Resuelto | Se ha aplicado una solución. |
| Verificado | QA ha confirmado que está corregido. |
| Cerrado | El ciclo del defecto ha terminado. |
| Reabierto | El defecto persiste o ha reaparecido. |
| Rechazado | No se considera un defecto válido. |

Herramientas para la Gestión de Defectos

Jira

Bugzilla

Redmine

Mantis

Azure DevOps

TestRail (integrado con gestión de pruebas)

Importancia de una buena Gestión de Defectos

Mejora la calidad del producto final.

Reduce costos al detectar errores tempranamente.

Facilita la colaboración entre QA, desarrollo y otros equipos.

Permite métricas e informes útiles para la mejora continua.
