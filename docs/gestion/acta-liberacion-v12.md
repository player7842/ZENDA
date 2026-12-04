# Acta de liberación · ZENDA v12.0.0

| Campo | Registro |
| --- | --- |
| Proyecto y alcance | ZENDA, entrega formativa SENA. 42 HU como universo de trazabilidad |
| Base funcional verificada | `66f0eb177671f3e1c7e67ef1a284904df77ce92c` |
| Entorno de prueba | Docker local, PostgreSQL 16, migraciones 002–008 |
| Resultado disponible | E3 validada localmente. Candidato E5 d76989e: 139/139 pruebas, 88,53 % de autenticación, 72,33 % de evaluación y restauración en 10 s. Postman aprobado tras repetir la solicitud de evaluación de ítem |
| Evidencia | [Informe PSI](../Testing/informe-verificacion-psi.md), [evidencia E4](../Testing/evidencias/e4-f6b2a58fe6.md) y [trazabilidad](../Testing/aceptacion-hu-v12.md) |
| Integración en `develop` | El [PR #31](https://github.com/player7842/ZENDA/pull/31) integró E6 en `c730516`. El [PR #33](https://github.com/player7842/ZENDA/pull/33) incorporó el candidato `f3c393a` en el merge `000ad05`. |
| CI y commit de entrega | El [CI de `000ad05`](https://github.com/player7842/ZENDA/actions/runs/47260746447) pasó. Queda por registrar el SHA final desplegado. |
| URL y SHA de Render y Vercel; entorno Neon | Pendientes de verificación externa |
| Evaluador, tiempos de demo y cinco aceptaciones | AC-01 a AC-05 aprobados por el responsable desde otro equipo. Para E5 el responsable aprobó la validación interna y dispensó la aceptación independiente y el ensayo cronometrado |
| Alcance aprobado pendiente de operación | Almacenamiento S3, observabilidad productiva y puesta en servicio |
| Cierre de QA E5 | H-03 verificado en Docker QA. H-13 revalidado en Docker y Chrome: sin token ni perfil persistidos, renovación HTTP 200 y acceso al panel rechazado tras salir. E5 cerrada el 2 de diciembre de 2026 con el alcance autorizado |
| Aprobación, fecha y etiqueta v12.0.0 | Pendientes |

Para aprobar, anexar el SHA exacto integrado y publicado, el resultado de los checks, la evidencia de los requisitos comprometidos, las excepciones aprobadas y las personas que firman. Verificar autenticación, roles, listado de fichas y flujo de evidencias desde un navegador externo. Registrar el resultado de la recuperación y el origen de los datos demo. El tag se crea en E6 tras verificar la versión publicada.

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
