# Plan de implantación

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D1 · Planificación de la implantación**

## 1. Objetivo, responsables y ambientes

Implantar ZENDA para los cuatro roles del proyecto formativo, conservar los datos académicos y verificar las operaciones esenciales. Integración se organiza en `develop`, producción del backend en `main` y publicación de la web en el `main` del repo personal, que replica el código probado. Las demostraciones locales usan cuentas sintéticas. La rama aislada de Neon documentada fue un ensayo puntual.

| Función | Responsabilidad |
| --- | --- |
| Coordinación de implantación | Decide avance y reversión, identifica el SHA y registra la aceptación. |
| Backend y datos | Verifican conexión, esquema, respaldo, migraciones, autorización y almacenamiento. |
| Frontend | Verifica configuración de Vercel, rutas SPA, orígenes y navegación por rol. |
| QA | Revisa CI, evidencia, criterios de salida y pruebas posteriores al despliegue. |
| Operación | Custodia configuración, logs, respaldo y atención de incidentes. |

## 2. Secuencia de ejecución

| Paso | Actividad | Responsable | Criterio de salida |
| --- | --- | --- | --- |
| 1 | Fijar candidato, revisar PR y verificar CI del SHA. | Coordinación y QA | Candidato identificable y checks verdes. |
| 2 | Generar respaldo y ensayar restauración/migración aislada. | Datos | Inventario disponible, migraciones completadas y relaciones clave comparadas. |
| 3 | Configurar S3 privado, correo y variables por ambiente. | Backend y operación | Claves en Render, configuración vinculada al proyecto y sin secretos en Git. |
| 4 | Desplegar backend en Docker y comprobar logs. | Backend | Migraciones 002–011, conexión y HTTP 200 en salud. |
| 5 | Publicar frontend y revisar orígenes. | Frontend | Vercel exitoso, SPA accesible y API pública correcta. |
| 6 | Ejecutar aceptación con cuentas de prueba. | QA y responsable | Cuatro roles, recuperación, permisos negativos y evidencia versionada. |
| 7 | Registrar acta, informar al equipo y etiquetar. | Coordinación | PR del acta fusionado y etiqueta v12.0.0 apunta al código probado. |

## 3. Criterios de continuidad y reversión

Si el build o el arranque fallan, inspeccionar el evento y confirmar cuál instancia atiende la URL. Si la web falla, seleccionar una versión anterior compatible en Vercel. Para el backend, evaluar el despliegue anterior de Render y su compatibilidad con el esquema vigente antes de promoverlo. Si hubo cambios de datos incompatibles, detener escrituras según la ventana autorizada, ensayar restauración de datos y objetos del mismo punto en un entorno aislado, validar y autorizar la conmutación. No sobrescribir producción durante un ensayo.

Registrar fecha, versión, fase con fallo, responsable y decisión. Validar nuevamente salud, autenticación, consulta de fichas y acceso a un archivo antes de cerrar el incidente.

## 4. Evidencia de ejecución

El paso a Docker quedó en el PR 37. Render registró las migraciones y servicio activo en `5a58c41`. Vercel publicó `510a5f4` desde el repo personal. El responsable confirmó la aceptación de producción, y la etiqueta pública identifica el código liberado. Ver el [acta aprobada](https://github.com/player7842/ZENDA/pull/38) y el [CI](https://github.com/player7842/ZENDA/actions/runs/47285324778).
