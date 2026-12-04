# MÉTRICAS DE CALIDAD EN PROYECTOS DE SOFTWARE

**Material de referencia del instructor.** Los campos de ejemplo pertenecen al formato de origen. Los resultados de ZENDA se documentan en las ediciones aplicadas.

1. Métricas de Producto

Evalúan las características internas y externas del software.

| Métrica | Descripción | Fórmula / Método | Unidad / Escala | Objetivo / Interpretación |
| --- | --- | --- | --- | --- |
| Densidad de defectos | Mide la cantidad de errores por tamaño del código | Defectos detectados / KLOC (mil líneas de código) | Defectos / KLOC | ≤ 1.5 indica buena calidad |
| Complejidad ciclomática | Evalúa la complejidad del código fuente | M = E - N + 2P (McCabe) | Valor numérico | < 10 = simple; > 20 = complejo |
| Cobertura de pruebas | Porcentaje de código cubierto por casos de prueba | (Líneas ejecutadas / Líneas totales) × 100 | % | ≥ 80% es recomendado |
| Reusabilidad | Mide el grado en que componentes son reutilizables | Módulos reutilizados / Total módulos | % | A mayor porcentaje, mayor eficiencia |
| Eficiencia de rendimiento | Tiempo promedio de respuesta o uso de recursos | Tiempo promedio medido | Segundos / % CPU | Menor valor = mejor rendimiento |

2. Métricas de Proceso

Miden la efectividad del desarrollo, control de cambios y pruebas.

| Métrica | Descripción | Fórmula / Método | Unidad / Escala | Interpretación |
| --- | --- | --- | --- | --- |
| Cumplimiento del cronograma | Evalúa si las tareas se realizan a tiempo | (Tareas completadas / Tareas planificadas) × 100 | % | ≥ 90% indica buena gestión |
| Esfuerzo real vs planificado | Compara el trabajo ejecutado con lo planeado | (Horas reales / Horas planificadas) × 100 | % | > 100% = sobrecarga |
| Tasa de corrección de defectos | Velocidad para resolver errores reportados | Defectos corregidos / Defectos reportados | % | Ideal ≥ 90% |
| Productividad del equipo | Mide rendimiento del equipo en sprints o iteraciones | Puntos completados / Sprint | Puntos | Depende del histórico del equipo |

3. Métricas de Mantenimiento y Fiabilidad

Se usan después del despliegue o en versiones posteriores.

| Métrica | Descripción | Fórmula / Método | Unidad / Escala | Interpretación |
| --- | --- | --- | --- | --- |
| MTBF (Mean Time Between Failures) | Tiempo promedio entre fallas | Horas de operación / Número de fallas | Horas | Mayor = más confiable |
| MTTR (Mean Time To Repair) | Tiempo promedio para reparar una falla | Tiempo total de reparación / Número de fallas | Horas | Menor = mejor mantenibilidad |
| Tasa de defectos en producción | Fallas detectadas post-lanzamiento | Defectos en producción / Total defectos | % | < 10% es aceptable |
| Satisfacción del usuario | Opinión de usuarios finales | Promedio de encuestas (1–5) | Escala | ≥ 4 indica alta satisfacción |

4. Ejemplo de Informe de Métricas de Calidad

| Indicador | Resultado | Meta | Estado | Observaciones |
| --- | --- | --- | --- | --- |
| Cobertura de pruebas | 87% | 80% | 🟢 Cumple | Buen nivel de automatización |
| Densidad de defectos | 1.2 / KLOC | ≤ 1.5 | 🟢 Cumple | Estándar aceptable |
| Cumplimiento del cronograma | 92% | ≥ 90% | 🟢 Cumple | Entrega a tiempo |
| Satisfacción del usuario | 4.3 / 5 | ≥ 4 | 🟢 Cumple | Opinión positiva general |

5. Herramientas para medir calidad

SonarQube: Análisis estático del código (bugs, duplicaciones, cobertura).

JMeter o Gatling: Métricas de rendimiento y carga.

JIRA / Azure DevOps: Seguimiento de defectos y productividad.

TestRail / Katalon / Selenium: Métricas de pruebas automatizadas.

Google Analytics / Hotjar: Para medir experiencia y usabilidad.

![Imagen de la fuente](Figuras/metricas-image1.png)
