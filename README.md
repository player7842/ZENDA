<div align="center">

<img src="frontend/public/logos/logo.png" alt="Logo ZENDA" width="120" />

# ZENDA

### Sistema de gestión y seguimiento de proyectos formativos · ADSO · SENA

Plataforma web para que los aprendices **desarrollen su proyecto por fases**, suban sus evidencias y reciban la **evaluación del instructor**, con seguimiento del coordinador y administración centralizada.

<br />

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22_LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white)

![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Auth](https://img.shields.io/badge/Auth-JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)
![Roles](https://img.shields.io/badge/Roles-4-1e7e22?style=flat-square)
![Tablas](https://img.shields.io/badge/Tablas-14-blue?style=flat-square)
![Pruebas](https://img.shields.io/badge/Pruebas-16%2F16-1e7e22?style=flat-square)
![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)

[Descripción](#-descripción) ·
[Inicio rápido](#-inicio-rápido) ·
[Documentación](#-documentación) ·
[Estado](#-estado-del-proyecto) ·
[Contribuir](#-flujo-de-trabajo-con-git)

</div>

---

## 📑 Tabla de contenidos

1. [Descripción](#-descripción)
2. [Funcionalidades](#-funcionalidades)
3. [Perfiles de usuario](#-perfiles-de-usuario)
4. [Stack tecnológico](#-stack-tecnológico)
5. [Arquitectura](#-arquitectura)
6. [Reglas de negocio esenciales](#-reglas-de-negocio-esenciales)
7. [Inicio rápido](#-inicio-rápido)
8. [Estructura del repositorio](#-estructura-del-repositorio)
9. [Documentación](#-documentación)
10. [Seguridad](#-seguridad)
11. [Estado del proyecto](#-estado-del-proyecto)
12. [Flujo de trabajo con Git](#-flujo-de-trabajo-con-git)
13. [Equipo](#-equipo)

---

## 📖 Descripción

### El problema

El seguimiento de los proyectos que los aprendices de **Análisis y Desarrollo de Software (ADSO)** desarrollan durante su formación se hace de forma manual: entregables dispersos, listas de chequeo en papel y poca visibilidad del avance real de cada grupo.

### La solución

**ZENDA** centraliza ese proceso en un flujo digital:

1. Un aprendiz **crea el proyecto** de su grupo (y queda como **líder**) o se **une** a uno con un código de invitación.
2. El proyecto avanza por **5 fases fijas**. En cada fase el equipo organiza **carpetas** y sube **evidencias**.
3. El **instructor** evalúa cada evidencia y el estado de la carpeta y de la fase se calcula automáticamente.
4. El **coordinador** supervisa el progreso del programa y el **administrador** gestiona usuarios, fichas y programas.

> [!NOTE]
> ZENDA organiza las actividades del proyecto formativo en un tablero de tareas. El **líder del grupo** asigna actividades y confirma las entregadas.

---

## ✨ Funcionalidades

| Módulo                              | Qué ofrece                                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 🔐 **Autenticación**                | Registro de aprendices con correo institucional, inicio de sesión con JWT y recuperación de contraseña por correo.  |
| 👥 **Grupos y proyectos**           | Creación de proyecto con código de invitación `PRY-XXXXXXXXXX`; un aprendiz solo puede estar en un proyecto activo. |
| 🗂️ **Fases, carpetas y evidencias** | 5 fases fijas por proyecto; el aprendiz crea carpetas y sube evidencias dentro de cada fase.                        |
| ✅ **Evaluación en cascada**        | Evidencia → carpeta → fase: el estado se recalcula solo a partir de las evaluaciones del instructor.                |
| 🧩 **Tablero de tareas**            | Tareas asignadas por el líder, con flujo de estados y confirmación del líder.                                       |
| 📊 **Dashboards**                   | Gráficas y métricas para cada rol.                                                                                  |
| 🧾 **Reportes**                     | Exportación a PDF (aprendiz e instructor) y reporte en CSV/Excel (coordinador).                                     |
| 🛡️ **Administración**               | Gestión de usuarios, fichas, programas e instructores, con acciones delicadas confirmadas por contraseña.           |
| 🌗 **Interfaz**                     | Tema claro y oscuro, aviso de cookies.                                                                              |

Las funcionalidades aprobadas para la siguiente versión (archivos reales, lista de chequeo, mejoras de seguridad e interfaz) están en [Estado del proyecto](#-estado-del-proyecto).

---

## 👥 Perfiles de usuario

Los roles son un `ENUM` en la base de datos: `APRENDIZ`, `INSTRUCTOR`, `COORDINADOR`, `ADMINISTRADOR`.

| Perfil               | Ruta           | Qué resuelve                                                                                                                                                  |
| -------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🎓 **Aprendiz**      | `/aprendiz`    | Crea o se une a un proyecto, sube evidencias, consulta observaciones y mueve sus tareas. El **líder** además crea y asigna tareas y confirma su cumplimiento. |
| 👨‍🏫 **Instructor**    | `/instructor`  | Revisa las evidencias de sus fichas, las aprueba o reprueba y deja observaciones al proyecto.                                                                 |
| 🧭 **Coordinador**   | `/coordinador` | Supervisa fichas, grupos y proyectos del programa **ADSO** (código `2338`) y reasigna instructores.                                                           |
| 🛡️ **Administrador** | `/admin`       | Gestiona usuarios, fichas y programas de toda la plataforma.                                                                                                  |

> [!TIP]
> El detalle de permisos por rol está en [`docs/Requisitos/matriz-permisos.md`](docs/Requisitos/matriz-permisos.md).

---

## 🧰 Stack tecnológico

| Capa                   | Tecnología                                                              | Función                                            |
| ---------------------- | ----------------------------------------------------------------------- | -------------------------------------------------- |
| **Frontend**           | React 19 · Vite 8 · React Router 7 · Tailwind CSS 4 · Recharts · Lucide | Aplicación de una sola página (SPA)                |
| **Backend**            | Node.js · Express 4 · `pg` · `jsonwebtoken` · `bcryptjs` · Nodemailer   | API REST con SQL directo (sin ORM)                 |
| **Base de datos**      | PostgreSQL 16                                                           | Persistencia relacional (14 tablas, 1 tipo `ENUM`) |
| **Gestor de paquetes** | **pnpm**                                                                | Instalación reproducible con `pnpm-lock.yaml`      |

> [!IMPORTANT]
> El proyecto usa **pnpm** como único gestor de paquetes. No uses `npm install` ni `yarn`: generarían lockfiles distintos.

---

## 🏗️ Arquitectura

```mermaid
flowchart LR
    subgraph Cliente["🖥️ Navegador"]
        UI["React 19 + Vite<br/>React Router · Tailwind · Recharts"]
    end

    subgraph Servidor["⚙️ Backend · Express :4000"]
        direction TB
        R["Routes<br/>/api/..."] --> M["Middleware<br/>auth (JWT) · is* (rol)"]
        M --> C["Controllers<br/>lógica de negocio"]
    end

    DB[("🐘 PostgreSQL")]
    SMTP["📧 Gmail SMTP<br/>(solo recuperación de contraseña)"]

    UI -- "fetch + Bearer token" --> R
    C -- "pg Pool · SQL" --> DB
    C --> SMTP
```

**Cómo fluye una petición**

1. El frontend llama a la API desde un único módulo (`frontend/src/api.js`).
2. El token JWT viaja en la cabecera `Authorization: Bearer <token>`.
3. El middleware `auth` valida el token y los middlewares `is*` validan el rol.
4. El controlador ejecuta la lógica y consulta PostgreSQL mediante un `Pool`.

Más detalle en [`docs/Referencia-Tecnica/arquitectura.md`](docs/Referencia-Tecnica/arquitectura.md).

---

## 📐 Reglas de negocio esenciales

| #   | Regla                                                                                                                                                                 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | El autoregistro es **solo para aprendices** y exige correo `@soy.sena.edu.co`.                                                                                        |
| 2   | Cada ficha tiene un grupo especial **`General`**: es la inscripción del aprendiz a la ficha y **no cuenta como proyecto**.                                            |
| 3   | Un aprendiz solo puede pertenecer a **un proyecto activo** a la vez.                                                                                                  |
| 4   | El aprendiz que **crea el proyecto es el líder** del grupo. El liderazgo queda fijo; si el líder abandona o su cuenta se desactiva, el **administrador** lo reasigna. |
| 5   | Todos los integrantes pueden **crear carpetas y subir evidencias**. Solo el **líder** crea y asigna tareas y confirma su cumplimiento.                                |
| 6   | Cada proyecto tiene **5 fases fijas**: Análisis, Diseño, Desarrollo, Pruebas y Cierre/Entrega.                                                                        |
| 7   | La evaluación es **en cascada**: una evidencia reprobada desaprueba su carpeta, y una carpeta desaprobada desaprueba su fase.                                         |
| 8   | Las cuentas con estado distinto de `Activo` no pueden iniciar sesión.                                                                                                 |

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Pendiente
    Pendiente --> EnProceso: responsable
    EnProceso --> Finalizada: responsable
    Finalizada --> Confirmada: líder
    Finalizada --> Incompleta: líder
    Incompleta --> EnProceso: responsable (reintento)
    Confirmada --> [*]

    state "En proceso" as EnProceso
```

El catálogo completo está en [`docs/Requisitos/reglas-de-negocio.md`](docs/Requisitos/reglas-de-negocio.md).

---

## 🚀 Inicio rápido

### Requisitos previos

| Herramienta                                                       | Versión      | Notas                                 |
| ----------------------------------------------------------------- | ------------ | ------------------------------------- |
| [Node.js](https://nodejs.org/)                                    | **22 (LTS)** | Usa siempre una versión LTS           |
| [pnpm](https://pnpm.io/installation)                              | reciente     | Gestor de paquetes del proyecto       |
| [PostgreSQL](https://www.postgresql.org/download/)                | **16**       | Con el cliente `psql` (o usa Docker)  |
| [Git](https://git-scm.com/)                                       | cualquiera   | Para clonar el repositorio            |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | opcional     | Alternativa que levanta todo el stack |

### Opción A — Todo con Docker (recomendada)

```bash
git clone https://github.com/player7842/ZENDA.git
cd ZENDA
git checkout develop

cp .env.example .env          # cambia DB_PASSWORD y JWT_SECRET
docker compose up --build -d
```

| Servicio         | URL                                         |
| ---------------- | ------------------------------------------- |
| Frontend (Nginx) | <http://localhost:8080>                     |
| API              | <http://localhost:4000/api/health>          |
| PostgreSQL       | interno, puerto `5432` de la red de Compose |

Compose inicializa el esquema y los datos demo locales desde `Database/schema.sql` y `Database/seeds/demo.sql`. Después del _healthcheck_ de PostgreSQL, aplica las migraciones 002 a 011 y arranca el backend y el frontend.

> [!NOTE]
> La guía detallada, con la solución de problemas habitual, está en [`docs/Setup/con-docker.md`](docs/Setup/con-docker.md).

Los archivos subidos en Compose quedan en el volumen `evidencias`. Conserva y respalda ese volumen junto con PostgreSQL. Para habilitar archivos en Render, consulta [el almacenamiento privado](docs/Setup/despliegue-render-vercel-neon.md#almacenamiento-privado-de-evidencias).

### Opción B — Sin Docker

**1. Crear la base de datos**

```bash
psql -U postgres -h localhost -c "CREATE DATABASE zenda;"
psql -U postgres -h localhost -d zenda -f Database/zenda_bd.sql
for sql in Database/migrations/00{2,3,4,5,6,7,8}_*.sql; do
  psql -X -U postgres -h localhost -d zenda -v ON_ERROR_STOP=1 -f "$sql" || break
done
```

> [!WARNING]
> Reserva `zenda_bd.sql` para bases locales vacías con datos demo. En bases existentes aplica las migraciones en orden después de tomar un respaldo. En producción, inicializa una base vacía con `Database/schema.sql` y sigue [el procedimiento de despliegue](docs/Setup/despliegue-render-vercel-neon.md).

**2. Backend**

```bash
cd backend
pnpm install
cp .env.example .env     # ajusta DB_* y JWT_SECRET
pnpm dev                 # recarga automática
curl http://localhost:4000/api/health
```

**3. Frontend** (en otra terminal)

```bash
cd frontend
pnpm install
cp .env.example .env
pnpm dev                 # http://localhost:5173
```

> [!NOTE]
> Las variables están explicadas en [`docs/Setup/variables-de-entorno.md`](docs/Setup/variables-de-entorno.md) y la guía sin Docker en [`docs/Setup/sin-docker.md`](docs/Setup/sin-docker.md).

### Pruebas

```bash
pnpm --dir backend test          # 9 unitarias + 8 de integración (17)
pnpm --dir backend lint
pnpm --dir frontend build
```

Las pruebas de integración necesitan PostgreSQL con el esquema cargado. Sin base se omiten; en CI se ejecutan con `REQUIRE_DB=1` para que un fallo de conexión no pase desapercibido.

---

## 📂 Estructura del repositorio

```text
ZENDA/
├── README.md
├── CHANGELOG.md
├── docker-compose.yml               # db · migrate · backend · frontend
├── render.yaml                      # Blueprint del backend en Render
├── .env.example                     # Variables para Docker Compose
│
├── Database/
│   ├── zenda_bd.sql                 # Inicializador local de esquema y datos demo
│   ├── migrations/
│   │   └── 002_semana2.sql          # Migración incremental e idempotente
│   └── fixtures/
│       ├── v11_migracion.sql        # Base v11 para probar la migración
│       └── v11_migracion_assert.sql # Assertions del upgrade v11 → actual
│
├── backend/                         # API REST · Express + PostgreSQL
│   ├── server.js                    # Punto de entrada
│   ├── Dockerfile
│   ├── scripts/migrar.js            # Aplica la migración antes de arrancar
│   ├── tests/                       # reglas.test.js · integracion.test.js
│   └── src/
│       ├── config/                  # env.js · db.js (pool de PostgreSQL)
│       ├── domain/                  # reglas.js (funciones puras)
│       ├── services/                # cascada.js · asignaciones.js · grupos.js
│       ├── middleware/              # auth.js · isAdmin · isCoordinador · isInstructor · isAprendiz
│       ├── routes/                  # admin/ · aprendiz/ · coordinador/ · instructor/
│       ├── controllers/             # Lógica de negocio por rol
│       └── utils/                   # confirmarAdmin.js · mailer.js
│
├── frontend/                        # SPA · React + Vite
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── api.js                   # Todas las llamadas HTTP al backend
│       ├── context/                 # ThemeContext (tema claro/oscuro)
│       ├── components/              # Auth/ · admin/ · ui/
│       ├── pages/                   # Una carpeta por rol
│       └── styles/                  # CSS por pantalla
│
├── .github/workflows/ci.yml         # Lint + pruebas + build + migración v11
│
└── docs/                            # Documentación del proyecto (ver abajo)
```

---

## 📚 Documentación

Toda la documentación vive en [`docs/`](docs/) y está escrita en Markdown para leerse directamente en GitHub.

| Carpeta                                                | Contenido                                                                                                   | Estado                               |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| [`docs/Requisitos/`](docs/Requisitos/)                 | 42 historias de usuario, 42 RF, 15 RNF, reglas de negocio, matriz de permisos, restricciones y trazabilidad | 🟡 En elaboración (Semana 2 cerrada) |
| [`docs/Diagramas/`](docs/Diagramas/)                   | Contexto, componentes, clases, dominio, MER/MR, actividades, estados y procesos (en Mermaid)                | 🟡 En elaboración                    |
| [`docs/Referencia-Tecnica/`](docs/Referencia-Tecnica/) | Arquitectura, esquema real de las 14 tablas, 55 endpoints y sistema de diseño                               | 🟢 Alineado con el código            |
| [`docs/Setup/`](docs/Setup/)                           | Instalación con y sin Docker, variables de entorno y despliegue en Render + Vercel + Neon                   | 🟢 Verificado                        |
| [`docs/Conceptos/`](docs/Conceptos/)                   | Seguridad (OWASP), autenticación JWT, patrones, contenedores y accesibilidad                                | 🟢 Disponible                        |
| [`docs/Colaboracion/`](docs/Colaboracion/)             | Flujo de Git, convenciones y revisión de código                                                             | 🟢 Disponible                        |
| [Pruebas y calidad](docs/Testing/README.md)            | Plan, casos, cobertura y evidencia de aceptación por versión                                                | Disponible                           |
| [`docs/gestion/`](docs/gestion/)                       | Backlog priorizado, plan de implantación, cronograma y riesgos                                              | 🟡 En elaboración                    |

El [cierre de las Semanas 1–2](https://github.com/player7842/ZENDA/blob/855dfb61e8b5a96023513cda6ef85f8f731ad177/SEMANA-1-2-IMPLEMENTACION-DEFINITIVO.md) y su [auditoría](https://github.com/player7842/ZENDA/blob/855dfb61e8b5a96023513cda6ef85f8f731ad177/ZENDA_auditoria_semanas_1_y_2.md) se conservan en el historial de Git.

---

## 🛡️ Seguridad

| Medida                           | Estado | Detalle                                                                                                                         |
| -------------------------------- | :----: | ------------------------------------------------------------------------------------------------------------------------------- |
| Contraseñas con hash **bcrypt**  |   ✅   | Nunca se guardan en texto plano.                                                                                                |
| Sesión con **JWT**               |   ✅   | Hoy expira a las 24 h; el objetivo es 15 min con refresh y cierre por inactividad.                                              |
| Autorización por rol             |   ✅   | Middlewares `isAdmin`, `isCoordinador`, `isInstructor`, `isAprendiz`.                                                           |
| Confirmación con contraseña      |   ✅   | Acciones delicadas del administrador y del coordinador.                                                                         |
| Transacciones SQL                |   ✅   | `BEGIN / COMMIT / ROLLBACK` en operaciones compuestas.                                                                          |
| Recuperación de contraseña       |   ✅   | Token de un solo uso, hash SHA-256 y 15 minutos de validez.                                                                     |
| Cabeceras y límite de peticiones |   ✅   | `helmet`, `trust proxy`, 300 req/15 min general y 20 en autenticación.                                                          |
| Secretos fuera del repositorio   |   ✅   | `.env` no se versiona y hay `.env.example` en raíz, `backend/` y `frontend/`. `JWT_SECRET` es obligatorio.                      |
| Sesión en el navegador           |   ✅   | El token de acceso y el perfil se conservan en memoria. La cookie de refresco HttpOnly permite restaurar la sesión al recargar. |
| Credenciales semilla             |   ⚠️   | `Database/zenda_bd.sql` incluye usuarios de demostración. **No las uses en producción**: cámbialas antes de desplegar.          |

> [!WARNING]
> **Nunca subas `backend/.env` a GitHub.** Si una credencial se expuso alguna vez, revócala y genera una nueva.

---

## 🚧 Estado del proyecto

### ✅ Base funcional (v11)

- Autenticación completa: registro, inicio de sesión y recuperación de contraseña.
- Paneles y dashboards para los 4 roles.
- Proyectos con 5 fases, carpetas, evidencias (enlace), evaluación en cascada y observaciones.
- Tablero de tareas con flujo de estados.
- Gestión de usuarios, fichas e instructores.
- Exportación a PDF mediante impresión del navegador y reporte CSV del coordinador.

### 🟢 Cerrado en las Semanas 1 y 2

| Área                   | Qué quedó implementado                                                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Infraestructura**    | Docker Compose con `db`, `migrate`, `backend` y `frontend`; Node 22 fijo; Nginx; `render.yaml`; `frontend/vercel.json`; `.env.example` en raíz, backend y frontend. |
| **Migración**          | `002_semana2.sql` idempotente, probada dos veces seguidas y sobre una base v11 con datos. El upgrade conserva evidencias, grupos y proyectos legados.               |
| **Reglas de negocio**  | Funciones puras en `backend/src/domain/reglas.js` y servicios `cascada.js`, `asignaciones.js` y `grupos.js`.                                                        |
| **Grupos y cupo**      | `grupos.es_general`, `grupos.cupo_maximo` (1–50, por defecto 6; General 50) y líder editable sin bajar del total actual.                                            |
| **Fases y evaluación** | Estado de carpeta y fase derivado de la evaluación vigente; aprobación de carpeta en bloque; evaluación siempre `INSERT`.                                           |
| **Instructores**       | Historial en `instructor_ficha` con una única asignación vigente por índice parcial.                                                                                |
| **Seguridad**          | `helmet`, rate-limit, CORS por lista blanca, `JWT_SECRET` obligatorio, reset de un solo uso y validación de URLs.                                                   |
| **Calidad**            | 9 pruebas unitarias + 8 de integración = **17/17**, lint, build y CI de GitHub Actions con PostgreSQL 16.                                                           |
| **Interfaz**           | Medidor de contraseña, aceptaciones legales, anti-pegado, cupo editable, progreso por fase, aprobación en bloque y observaciones por evidencia.                     |

### Candidato v12 · estado verificado

| Área                      | Evidencia del candidato                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Archivos y versiones      | E3 comprobó subida, permisos, dos versiones, persistencia tras reiniciar, historial y retiro con volumen Docker. S3 queda como deuda productiva. |
| Listas de chequeo         | E3 validó la edición manual, permisos, evaluación por grupo e historial. La revisión manual incluye la copia entre fichas.                       |
| Sesiones                  | E5 comprobó la renovación mediante cookie de refresco y que cerrar sesión impide volver al panel protegido.                                      |
| Administración y reportes | Se probaron CSV, programas y exportación Excel. El PDF usa impresión del navegador.                                                              |
| Recuperación              | E4 recuperó PostgreSQL y dos versiones de archivo en 8 segundos, con 139 de 139 pruebas del backend aprobadas.                                   |

### Pendientes de entrega

- Completar la revisión visual de HU-040 y la recuperación pública de HU-003. La cobertura por alcance y Postman de E5 están documentados en el informe PSI.
- Verificar el SHA real de Render y Vercel y registrar los entornos y la aprobación en el acta de liberación.
- Ensayar la restauración y las migraciones sobre una copia aislada de Neon antes de actualizar la base productiva.

### ❌ Fuera del alcance

Chatbot, calendario de eventos, anuncios y recordatorios masivos. Se reemplazan los recordatorios por **mensajes guiados** dentro de la interfaz.

---

## 🔀 Flujo de trabajo con Git

| Rama                          | Propósito                                                            |
| ----------------------------- | -------------------------------------------------------------------- |
| `main`                        | Versión estable, lista para entregar o desplegar.                    |
| `develop`                     | Integración de cambios y versionamiento.                             |
| `feat/*` · `fix/*` · `docs/*` | Ramas de trabajo que se fusionan en `develop` mediante Pull Request. |

```bash
git checkout develop
git checkout -b feat/nombre-de-la-funcionalidad
git status                       # verifica que no aparezcan node_modules/, .env ni dist/
git add .
git commit -m "feat: descripción corta del cambio"
git push -u origin feat/nombre-de-la-funcionalidad
```

| Prefijo     | Uso                                     |
| ----------- | --------------------------------------- |
| `feat:`     | Nueva funcionalidad                     |
| `fix:`      | Corrección de un error                  |
| `docs:`     | Cambios en la documentación             |
| `style:`    | Formato o estilos, sin cambio de lógica |
| `refactor:` | Reestructuración de código              |
| `chore:`    | Dependencias y tareas de mantenimiento  |

---

## 👤 Equipo

| Integrante                     | Rol en el proyecto | GitHub                                       |
| ------------------------------ | ------------------ | -------------------------------------------- |
| Hernán Eduardo Robledo Montaña | Lider de equipo    | -                                            |
| Leyner David Buitrago Thomas   | Documentacion      | [@player7842](https://github.com/player7842) |
| Nicolas Aparicio Camacho       | Desarrollo         | -                                            |
| Omar David Gonzalez Cardozo    | Desarrollo         | -                                            |

<!-- Agrega aquí a los demás integrantes del equipo en el mismo formato. -->

---

<div align="center">

**ZENDA** · Sistema de gestión de proyectos formativos ADSO

URL de referencia: <https://zenda-flax.vercel.app/>. La versión productiva se confirma por SHA en E6.

Hecho para la formación en **Análisis y Desarrollo de Software** · SENA

</div>

## Entrega v12 · evidencias

- [Índice de pruebas y calidad](docs/Testing/README.md)
- [Informe PSI y alcance](docs/Testing/informe-verificacion-psi.md)
- [Trazabilidad de las 42 HU](docs/Testing/aceptacion-hu-v12.md)
- [Instalación y restauración de ensayo](docs/Setup/restauracion-postgresql.md)
- [Manual de usuario](docs/Manual-Usuario/index.md)
- [Acta de liberación](docs/gestion/acta-liberacion-v12.md)
