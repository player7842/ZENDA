# Informe final de verificación de calidad

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D4 · Resultados, incidentes y límites de la evidencia**

## 1. Identificación

Corte de producción `5a58c41` en Render y `510a5f4` en Vercel. La aceptación del responsable se registró el 4 de diciembre de 2026 en Colombia. Para la sustentación se distinguen el backlog, la matriz de aceptación individual, los ensayos históricos y las corridas de CI.

| Evidencia | Resultado | Corte |
| --- | --- | --- |
| Implementación | 42/42 HU implementadas (100 %). | [Backlog](../../gestion/backlog.csv). |
| Aceptación individual | 12/42 HU (28,57 %), con 10 aceptadas en local y 2 en producción. Las otras 30 quedan pendientes de evidencia individual de aceptación. | [Matriz por HU](../../Testing/aceptacion-hu-v12.md). |
| CI de la liberación en main | Exitoso. El acta registra lint, build, tests, migración desde v11, restauración y herramientas Docker para el corte. | [Acción 47285324778](https://github.com/player7842/ZENDA/actions/runs/47285324778), `5a58c41`. |
| CI del dossier en main | Exitoso para el merge del PR #39. | [Acción 47351427973](https://github.com/player7842/ZENDA/actions/runs/47351427973), `969d889`. |
| Suite PostgreSQL y Vitest | 139/139 en el ensayo registrado. Cobertura global de líneas backend 73,76 %. | E5 `d76989e`, no extrapolada al SHA de producción. |
| Autenticación | 533/602 líneas cubiertas, 88,54 % al redondear a dos decimales. El registro histórico presenta 88,53 %. | [PSI de E5](../../Testing/informe-verificacion-psi.md), alcance de autenticación. |
| Evaluación | 149/206 líneas cubiertas, 72,33 %. | E5, funciones registradas en el alcance. |
| Postman | 38/40 inicialmente. Dos aserciones asociadas a un itemId vacío. Caso puntual aprobado al repetir con dato válido. | E5, sin registrar una nueva corrida global. |
| Recuperación de datos | E4 8 s y E5 10 s en ensayos locales. | Sin RTO/RPO productivo medido en el acta. |
| API pública | HTTP 200 en salud y fichas públicas. | Comprobación productiva registrada. |
| Aceptación | Cuatro roles y sesiones, 16 combinaciones visuales, recuperación Gmail, archivo y PDF versionados, negación a cuenta ajena, descarga tras redespliegue, restauración y alerta. | Confirmación del responsable en el [acta](https://github.com/player7842/ZENDA/pull/38). |

## 2. Defectos e incidencias de la liberación

| Registro | Síntoma e impacto | Resolución y evidencia |
| --- | --- | --- |
| H-03 | Recuperación redirigía al entorno local en el antecedente. | `FRONTEND_URL` y enlace público. Recuperación y acceso con nueva clave confirmados. |
| H-13 | El antecedente guardaba la sesión en localStorage. | Token en memoria, cookie HttpOnly, revalidación E5. |
| INC-01 | El formulario indicaba correo enviado aun con respuesta genérica. | «Solicitud recibida» y texto condicional. Revisión del flujo por responsable. |
| INC-02 | JPEG y PNG fallaban: ejecutable magick ausente. | Runtime Docker con ImageMagick. Entrega de imagen confirmada. |
| INC-03 | Render salía con 127 al interpretar el override. | Arranque en el CMD y override vacío. Log registra migraciones y servicio Live. |
| INC-04 | S3 devolvía NoSuchBucket; la entrega se interrumpía. | Se configuró el identificador real del bucket. Carga, lectura y permisos confirmados. |

Los seis casos de la tabla quedaron cerrados en los registros de QA y liberación. Para cada caso y su verificación, consulta el [reporte de defectos](../Complementarios/19-Reporte-de-defectos.md), el [PSI](../../Testing/informe-verificacion-psi.md) y el [acta oficial](../../gestion/acta-liberacion-v12.md).

Quedan dos seguimientos abiertos. **SEG-01** conserva una ubicación histórica inválida registrada por la [migración 002](../../../Database/migrations/002_semana2.sql). El equipo debe revisar los registros afectados y acordar una corrección con operación. **SEG-02** corresponde a las 30 HU sin aceptación individual documentada. El equipo debe adjuntar resultados y evidencia por HU en la [matriz](../../Testing/aceptacion-hu-v12.md). Los ensayos locales de restauración aportan tiempos de referencia. Los objetivos y mediciones productivas de recuperación siguen pendientes de registro formal.

## 3. Conclusión y trazabilidad

La versión liberada cumplió los recorridos acordados y cuenta con etiqueta, acta y CI trazables. El expediente distingue resultados automáticos, verificación directa, aceptación reportada y aspectos sin medición. Las métricas y el registro de incidencias se consultan en el [registro de métricas](../Complementarios/17-Registro-de-metricas.md) y el [reporte de defectos](../Complementarios/19-Reporte-de-defectos.md). El [informe PSI](https://github.com/player7842/ZENDA/blob/main/docs/Testing/informe-verificacion-psi.md) conserva la metodología y evidencia histórica completa.
