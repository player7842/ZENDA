# Acta de liberación · ZENDA v12.0.0

| Campo | Registro |
| --- | --- |
| Proyecto y alcance | ZENDA, entrega formativa SENA. 42 HU como universo de trazabilidad |
| Base funcional verificada | `66f0eb177671f3e1c7e67ef1a284904df77ce92c` |
| Entorno de prueba | Docker local, PostgreSQL 16, migraciones 002–008 |
| Resultado disponible | E3 validada localmente. Candidato E5 d76989e: 139/139 pruebas, 88,53 % de autenticación, 72,33 % de evaluación y restauración en 10 s. Postman aprobado tras repetir la solicitud de evaluación de ítem |
| Evidencia | [Informe PSI](../Testing/informe-verificacion-psi.md), [evidencia E4](../Testing/evidencias/e4-f6b2a58fe6.md) y [trazabilidad](../Testing/aceptacion-hu-v12.md) |
| Integración en `develop` | El [PR #31](https://github.com/player7842/ZENDA/pull/31) integró E6 en `c730516`. El [PR #33](https://github.com/player7842/ZENDA/pull/33) incorporó el candidato `f3c393a` en el merge `000ad05`. |
| CI y commit de entrega | El [CI del backend desplegado](https://github.com/player7842/ZENDA/actions/runs/47285324778) pasó. El [despliegue del frontend en Vercel](https://vercel.com/zenda6/zenda/9XpPiJqidsf4GB1DnXc1RgfZseLz) figura exitoso. |
| URL y SHA de Render y Vercel; entorno Neon | [API en Render](https://zenda-q14s.onrender.com/api/health) en `5a58c41b95ee84655089a093718cbd7f0ab0403e`. [Web en Vercel](https://zenda-flax.vercel.app/) desde el repositorio personal en `510a5f4e0bdaf8e852bed25d65723859348289f5`. Ambos commits contienen los mismos archivos. Base `neondb` en la rama `production` de Neon. |
| Evaluador, tiempos de demo y cinco aceptaciones | AC-01 a AC-05 aprobados por el responsable desde otro equipo. Para E5 el responsable aprobó la validación interna y dispensó la aceptación independiente y el ensayo cronometrado |
| Puesta en servicio y operación | API y web desplegadas. El responsable confirmó las pruebas de almacenamiento S3, restauración coordinada de datos y objetos y alerta operativa de la [hoja de ruta productiva](hoja-ruta-etapa-productiva.md). |
| Cierre de QA E5 | H-03 verificado en Docker QA. H-13 revalidado en Docker y Chrome: sin token ni perfil persistidos, renovación HTTP 200 y acceso al panel rechazado tras salir. E5 cerrada el 2 de diciembre de 2026 con el alcance autorizado |
| Aprobación, fecha y etiqueta v12.0.0 | El responsable confirmó el resultado satisfactorio de las pruebas de cierre el 4 de diciembre de 2026 (Colombia). Acta integrada en el [PR 38](https://github.com/player7842/ZENDA/pull/38) y [etiqueta v12.0.0 publicada](https://github.com/player7842/ZENDA/tree/v12.0.0) sobre el SHA de Render. |

Para aprobar, anexar el SHA exacto integrado y publicado, el resultado de los checks, la evidencia de los requisitos comprometidos, las excepciones aprobadas y las personas que firman. Verificar autenticación, roles, listado de fichas y flujo de evidencias desde un navegador externo. Registrar el resultado de la recuperación y el origen de los datos demo. El tag se crea en E6 tras verificar la versión publicada.

## Validación en producción del 4 de diciembre de 2026

| Caso | Resultado | Evidencia |
| --- | --- | --- |
| Arranque y base de datos | Contenedor Docker en servicio. Migraciones 002–011 aplicadas y conexión a PostgreSQL establecida. | Registro de despliegue de Render. |
| API y fichas públicas | `/api/health` y `/api/fichas/publicas` devolvieron HTTP 200. | Comprobación directa contra la API pública. |
| Acceso y sesión | Aprendiz, instructor, coordinador y administrador accedieron a su panel, conservaron la sesión al recargar y perdieron el acceso al cerrar sesión. | Confirmación del responsable en la web pública. |
| Recuperación de contraseña (HU-003) | Correo recibido en Gmail, enlace válido, contraseña actualizada e inicio de sesión con la nueva clave. Plantilla nueva revisada. | Confirmación del responsable y registro de entrega de Brevo. |
| Evidencias en Supabase S3 | Carga y descarga de imagen y PDF. Segunda versión disponible con historial conservado. Descarga rechazada para una cuenta ajena al proyecto. Descarga verificada después de un redespliegue. | Confirmación del responsable tras corregir el nombre del bucket en Render. |
| Interfaz (HU-040) | Verificación de los cuatro roles en escritorio y móvil, en tema claro y oscuro. | [Matriz visual](../Testing/aceptacion-hu-v12.md#revisión-visual-de-hu-040), con resultados confirmados por el responsable. |
| Recuperación operativa y observabilidad | Restauración conjunta de datos y archivos y prueba de alerta operativa aprobadas. | Resultado reportado por el responsable. |

## Anexo de aceptación de E5

El responsable de ZENDA informó que ejecutó los cinco casos en otro equipo y que todos funcionaron. Se registra como validación interna. El responsable autorizó el 2 de diciembre de 2026 cerrar E5 con esa evidencia y omitir la aceptación independiente y el ensayo cronometrado en esta etapa.

| Dato | Registro |
| --- | --- |
| Persona que ejecutó la validación interna | Responsable de ZENDA |
| Fecha y hora de ejecución | Pendiente de consignar |
| SHA y entorno efectivamente evaluados | SHA por confirmar. Docker QA, frontend http://localhost:8085/ y verificación de salud de la API en http://localhost:4015/api/health |
| Confirmación del responsable | Informó que AC-01 a AC-05 funcionaron en el segundo equipo |

| Caso | Flujo evaluado | Resultado | Observación o evidencia |
| --- | --- | --- | --- |
| AC-01 | Acceso por rol | Aprobado según el responsable | Validación interna en el segundo equipo |
| AC-02 | Carga y persistencia de dos versiones de un archivo | Aprobado según el responsable | Validación interna en el segundo equipo |
| AC-03 | Evaluación vigente e historial de una lista de chequeo | Aprobado según el responsable | Validación interna en el segundo equipo |
| AC-04 | Vista previa y carga CSV con filas válidas e inválidas | Aprobado según el responsable | Validación interna en el segundo equipo |
| AC-05 | Exportación Excel para una ficha asignada y rechazo en una ficha ajena | Aprobado según el responsable | Validación interna en el segundo equipo |

## Decisión de cierre de H-13

La rama E5 incluye la corrección. El cliente mantiene el token de acceso y el perfil en memoria, elimina claves heredadas y restaura la sesión con `zenda_refresh`. Chrome confirmó el comportamiento con el backend actualizado de Docker QA.

| Dato | Registro |
| --- | --- |
| Decisión | Corregido y revalidado en E5 |
| Pruebas del cliente | Cuatro casos aprobados con `node --test frontend/tests/sesion.test.js`. Build y lint del frontend aprobados |
| Validación integrada | Docker QA con los dos contenedores en estado Healthy. Chrome mostró el panel de aprendiz sin zenda-token ni zenda-user en localStorage y el refresco respondió HTTP 200 al recargar. El responsable confirmó que, tras salir, la URL protegida pidió iniciar sesión |

## Verificación de la liberación E6

1. Tomar como referencia `000ad05`, que integra el PR #33. Verificar los checks de cualquier PR posterior antes de fijar el candidato de entrega. El [PR #32](https://github.com/player7842/ZENDA/pull/32) llevó la integración anterior a `main`.
2. Revisar las ramas y los despliegues automáticos en los paneles. El Blueprint declara despliegue manual en Render. Confirmar que el servicio real usa esa configuración y revisar el comportamiento del proyecto de Vercel antes de integrar `main`.
3. Abrir el PR `develop` → `main` cuando ambas ramas estén al día. Revisar el diff y los checks y hacer el merge manual. Registrar el SHA exacto que se despliega.
4. Comprobar el proyecto, base y rama de Neon, y preparar el respaldo o rama de recuperación. La configuración del repositorio indica que Render ejecuta el migrador 002–011 antes de iniciar la API. Confirmar que ese sea el proceso efectivo para evitar dos ejecuciones operativas por separado.
5. Desplegar el SHA en Render y comprobar `/api/health` y `/api/fichas/publicas`. Después desplegar el mismo SHA en Vercel y verificar en un navegador limpio el acceso por rol, la sesión al recargar, un flujo que escriba y lea datos y los permisos negativos. Registrar el estado del correo de producción. El plan Free requiere un proveedor HTTPS o un cambio de plan para usar SMTP.
6. Registrar el estado de CI, los SHA servidos, el resultado de las pruebas y la aprobación. Publicar `v12.0.0` solo cuando se verifique que la etiqueta está libre y señala al SHA de producción aprobado.
