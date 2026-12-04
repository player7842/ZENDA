# PLAN DE IMPLANTACIÓN

**Material de referencia del instructor.** Los campos de ejemplo pertenecen al formato de origen. Los resultados de ZENDA se documentan en las ediciones aplicadas.

1. Información General del Proyecto

Nombre del Sistema: [Ej. Sistema de Gestión de Ventas v1.0]

Fecha de Implantación: [DD/MM/AAAA]

Ventana de Mantenimiento / Despliegue: [Ej. 01:00 AM - 05:00 AM]

Líder de Implantación: [Nombre del responsable principal]

Versión / Build: [Ej. v1.2.0-release]

2. Roles y Responsables

| Rol | Nombre / Equipo | Modulo / Área | Datos de Contacto |
| --- | --- | --- | --- |
| Líder de Proyecto / Product Owner | [Nombre] | Gestión / Aprobaciones | [Teléfono / Email] |
| Líder Técnico / DevOps | [Nombre] | Despliegue e Infraestructura | [Teléfono / Email] |
| Desarrollador Backend / Frontend | [Nombre] | Código y Correcciones rápidas | [Teléfono / Email] |
| Administrador de BD (DBA) | [Nombre] | Migración y Scripts de datos | [Teléfono / Email] |
| Líder de Control de Calidad (QA) | [Nombre] | Pruebas de Humo (Smoke Testing) | [Teléfono / Email] |
| Soporte / Nivel 1-2 | [Nombre] | Monitoreo y Atenciones post-despliegue | [Teléfono / Email] |

3. Prerrequisitos y Checklist Previo

| ID | Actividad | Responsable | Estado (Pendiente/OK) |
| --- | --- | --- | --- |
| PR-01 | Confirmar aprobación formal del cliente/Sponsor para paso a producción. | Líder de Proyecto | [ ] |
| PR-02 | Backup completo de Base de Datos y archivos existentes en producción. | DBA / DevOps | [ ] |
| PR-03 | Generación de tags/release final en repositorio de código (Git). | Dev Lead | [ ] |
| PR-04 | Verificación de certificados SSL, dominio y DNS activos. | DevOps | [ ] |
| PR-05 | Confirmar variables de entorno de producción (claves, Tokens, APIs). | DevOps / Dev | [ ] |
| PR-06 | Notificar a usuarios finales / clientes sobre la ventana de mantenimiento. | Comunicaciones | [ ] |

4. Secuencia de Actividades de Despliegue

Fase 1: Pre-Despliegue (Preparación)

| N° | Hora Est. | Actividad / Tarea | Responsable | Criterio de Éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 1.1 | 01:00 AM | Activar pantalla/modo de mantenimiento en la aplicación actual. | DevOps | Sitio responde con vista de mantenimiento y código HTTP 503. | [ ] |
| 1.2 | 01:15 AM | Ejecutar copia de respaldo (Dump DB + Assets) y validar integridad del archivo. | DBA | Backup generado correctamente y accesible en almacenamiento seguro. | [ ] |
| 1.3 | 01:30 AM | Congelar transacciones activas y cerrar sesiones de usuarios. | DBA / SysAdmin | 0 conexiones activas a la base de datos de producción. | [ ] |

Fase 2: Ejecución del Despliegue

| N° | Hora Est. | Actividad / Tarea | Responsable | Criterio de Éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 2.1 | 01:45 AM | Desplegar infraestructura/contenedores (Docker, K8s, Servidor Web). | DevOps | Servicios creados e iniciados sin errores en logs. | [ ] |
| 2.2 | 02:15 AM | Ejecutar scripts de migración de Base de Datos (DDL/DML). | DBA / Dev | Migraciones ejecutadas al 100% sin excepciones de sintaxis o claves. | [ ] |
| 2.3 | 02:45 AM | Publicar compilado de aplicación web (Frontend & Backend APIs). | DevOps / Dev | Endpoints responden estado HTTP 200/201. Assets estáticos cargados. | [ ] |
| 2.4 | 03:15 AM | Configurar e integrar servicios de terceros (Pasarelas de pago, Mails, etc.). | Dev Lead | Conexión exitosa y autenticada con API externas en producción. | [ ] |

Fase 3: Post-Despliegue y Verificación

| N° | Hora Est. | Actividad / Tarea | Responsable | Criterio de Éxito | Estado |
| --- | --- | --- | --- | --- | --- |
| 3.1 | 03:30 AM | Ejecución de Pruebas de Humo (Smoke Test) en producción. | QA Lead | Flujos críticos validados: Login, Registro, Transacción principal, Logout. | [ ] |
| 3.2 | 04:00 AM | Validar logs de errores en herramientas de monitoreo (Datadog, Sentry, CloudWatch). | DevOps | Sin excepciones fatales o errores 5xx recurrentes. | [ ] |
| 3.3 | 04:30 AM | Desactivar modo de mantenimiento y restaurar tráfico normal de usuarios. | DevOps | Sitio accesible públicamente para todos los usuarios. | [ ] |
| 3.4 | 04:45 AM | Enviar comunicado oficial de implantación exitosa. | Líder de Proyecto | Notificación enviada a partes interesadas y stakeholders. | [ ] |

5. Plan de Marcha Atrás (Rollback)

Criterios de Activación del Rollback: Se ejecutará si se presentan fallos críticos no corregibles dentro de la ventana de mantenimiento, como pida de datos incontrolada, caída completa del servicio sin solución dentro de 45 minutos o fallos masivos en la prueba de humo.

| Paso | Hora Máx. | Actividad de Reversión | Responsable | Criterio de Validación |
| --- | --- | --- | --- | --- |
| R-01 | 04:00 AM | Decisión formal de abortar y ejecutar Rollback. | Product Owner / Tech Lead | Autorización verbal/escrita confirmada. |
| R-02 | 04:05 AM | Restaurar backup de Base de Datos previo al despliegue. | DBA | Base de datos en el estado exacto anterior a las 01:00 AM. |
| R-03 | 04:20 AM | Revertir código al Tag/Commit de la versión estable anterior. | DevOps | Servidores ejecutando versión anterior probada. |
| R-04 | 04:35 AM | Pruebas de verificación de la versión anterior. | QA | Confirmación de que el sistema anterior opera normalmente. |
| R-05 | 04:50 AM | Desactivar pantalla de mantenimiento y notificar incidencia. | Líder de Proyecto | Aplicación operativa en versión previa. Reporte de incidencia enviado. |
|  |  |  |  |  |

6. Criterios de Aceptación y Cierre de la Implantación

El proceso de implantación se considerará EXITOSO únicamente cuando se cumplan los siguientes puntos:

Pruebas de Humo: 100% de los flujos críticos (Autenticación, navegación, BD, consumo de API) ejecutados sin errores.

Estabilidad: Menos de un 1% de tasa de error en peticiones HTTP registradas durante las primeras 2 horas post-salida.

Rendimiento: Tiempos de respuesta de página web dentro de los límites acordados (ej. segundos de carga).

Firmas de Conformidad:

Líder de Proyecto: ______________________

Líder Técnico: ______________________

Responsable QA: ______________________

![Imagen de la fuente](Figuras/implantacion-image1.png)
