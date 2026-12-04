# Manual técnico

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D2 · Artefactos técnicos**

Esta edición retoma la organización del Manual Técnico ZENDA de 23 páginas revisado por el instructor. La arquitectura, el almacenamiento, los permisos y la operación corresponden a v12.0.0.

## 1. Alcance

ZENDA permite organizar y evaluar los proyectos formativos de grupos de aprendices ADSO del CGMLTI. Los usuarios trabajan con programas, fichas, proyectos, fases, carpetas, evidencias, evaluaciones, tareas, observaciones y listas de chequeo. La liberación es una aplicación web adaptable. IoT, aplicación móvil nativa y base NoSQL quedan fuera del alcance de esta versión.

## 2. Procesos del sistema

El aprendiz crea o integra un grupo y entrega evidencias dentro de la fase y carpeta de su proyecto. El instructor asignado consulta la versión, la evalúa y deja observaciones. El coordinador consulta el avance dentro de su programa. El administrador prepara fichas, programas y usuarios y atiende incidentes operativos.

La API limita archivos a 10 MiB, comprueba el MIME real y la extensión y procesa JPEG y PNG con ImageMagick. Para validar pertenencia y persistencia usa PostgreSQL. El objeto se guarda con identificador generado y el catálogo y su historial quedan en la BD. Si falla la transacción, el controlador intenta retirar el objeto creado y registra los casos pendientes de conciliación. La descarga pasa por autorización; el bucket permanece privado.

| Respuesta | Interpretación operativa |
| --- | --- |
| 400 y 413 | Datos inválidos o tamaño superior al permitido. Revisar campo y formato. |
| 401 y 403 | Sesión o autorización insuficiente. Comprobar rol y ámbito del recurso. |
| 404 y 409 | Registro inexistente o cambio concurrente. Consultar de nuevo el estado antes de repetir. |
| 429 | Límite de solicitudes. Esperar antes de reintentar. |
| 503 en entrega | Verificar registro de Render, configuración S3 y estado de PostgreSQL. El caso NoSuchBucket se resolvió alineando el nombre configurado con el real. |

## 3. Diagramas y recorrido técnico

![Arquitectura de producción de ZENDA](../Recursos/arquitectura-produccion.png)

La figura inicial ubica los servicios del despliegue. El dossier de diagramas representa los componentes, el modelo académico, la autorización y las secuencias de entrega y recuperación. Para sustentar la consistencia de una entrega, seguir el mensaje desde la selección del archivo en la SPA hasta el registro de metadatos, y señalar el paso de compensación si falla la escritura en base de datos.

## 4. Administración de usuarios

| Rol | Acciones principales | Restricción efectiva |
| --- | --- | --- |
| Aprendiz | Crear o unirse a un proyecto, aportar evidencias, consultar evaluación y participar en tareas. | Ficha y grupo activos. El liderazgo habilita acciones dentro del grupo. |
| Instructor | Revisar entregas, evaluar y gestionar listas de chequeo y reportes. | Ficha asignada, según verificación en la API. |
| Coordinador | Supervisar fichas y proyectos, consultar información y gestionar asignaciones según el módulo. | Programa autorizado. ADSO usa 2338 por defecto. |
| Administrador | Gestionar usuarios, fichas y programas, diagnosticar y respaldar. | Rutas administrativas y confirmación de contraseña en acciones sensibles. |

El cliente restringe la navegación y el backend decide la autorización del recurso. Los tokens de acceso duran 15 minutos por defecto. El refresco rotativo va en cookie HttpOnly, expira en siete días y se almacena en la base como hash. La recuperación usa un token de 15 minutos de un solo uso y una respuesta uniforme.

## 5. Modelo relacional

La cadena académica principal es programa → ficha → grupo → proyecto → fase → carpeta → evidencia. La pertenencia y las fichas asignadas tienen tablas relacionales propias. `evidencia_versiones` registra las entregas y `evaluaciones` conserva el historial. Las listas de chequeo se relacionan con fichas, sus ítems y evaluaciones de grupo. Las claves foráneas, índices, restricciones y transacciones sostienen las relaciones. Los tipos y políticas de borrado deben consultarse en el SQL vigente.

En la migración de prueba de Neon, el responsable verificó los conteos y comparó firmas de proyecto/grupo, integrante/grupo e instructor/ficha con una copia restaurada. Se conservó una ubicación heredada inválida, registrada por la migración 002 con validación diferida. Esa excepción queda fuera de una afirmación de integridad absoluta de todo dato histórico.

## 6. Plataforma, instalación y configuración

| Capa | Tecnología y responsabilidad | Ubicación |
| --- | --- | --- |
| Web | React 19, Vite 8, React Router 7. Rutas por rol, paneles, accesibilidad y consumo REST. | `frontend/src/App.jsx`, `frontend/src/api.js` |
| API | Node.js 22.23.3, Express 4, `pg` y SQL parametrizado. | `backend/server.js`, `backend/src/app.js` |
| Datos | PostgreSQL en Neon. Esquema inicial, restricciones y migraciones 002–011. | `Database/schema.sql`, `Database/migrations/` |
| Objetos | Supabase S3 en producción. Volumen privado en Compose. | `backend/src/services/almacenamientoEvidencias.js` |
| Correo | Brevo por HTTPS en producción. | `backend/src/utils/mailer.js` |
| Entrega | GitHub Actions, Vercel y Render Docker. | `.github/workflows/ci.yml`, `frontend/vercel.json`, `backend/Dockerfile` |

Para preparar desarrollo, sigue el Manual de instalación (documento 04). Para producir la misma imagen usada por Render, la construcción requiere el contexto de la raíz, que contiene tanto backend como Database. La guía 05 registra las variables, los proveedores y la comprobación posterior al despliegue. La guía 06 cubre recuperación de base y objetos.

## 7. Código fuente y contratos

Las rutas asocian método, controles de acceso y controlador. Los controladores recogen entradas, autorizan el recurso y coordinan operaciones. Los servicios reúnen lógica compartida, como cascada de estados y almacenamiento. El adaptador PostgreSQL administra conexiones. `frontend/src/api.js` identifica los contratos que consume la SPA.

| Área | Prefijo real | Flujo |
| --- | --- | --- |
| Cuenta | `/api/auth` | Registro, verificación, inicio y cierre de sesión, refresco y recuperación. |
| Catálogos | `/api/users`, `/api/fichas`, `/api/programas` | Administración y consulta pública de fichas según ruta. |
| Aprendiz | `/api/aprendiz/proyectos`, `/api/grupos` | Proyecto, actividades, evidencias y pertenencia. |
| Evaluación | `/api/instructor`, `/api/coordinador` | Fichas autorizadas, evaluación, seguimiento y reportes. |
| Operación | `/api/sistema`, `/api/health` | Funciones administrativas protegidas y salud pública. |

## 8. Mantenimiento, niveles de servicio y atención

Durante un incidente registra versión, entorno, hora, operación, respuesta HTTP e impacto. Para un fallo de entrega, compara la configuración del bucket con el error registrado en Render. Para un fallo de sesión, revisa primero la salud de la API y las migraciones. Tras corregir la causa, ensaya el recorrido con un usuario autorizado y registra la evidencia del resultado. Los tiempos de los simulacros se consignan en el informe de calidad. Un compromiso de disponibilidad o tiempo máximo de atención requiere acuerdo con el responsable del servicio.

### Sustentación y fuentes

Explicar el viaje de una evidencia desde la SPA hasta el bucket y la base, luego demostrar la descarga con una cuenta autorizada y el rechazo con otra ajena. Usar la [arquitectura y diagramas v12](../../Diagramas/produccion-v12.md), la [referencia de API](https://github.com/player7842/ZENDA/blob/main/docs/Referencia-Tecnica/api-endpoints.md) y la [etiqueta de código](https://github.com/player7842/ZENDA/tree/v12.0.0).

## 9. Control de versiones

| Versión del sistema | Fecha de revisión | Cambio documental |
| --- | --- | --- |
| v12.0.0 | 4 de diciembre de 2026 | Se añadió el control de versiones del manual técnico para la sustentación. |
