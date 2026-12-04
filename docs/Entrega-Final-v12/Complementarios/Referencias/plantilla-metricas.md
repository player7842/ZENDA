# Plantilla Metricas de Calidad Software

Plantilla de origen. Sus ejemplos ilustran el formato.

## Métricas de Calidad

| Categoría | Métrica | Descripción | Fórmula / Método | Meta | Resultado | Unidad / Escala | Estado | Observaciones |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Producto | Densidad de defectos | Errores por mil líneas de código (KLOC) | Defectos / KLOC | ≤ 1.5 | 1.2 | Defectos / KLOC | 🟢 Cumple | Nivel aceptable |
| Producto | Cobertura de pruebas | Porcentaje de código probado | (Líneas ejecutadas / Líneas totales) × 100 | ≥ 80% | 87% | % | 🟢 Cumple | Buen nivel de pruebas automatizadas |
| Proceso | Cumplimiento del cronograma | Tareas realizadas según planificación | (Tareas completadas / Planificadas) × 100 | ≥ 90% | 92% | % | 🟢 Cumple | Entrega a tiempo |
| Proceso | Tasa de corrección de defectos | Defectos corregidos respecto a los reportados | Defectos corregidos / Reportados | ≥ 90% | 88% | % | 🟡 En riesgo | Requiere seguimiento |
| Mantenimiento | MTTR | Tiempo promedio para reparar fallas | Tiempo total reparación / Nº fallas | ≤ 4h | 3.5h | Horas | 🟢 Cumple | Buen tiempo de respuesta |
| Fiabilidad | MTBF | Tiempo promedio entre fallas | Horas operación / Nº fallas | ≥ 120h | 150h | Horas | 🟢 Cumple | Sistema estable |
| Satisfacción | Satisfacción del usuario | Evaluación promedio del usuario final | Promedio encuesta (1–5) | ≥ 4 | 4.3 | Escala 1–5 | 🟢 Cumple | Opinión positiva general |
