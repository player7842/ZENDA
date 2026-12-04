# Plantilla informe de diseño ZENDA

**Referencia histórica aportada por el equipo.** Las fechas, tecnologías, metas y capturas corresponden al documento original. Consulta el índice de complementarios para la edición v12.

## Página 1

1. Portada

• Datos generales: ZENDA – Seguimiento y gestión de proyectos formativos del SENA.

Integrantes: Hernán Eduardo Robledo Montaña, Leyner David Buitrago Thomas, Omar David González Cardozo y Nicolás Aparicio Camacho.

Institución: Servicio Nacional de Aprendizaje (SENA) – Programa Análisis y Desarrollo de Software (ADSO), ficha 3407183.

Fecha: 30 de octubre de 2026.

Ciudad: Bogotá, Colombia.

2. Control de Versiones

Historial de cambios:

| Versión: 1.0 | Fecha: 17/10/2026 | Autor: Equipo<br>ZENDA | Descripción del<br>cambio: Versión<br>inicial del informe<br>de diseño. |
| --- | --- | --- | --- |
| Versión: 1.1 | Fecha: 30/10/2026 | Autor: Equipo<br>ZENDA | Descripción del<br>cambio:<br>Diligenciamiento<br>completo del<br>informe. |

3. Introducción y Objetivos

• Propósito: ZENDA es una aplicación web que acompaña el proyecto formativo de los aprendices del SENA (programa ADSO). Permite que los aprendices se organicen en grupos y suban evidencias por fases, que los instructores las evalúen y den seguimiento, y que coordinadores y administradores gestionen fichas, programas y usuarios. Se desarrolla como proyecto de grado de la etapa lectiva y debe poder ser usado por una persona ajena al equipo.

## Página 2

• Alcance:

Incluye (implementado o en desarrollo en el ciclo actual):

• Autorregistro de aprendices con correo @soy.sena.edu.co, verificación de correo, recuperación de contraseña y sesión segura (access token + refresh token rotativo).

• Gestión de usuarios, fichas e instructores por el administrador; seguimiento académico por el coordinador.

• Grupos con líder, cupo y código de invitación; un proyecto por grupo con cinco fases fijas, carpetas y evidencias (hoy enlaces http/https).

• Evaluación de evidencias por el instructor (APROBADO/REPROBADO) con historial, aprobación de carpeta en bloque y cálculo automático de estados (cascada).

• Tareas del proyecto, observaciones del instructor y paneles de resumen por rol.

• Ejecución reproducible con Docker Compose (base de datos, migraciones, backend y frontend) e integración continua en GitHub Actions.

Excluye o queda planificado:

• Aplicación móvil e IoT (el producto es exclusivamente web).

• Subida de archivos reales con versionado (planificada para la Semana 3; irán a un volumen, no a almacenamiento S3, que se declara como deuda).

• Listas de chequeo por ficha, reporte en Excel, copias de seguridad/diagnóstico desde la interfaz y reasignación de liderazgo (planificadas).

• Objetivos:

Objetivo general: diseñar e implementar una aplicación web que centralice el seguimiento de los proyectos formativos del SENA, desde la organización de los grupos hasta la evaluación de las evidencias por fase.

## Página 3

Objetivos específicos:

• Modelar roles, fichas, grupos, proyectos, fases, carpetas, evidencias y evaluaciones con integridad referencial en PostgreSQL.

• Exponer una API REST por capas (routes, controllers, services, domain) con autorización por rol y pertenencia.

• Ofrecer paneles diferenciados para aprendiz, instructor, coordinador y administrador.

• Garantizar una instalación reproducible con un solo comando (docker compose up) y un pipeline de calidad en CI.

• Proteger los datos personales y las sesiones mediante prácticas de seguridad verificables en el código.

4. Requisitos y Restricciones

• Resumen de requisitos: Las reglas de negocio vigentes están en docs/Requisitos/reglas- de-negocio.md (RN-001 a RN-030). Las más determinantes para el diseño son:

|  | Tipo |  |  | Requisito clave |  | Referencia |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Funcional |  |  | Autorregistro solo de aprendices con correo @soy.sena.edu.co; los<br>demás roles los crea el administrador |  |  | RN-001 |  |
| Funcional |  |  | Un grupo General por ficha y un proyecto activo por aprendiz; cupo<br>de grupo entre 1 y 50 (por defecto 6) |  |  | RN-006, RN-007, RN-009 |  |
| Funcional |  |  | Cinco fases fijas por proyecto; cualquier integrante crea carpetas y<br>sube evidencias |  |  | RN-011, RN-012 |  |
| Funcional |  |  | Solo el instructor asignado a la ficha evalúa; el historial de<br>evaluaciones no se sobrescribe |  |  | RN-016, RN-017, RN-024 |  |
| Funcional |  |  | Cascada de estados evidencia → carpeta → fase y aprobación de<br>carpeta en bloque |  |  | RN-018, RN-019 |  |
| No funcional |  |  | Seguridad: contraseñas con bcrypt, JWT de 15 min, refresh token en<br>cookie HttpOnly, límite de intentos |  |  | RN-002, RN-003; HU-<br>004 |  |
| No funcional |  |  | Integridad: restricciones CHECK, índices únicos parciales y<br>transacciones con bloqueo |  |  | Sección 6 |  |
| No funcional |  |  | Portabilidad: un clon limpio debe levantar con docker compose up sin<br>pasos manuales (gate Docker) |  |  | Rúbrica semana 9 |  |
| No funcional |  |  | Mantenibilidad: arquitectura en capas, lint, formato y pruebas<br>automatizadas en CI |  |  | Sección 9 |  |

## Página 4

• Restricciones técnicas y operativas:

|  | Tipo |  |  | Restricción |  |
| --- | --- | --- | --- | --- | --- |
| Tiempo |  |  | Seis semanas de ejecución: congelación del código el 20 de noviembre y<br>entrega/sustentación entre el 23 y el 27 de noviembre de 2026. |  |  |
| Equipo |  |  | Cuatro integrantes; cada uno debe poder explicar el sistema completo y el código entra<br>por pull request con revisor distinto del autor. |  |  |
| Software |  |  | Node.js 22, pnpm 11.24.0, React 19.2, Vite 8.2, Express 4.22.2, PostgreSQL 16 y Docker<br>Compose; versiones fijadas en el repositorio. |  |  |
| Hardware/infraestructu<br>ra |  |  | Desarrollo en equipos locales con Docker. El despliegue externo sigue como decisión<br>abierta: Render Free tiene disco efímero y bloquea SMTP, por lo que se evalúa un VPS<br>con Docker Compose. |  |  |
| Presupuesto |  |  | Sin presupuesto asignado; se prioriza software libre y capas gratuitas. |  |  |
| Normativas |  |  | Tratamiento de datos personales conforme a la normativa colombiana (Ley 1581 de<br>2012): aceptación legal obligatoria con fecha, política de privacidad y banner de cookies.<br>Las credenciales del seed son solo de demostración y no deben cargarse en un entorno<br>público. |  |  |

5. Arquitectura del Sistema

• Patrones de diseño: ZENDA sigue una arquitectura cliente-servidor en capas: una SPA en React consume una API REST en Express que accede a PostgreSQL. En el backend, las rutas solo conectan; los controladores leen la petición y arman la respuesta; los servicios concentran transacciones, bloqueos y la cascada; y el dominio contiene reglas puras fáciles de probar. Se eligió porque separa responsabilidades, permite probar las reglas sin servidor y se ajusta al tamaño del equipo y al plazo (un monolito modular es más simple de desplegar que microservicios). Patrones complementarios: cadena de middleware (helmet, rate-limit, CORS, autenticación y rol), control de acceso basado en roles (RBAC) y reglas de integridad delegadas a la base de datos.

## Página 5

• Diagramas de alto nivel:

![Figura del documento original, página 5](Figuras/informe-diseno-p5-41.png)

Figura 1. Arquitectura general y despliegue con Docker Compose

|  | Servicio (compose) |  |  | Tecnología |  |  | Puerto |  |  | Función |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| db |  |  | PostgreSQL 16 (postgres:16-alpine) |  |  | – |  |  | Persistencia de datos |  |  |
| migrate |  |  | Node.js (scripts/migrar.js) |  |  | – |  |  | Aplica las migraciones 002<br>y 003 de forma<br>idempotente |  |  |
| backend |  |  | Node.js 22 + Express |  |  | 4000 |  |  | API REST bajo /api y salud<br>en /api/health |  |  |
| frontend |  |  | React compilado con Vite, servido por Nginx |  |  | 8080 |  |  | Interfaz web (SPA) |  |  |

frontend React compilado con Vite, servido por Nginx 8080 Interfaz web (SPA)

## Página 6

6. Diseño de Datos

• Modelo conceptual y lógico: La información se organiza en la jerarquía Programa → Ficha → Grupo → Proyecto → 5 Fases → Carpetas → Evidencias → Evaluaciones; de cada proyecto cuelgan además tareas y observaciones. Los usuarios se relacionan con las fichas (instructores, con historial de asignación) y con los grupos (integrantes).

![Figura del documento original, página 6](Figuras/informe-diseno-p6-45.png)

Figura 2. Modelo entidad-relación lógico

• Esquema físico: El gestor es PostgreSQL 16. El archivo Database/zenda_bd.sql crea una base nueva con el esquema completo y datos de demostración; las migraciones numeradas de Database/migrations actualizan bases existentes y son idempotentes. Tablas: programas, usuarios, recuperacion_contrasena, verificacion_correo, sesiones_refresh, fichas, instructor_ficha, grupos, integrantes_grupo, proyectos, fases, carpetas, evidencias, evaluaciones, observaciones y tareas, además del tipo enumerado tipo_rol. Funciones SQL: zenda_recalcular_carpeta(carpeta_id) y zenda_recalcular_fase(fase_id).

|  | Restricción / índice |  |  | Qué garantiza |  |
| --- | --- | --- | --- | --- | --- |
| grupos.cupo maximo CHECK BETWEEN 1 AND 50<br>_ |  |  | Rango válido del cupo |  |  |
| uq grupo general por ficha (índice único parcial)<br>_ _ _ _ |  |  | Un solo grupo General por ficha |  |  |
| chk grupos general nombre<br>_ _ _ |  |  | Si el grupo es General, su nombre es exactamente<br>“General” |  |  |
| uq instructor ficha vigente (parcial, fecha fin IS NULL)<br>_ _ _ _ |  |  | Una asignación vigente por instructor y ficha |  |  |
| chk instructor ficha estado<br>_ _ _ |  |  | Activo equivale a sin fecha fin; Inactivo, a con fecha fin<br>_ _ |  |  |
| chk evaluaciones resultado<br>_ _ |  |  | Solo APROBADO o REPROBADO |  |  |

## Página 7

|  | Restricción / índice |  |  | Qué garantiza |  |
| --- | --- | --- | --- | --- | --- |
| chk evidencias ubicacion y chk evidencias tipo<br>_ _ _ _ |  |  | Ubicación http(s) de máximo 500 caracteres; tipo<br>Documento, Imagen, Video o Enlace |  |  |
| chk fases estado, chk carpetas estado<br>_ _ _ _ |  |  | Estados válidos: Pendiente, En revisión, Aprobada,<br>Desaprobada |  |  |
| proyectos.grupo id UNIQUE; usuarios.correo UNIQUE<br>_ |  |  | Un proyecto por grupo; correo único |  |  |
| usuarios.token version<br>_ |  |  | Invalida las sesiones anteriores al cambiar la contraseña |  |  |

7. Diseño Detallado de Componentes

• Diagramas UML: Se documentan los dos flujos críticos: la evaluación de una evidencia con su cascada de estados y la gestión de la sesión.

![Figura del documento original, página 7](Figuras/informe-diseno-p7-49.png)

Figura 3. Diagrama de secuencia: evaluación de evidencia

## Página 8

![Figura del documento original, página 8](Figuras/informe-diseno-p8-52.png)

Figura 4. Diagrama de secuencia: sesión con refresh token rotativo

• Especificación de módulos:

|  | Módulo |  |  | Responsabilidad |  |
| --- | --- | --- | --- | --- | --- |
| backend/src/app.js |  |  | Configura helmet, límite de peticiones (300/15 min general y 20/15<br>min en autenticación), CORS con lista blanca y registra las rutas |  |  |
| middleware/auth.js, isAdmin, isAprendiz,<br>isInstructor, isCoordinador |  |  | Validan el JWT y el rol; la pertenencia a ficha, grupo o proyecto se<br>comprueba en el servidor |  |  |
| routes/ (admin, aprendiz, instructor,<br>coordinador) |  |  | Solo conectan rutas con controladores |  |  |
| controllers/ |  |  | adminController, aprendizController, instructorController y<br>coordinadorController: leen la petición y arman la respuesta |  |  |
| services/cascada.js, asignaciones.js,<br>grupos.js |  |  | Transacciones, bloqueos (FOR UPDATE), recálculo de estados,<br>historial de asignaciones y reglas de grupo |  |  |
| domain/reglas.js |  |  | Funciones puras: cupo, normalización del resultado, estados y<br>progreso |  |  |
| utils/mailer.js, confirmarAdmin.js |  |  | Envío de correos con nodemailer y confirmación por contraseña en<br>acciones destructivas |  |  |
| scripts/migrar.js |  |  | Aplica las migraciones en orden |  |  |
| frontend/src (api.js, context/,<br>components/Auth/, pages/) |  |  | Cliente API con refresco automático, rutas protegidas por rol y<br>paneles por rol |  |  |

## Página 9

Algoritmos clave:

• Evaluación vigente: la evaluación de una evidencia es la de mayor evaluacion_id; las anteriores se conservan como historial.

• Cascada: tras evaluar, zenda_recalcular_carpeta y zenda_recalcular_fase recalculan el estado de la carpeta y de la fase; una evidencia sin evaluar no aprueba la carpeta.

• Aprobación en bloque: aprueba todas las evidencias de una carpeta que no estén aprobadas, con confirmación previa del instructor.

• Refresh token rotativo: el token opaco se guarda como hash en sesiones_refresh; cada refresco revoca el anterior y emite uno nuevo.

8. Diseño de Interfaz de Usuario (UI/UX)

• Wireframes Bocetos de baja fidelidad de tres pantallas representativas: inicio de sesión, seguimiento de fases del aprendiz y evaluación del instructor.

![Figura del documento original, página 9](Figuras/informe-diseno-p9-55.png)

Figura 5. Wireframes de baja fidelidad

## Página 10

• Flujo de navegación: Tras iniciar sesión, /dashboard redirige al panel del rol; las rutas de cada panel están protegidas (ProtectedRoute).

![Figura del documento original, página 10](Figuras/informe-diseno-p10-58.png)

Figura 6. Mapa de pantallas y rutas

9. Consideraciones de Seguridad y Calidad

• Control de accesos y autenticación:

|  | Control |  |  | Detalle |  |
| --- | --- | --- | --- | --- | --- |
| Contraseñas |  |  | bcrypt (costo 10), de 8 a 72 caracteres; nunca se devuelven en las respuestas |  |  |
| Sesión |  |  | Access token JWT de 15 minutos y refresh token en cookie HttpOnly rotativa y<br>revocable; token version invalida sesiones antiguas<br>_ |  |  |
| Recuperación |  |  | Token con hash SHA-256, vigencia de 15 minutos y un solo uso; respuesta uniforme<br>exista o no el correo |  |  |
| Roles |  |  | APRENDIZ, INSTRUCTOR, COORDINADOR y ADMINISTRADOR, sin sub-roles; middleware<br>por rol más pertenencia verificada en servidor |  |  |
| Secretos |  |  | JWT SECRET obligatorio (mínimo 32 caracteres), sin valor por defecto; .env.example<br>_<br>sin secretos reales |  |  |
| Inyección y XSS |  |  | SQL parametrizado; enlaces de evidencia solo http/https de máximo 500 caracteres,<br>validados en backend, frontend y CHECK de la base |  |  |
| Red y contenedor |  |  | Helmet, rate-limit, CORS con credenciales; backend como usuario node; Nginx con<br>cabeceras de seguridad |  |  |
| Cifrado |  |  | Contraseñas con hash; conexión a la base con SSL verificado salvo<br>DB SSL REJECT UNAUTHORIZED=false (solo compose local); el cifrado en reposo<br>_ _ _<br>depende del proveedor |  |  |
| Debilidades conocidas |  |  | Access token en localStorage (15 min), sin auditoría de acciones ni CSP propia; copias<br>de seguridad planificadas |  |  |

## Página 11

• Manejo de excepciones: Los errores se devuelven en JSON con la forma { message } y el código HTTP correspondiente. Las operaciones críticas se ejecutan en transacciones con reversión ante fallo; los datos se validan en el frontend, en el backend y mediante restricciones de la base. Las respuestas de autenticación y recuperación no revelan si un correo existe. Existe un endpoint de salud (/api/health) y el compose valida el estado de la base de datos antes de iniciar el backend. La auditoría y el registro estructurado de errores están planificados.

• Estrategia de pruebas:

• Unitarias (Vitest): reglas puras de domain/reglas.js (cupo, resultado, estados y progreso).

• Integración (Vitest + Supertest sobre PostgreSQL real): sesión y recuperación, grupo General, cupo, historial de evaluaciones, cascada, instructor_ficha y aprobación por carpeta.

• Integración continua (GitHub Actions): lint, carga del esquema, migraciones 002 y 003 aplicadas dos veces, migración desde un fixture v11 con aserciones, verificación de formato con Prettier, pruebas y build del frontend.

• Plan documentado: 160 casos con identificador en docs/Testing y hallazgos H-01 a H-16.

• Planificado (Semana 4): pruebas de refresh y logout, cobertura de al menos 60 % en autenticación y evaluación, colección Postman, informe de verificación y pruebas de aceptación.

10. Conclusiones y Anexos

• Conclusiones: El diseño en capas, apoyado en reglas de integridad en la base de datos y en un entorno reproducible con Docker, es viable para el alcance y el plazo del proyecto y responde a los objetivos planteados: ya están operativos el flujo aprendiz → instructor → fase aprobada, la seguridad de sesión y el pipeline de calidad. Quedan pendientes el despliegue externo, la subida de archivos, las copias de seguridad y la cobertura de pruebas, que se abordan en las Semanas 3 a 5; las decisiones abiertas (lugar de despliegue, reglas de cascada con carpeta vacía y aprobación en bloque) se documentan para resolverse antes de la congelación del 20 de noviembre.

## Página 12

• Glosario y Referencias:

|  | Término |  |  | Definición |  |
| --- | --- | --- | --- | --- | --- |
| SENA / ADSO |  |  | Servicio Nacional de Aprendizaje / programa Análisis y Desarrollo de Software<br>(código 2338) |  |  |
| Ficha |  |  | Grupo formal de aprendices de un programa, con número, jornada y fechas |  |  |
| Grupo / Grupo General |  |  | Equipo que trabaja en un proyecto, con líder, cupo y código de invitación / grupo por<br>defecto de cada ficha |  |  |
| Evidencia |  |  | Entrega del aprendiz dentro de una carpeta (hoy, un enlace) |  |  |
| Cascada |  |  | Recálculo automático de estados evidencia → carpeta → fase |  |  |
| Gate Docker |  |  | Requisito bloqueante: un clon limpio debe levantar con docker compose up |  |  |
| JWT / refresh token |  |  | Token firmado de acceso de corta duración / token opaco rotativo que renueva la<br>sesión |  |  |
| HU, RN, H |  |  | Historia de usuario, regla de negocio y hallazgo, respectivamente |  |  |

Referencias:

• Repositorio ZENDA: docs/Requisitos/reglas-de-negocio.md, docs/Referencia-Tecnica/api- endpoints.md, docs/Testing/hallazgos.md y docs/gestion/backlog.csv.

• React: https://react.dev

• Express: https://expressjs.com

• PostgreSQL 16: https://www.postgresql.org/docs/16/

• Docker Compose: https://docs.docker.com/compose/

<https://react.dev/>

<https://expressjs.com/>

<https://www.postgresql.org/docs/16/>

<https://docs.docker.com/compose/>
