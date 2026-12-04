# Guion para la sustentación

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D5 · Demostración integrada y reflexión final**

## 1. Secuencia sugerida para 15 minutos

| Minuto | Acción | Evidencia |
| --- | --- | --- |
| 0–2 | Explicar la necesidad del CGMLTI, el alcance y los cuatro roles. | Portada y mapa de procesos. |
| 2–5 | Recorrer SPA, API y PostgreSQL. Ubicar Supabase, Brevo y los límites de cada rol. | Diagrama y commits de despliegue. |
| 5–9 | Mostrar un aprendiz que entrega, un instructor que revisa y el historial de versiones. | Archivo de prueba y rechazo con cuenta ajena. |
| 9–11 | Mostrar panel de coordinación y administración, con ámbito y confirmaciones. | Consulta de ficha, reporte o respaldo según permisos. |
| 11–13 | Explicar controles de QA, un defecto real y la medición asociada. | CI y el caso NoSuchBucket. |
| 13–15 | Cerrar con aprendizajes, límites del alcance y versión publicada. | Acta y etiqueta. |

## 2. Dominio común para cada integrante

Cada persona debe poder explicar quién usa ZENDA, qué datos se protegen, dónde se guardan los archivos, cómo se actualiza una versión, cómo se aplica una migración y cómo se recupera una cuenta. Después conecta su aporte particular con el flujo completo. El ensayo de sustentación alterna el orden de exposición para verificar que cualquiera pueda retomar la explicación.

## 3. Preguntas de control

| Pregunta | Respuesta que debe demostrarse |
| --- | --- |
| ¿Cómo se protege una evidencia? | La API comprueba rol y pertenencia. PostgreSQL guarda catálogo e historial. El bucket es privado y la API descarga con autorización. |
| ¿Por qué se ven SHA distintos en Render y Vercel? | Son repositorios con historiales distintos. El corte comparado contiene los mismos archivos. |
| ¿Qué implica 42/42? | Es implementación declarada. La aceptación individual tiene su propia matriz y el informe distingue ambos indicadores. |
| ¿Qué se respalda? | PostgreSQL y los objetos del mismo corte, más un inventario de configuración. |
| ¿Qué pasó con el fallo de imágenes? | Docker incorpora ImageMagick. El arranque quedó en el Dockerfile y el bucket se ajustó a su identificador real. |

## 4. Preparación para la demo

Usar cuentas y archivos de ensayo dentro del ambiente autorizado. Abrir pestañas por rol, comprobar conectividad y preparar las referencias de CI y acta. Si el servicio está inicializando o falta acceso, mostrar el registro verificable y explicar el flujo con el diagrama. Cada integrante cierra con una reflexión propia de los cuatro trimestres.

Referencias: [ZENDA](https://zenda-flax.vercel.app/), [acta](https://github.com/player7842/ZENDA/pull/38) y [código liberado](https://github.com/player7842/ZENDA/tree/v12.0.0).
