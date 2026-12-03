# Hoja de ruta de etapa productiva

El orden se revisa en el acta de liberación. Los responsables son funciones propuestas. El equipo asignará personas y fechas en E6.

| Hito | Qué entregar | Responsable propuesto | Dependencia | Criterio de salida |
| --- | --- | --- | --- | --- |
| Liberación académica | Candidato integrado, checks, demo y acta | Coordinación y QA | Aceptación local y externa | SHA, evidencia y aprobación trazables |
| Almacenamiento | Bucket privado y credenciales por entorno | Backend y operación | Decidir proveedor y gestionar accesos | Versiones 1 y 2 descargables y permisos verificados después de redesplegar |
| Recuperación operativa | Restaurar datos y objetos del mismo punto | Datos y operación | Bucket, inventario, política de respaldos | Comparación de inventarios y hashes con RTO/RPO medidos |
| Correo y acceso | Servicio de correo real y recorridos de verificación y recuperación | Backend | Definir ambiente y proveedor | Correo entregado y enlace válido |
| Observabilidad | Monitoreo web, API y datos; ruta de incidentes | Operación | Entorno productivo disponible | Alerta de prueba recibida y responsable identificado |
| Depuración posterior | Inventario de archivos y guías, PR separado | Equipo técnico | Entrega estabilizada | Referencias actualizadas y build, pruebas y migraciones en verde |
