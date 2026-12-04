# Revisión de las carpetas de documentación

| Carpeta | Revisión para v12 | Fuente vigente |
| --- | --- | --- |
| Colaboracion | Flujo original con `main` y `develop`, ramas de trabajo temporales y PR de liberación. La réplica personal publica el frontend. | [Flujo GitHub](../Colaboracion/flujo-github.md) |
| Conceptos | Material formativo. Las afirmaciones de implementación se comprueban con la arquitectura y la configuración de v12. | [Arquitectura](../Referencia-Tecnica/arquitectura.md) |
| Diagramas | Modelos anteriores conservados como evidencia de análisis. Los diagramas de producción resumen topología, componentes, dominio, datos y flujos comprobados. | [Modelos v12](../Diagramas/produccion-v12.md) |
| Logos | Recursos de referencia para documentos y presentaciones. | [Logos](../Logos/) |
| Manual-Usuario | Acceso público, roles, evidencias, límites y guía de capturas. | [Manual web](../Manual-Usuario/index.md) |
| Material-grafico | Paleta y piezas de diseño. Su procedencia queda diferenciada de las capturas de operación. | [Material gráfico](../Material-grafico/) |
| Referencia-Tecnica | La arquitectura, el mapa de API y el modelo de datos se concilian con el código y migraciones hasta 011. | [Referencia v12](../Diagramas/produccion-v12.md) |
| Requisitos | 42 HU implementadas según backlog. La matriz conserva resultados técnicos, manuales y evidencia individual pendiente. | [Trazabilidad](../Requisitos/matriz-trazabilidad.md) · [Aceptación](../Testing/aceptacion-hu-v12.md) |
| Setup | Docker Compose en local y Vercel, Render, Neon, Supabase y Brevo en producción. | [Guía de despliegue](../Setup/despliegue-render-vercel-neon.md) |
| Testing | Separación entre resultados históricos, CI del candidato y aceptación en producción. | [Índice QA](../Testing/README.md) |
| gestion | Acta, backlog, responsabilidades, implantación y retrospectiva contrastados con historial y evidencia disponible. | [Acta](../gestion/acta-liberacion-v12.md) · [Dossier](README.md) |

## Evidencias y límites del expediente

- Las plantillas del ZIP sirvieron para contrastar estructura, responsables, criterios y registros. Los datos de ejemplo, métricas y servicios hipotéticos se sustituyeron por datos del proyecto.
- Las métricas históricas se mantienen asociadas al SHA y al entorno de ejecución. La aprobación del CI de producción se registra por separado.
- El manual de usuario conserva los nueve apartados del PDF revisado y cuatro capturas recortadas de las páginas 10 a 12. El manual técnico conserva sus ocho bloques temáticos. Los archivos originales se utilizaron como fuentes de revisión.
- Los accesos a cada rol se documentan con procedimientos y aceptación del responsable. Las capturas privadas, nombres, fechas exactas por trimestre y reflexiones personales solo se incorporan con evidencia autorizada.
- Las secciones históricas de un documento mantienen su valor como registro. Para operación actual, las secciones marcadas v12 y el dossier tienen prioridad.

## Alcance de la actualización en Markdown

Se actualizaron las entradas de los manuales, guías de instalación, variables, despliegue, autenticación, restricciones y QA. Se revisaron las once carpetas preexistentes de docs. Los diagramas de análisis, hallazgos por semana, historias individuales, registros de pruebas y propuestas antiguas conservan sus cortes históricos. Las carpetas de logotipos y material gráfico conservan sus recursos originales. Las cifras del informe PSI mantienen el entorno de medición. Los adjuntos del instructor se consultan en [Complementarios](Complementarios/README.md).
