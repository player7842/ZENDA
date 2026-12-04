# Variables de entorno — ZENDA

<!--
  ¿Qué? Lista de todas las variables de configuración de ZENDA, qué hace cada una y dónde se define.
  ¿Para qué? Poder instalar y desplegar el sistema sin tocar el código ni exponer secretos.
  ¿Impacto? Una variable mal puesta deja el sistema sin base de datos, sin correo o con una sesión insegura.
-->

---

## Identificación

| Campo | Valor |
|---|---|
| **Aplica a** | Backend, frontend y Docker Compose |
| **Archivos de ejemplo** | `.env.example` (raíz), `backend/.env.example`, `frontend/.env.example` |
| **Regla** | Los archivos `.env` **nunca se suben a GitHub** ([RS-001](../Requisitos/restricciones.md#rs-001--secretos-fuera-del-código-y-del-repositorio), [RS-002](../Requisitos/restricciones.md#rs-002--archivos-envexample-obligatorios)) |
| **Fecha** | 04-dic-2026 |

Las variables de producción las administra cada proveedor.

---

## 1. Qué archivo usar según cómo ejecutes ZENDA

| Forma de ejecución | Archivo `.env` | Quién lo lee |
|---|---|---|
| **Local sin Docker** (backend) | `backend/.env` | `dotenv` desde `backend/src/config/db.js` y `server.js` |
| **Local sin Docker** (frontend) | `frontend/.env` | Vite, al arrancar o compilar |
| **Docker Compose** | `.env` en la **raíz** | Docker Compose, que lo pasa a los contenedores |

Para crearlos, copia el ejemplo y edita los valores:

```bash
cp .env.example .env                              # Docker Compose
cp backend/.env.example backend/.env              # backend local
cp frontend/.env.example frontend/.env            # frontend local
```

> En Windows (PowerShell) usa `Copy-Item .env.example .env`.

---

## 2. Backend

| Variable | Estado | Obligatoria | Ejemplo | Descripción |
|---|:---:|:---:|---|---|
| `PORT` | ✅ | No | `4000` | Puerto del servidor Express. Por defecto, 4000. |
| `DB_HOST` | ✅ | Sí | `localhost` | Servidor de PostgreSQL. En Docker Compose es `db`. |
| `DB_PORT` | ✅ | Sí | `5432` | Puerto de PostgreSQL. |
| `DB_USER` | ✅ | Sí | `postgres` | Usuario de la base de datos. |
| `DB_PASSWORD` | ✅ | Sí | *(secreto)* | Contraseña del usuario. |
| `DB_NAME` | ✅ | Sí | `zenda` | Nombre de la base de datos. |
| `JWT_SECRET` | ✅ | **Sí** | *(secreto largo)* | Clave con la que se firman los tokens. Si falta, el servidor **no arranca** (H-02). En producción un secreto de menos de 32 caracteres también impide arrancar. |
| `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED` | ✅ | Según entorno | TLS y validación de certificados | Consulta la configuración de conexión en backend/src/config/db.js. |
| `DATABASE_URL` | ✅ | En Render | Conexión de Neon | Conexión PostgreSQL con TLS. |
| `JWT_ACCESS_EXPIRES` | ✅ | No | `15m` | Duración del token de acceso. El refresco rotativo de siete días se maneja en el servidor. |
| `CODIGO_PROGRAMA_COORDINADOR` | ✅ | No | `2338` | Programa del coordinador. |
| `FRONTEND_URL` | ✅ | En producción | `https://zenda-flax.vercel.app` | Orígenes web permitidos. El primero se usa en los enlaces de correo. |
| `EMAIL_PROVIDER`, `BREVO_API_KEY`, `EMAIL_FROM` | ✅ | Para Brevo | `brevo`, clave y remitente | Envío transaccional por HTTPS. |
| `EMAIL_USER`, `EMAIL_PASS` | ✅ | Para SMTP | Cuenta y contraseña de aplicación | Alternativa de correo según entorno. |
| `EVIDENCE_STORAGE_DRIVER` | ✅ | Para S3 | `s3` | Selecciona el adaptador de almacenamiento externo. |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET` | ✅ | Para Supabase | Valores del proyecto Storage | Usar el nombre exacto del bucket privado y el endpoint S3. |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | ✅ | Para Supabase | Credenciales del proyecto | Configurar solo en el backend de Render. |

Consulta el [procedimiento de despliegue](despliegue-render-vercel-neon.md) para comprobar el entorno publicado.

## 3. Frontend

| Variable | Estado | Obligatoria | Ejemplo | Descripción |
|---|:---:|:---:|---|---|
| `VITE_API_URL` | ✅ | No | `http://localhost:4000` | URL del backend **tal como la ve el navegador**. Si no existe, el código usa `http://localhost:4000`. |

> **Se incrusta al compilar.** Vite copia el valor dentro del *build*. Si cambias `VITE_API_URL`, debes **volver a compilar** (en Docker: `docker compose up --build frontend`). Todas las variables que expone Vite empiezan por `VITE_` y son públicas: nunca pongas un secreto ahí.

---

## 4. Docker Compose (archivo `.env` de la raíz)

| Variable | Obligatoria | Usada por | Descripción |
|---|:---:|---|---|
| `DB_USER` | Sí | `db`, `backend` | Usuario que crea PostgreSQL y que usa el backend. |
| `DB_PASSWORD` | Sí | `db`, `backend` | Contraseña de ese usuario. |
| `DB_NAME` | Sí | `db`, `backend` | Base de datos que se crea. |
| `JWT_SECRET` | Sí | `backend` | Clave de firma de tokens. |
| `JWT_SESSION_EXPIRES` | No | `backend` | Entrada heredada de Compose. El backend lee `JWT_ACCESS_EXPIRES`. |
| `CODIGO_PROGRAMA_COORDINADOR` | No | `backend` | Programa del coordinador (`2338` por defecto). |
| `EMAIL_USER`, `EMAIL_PASS` | No | `backend` | Cuenta de Gmail y contraseña de aplicación. Sin ellas el correo de recuperación no se envía. |
| `FRONTEND_URL` | No | `backend` | Origen del frontend para CORS y para el enlace de recuperación. Por defecto, `http://localhost:8080`. |
| `VITE_API_URL` | No | `frontend` (build) | URL pública del backend. Por defecto, `http://localhost:4000`. |

El `docker-compose.yml` fija por su cuenta `DB_HOST=db`, `DB_PORT=5432`, `DB_SSL=false` y `PORT=4000`, así que **no** debes ponerlos en el `.env`.

> **Cuidado:** `POSTGRES_PASSWORD` solo se aplica la **primera vez** que se crea el volumen `pgdata`. Si cambias `DB_PASSWORD` después, la base seguirá con la contraseña anterior. Para reiniciar desde cero: `docker compose down -v` (borra los datos).

---

## 5. Cómo obtener los valores

### 5.1 `JWT_SECRET`

Debe ser largo y aleatorio (mínimo 32 bytes):

```bash
openssl rand -hex 32
```

Sin `openssl` (Node.js):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5.2 `EMAIL_PASS` (contraseña de aplicación de Gmail)

1. Activa la **verificación en dos pasos** en la cuenta de Google.
2. Entra en **Cuenta de Google → Seguridad → Contraseñas de aplicaciones**.
3. Crea una con el nombre `ZENDA` y copia los **16 caracteres** (sin espacios).
4. Pégalos en `EMAIL_PASS`. `EMAIL_USER` es el correo de esa misma cuenta.

> La contraseña normal de Gmail **no funciona**. Si la contraseña de aplicación se expone, revócala y crea otra.

---

## 6. Buenas prácticas

| Práctica | Detalle |
|---|---|
| Un valor distinto por entorno | Desarrollo, pruebas y producción no comparten `JWT_SECRET` ni contraseñas. |
| No reutilizar contraseñas | La contraseña de la base de datos no debe ser la de ninguna otra cuenta. |
| Rotación | Si un secreto pudo exponerse, cámbialo; cambiar `JWT_SECRET` cierra todas las sesiones. |
| Revisar antes de cada commit | `git status` no debe mostrar archivos `.env` (el `.gitignore` los excluye). |
| Mantener los ejemplos al día | Si agregas una variable al código, agrégala al `.env.example` en el mismo cambio. |
| Producción | Usar el gestor de secretos del proveedor en lugar de archivos en disco. |

---

## 7. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `ECONNREFUSED` o "password authentication failed" | `DB_*` incorrectas o PostgreSQL apagado. | Revisa host, puerto, usuario y contraseña; comprueba que PostgreSQL esté activo. |
| El frontend llama a `localhost:4000` en producción | `VITE_API_URL` no estaba definida al compilar. | Defínela y vuelve a compilar. |
| "Token inválido" tras reiniciar | `JWT_SECRET` cambió. | Es lo esperado: inicia sesión de nuevo. |
| No llega la recuperación | Dirección registrada, proveedor, remitente o credenciales. | Verifica una cuenta de prueba registrada. En producción, revisa el evento en Brevo y el log de Render de esa hora. Para SMTP local, consulta 5.2. |
| El enlace del correo abre `localhost:5173` | `FRONTEND_URL` sin definir o mal definida. | Define `FRONTEND_URL` con el dominio real y vuelve a desplegar el backend (H-03). |
| `.env` aparece en `git status` | Falta el `.gitignore` en la raíz. | Copia el `.gitignore` entregado y ejecuta `git rm --cached .env`. |

---

## Documentos relacionados

- [Instalación sin Docker](sin-docker.md) · [Instalación con Docker](con-docker.md)
- [Restricciones](../Requisitos/restricciones.md) · [RNF-001 Seguridad](../Requisitos/RNFs/RNF-001_seguridad.md)
- [Arquitectura](../Referencia-Tecnica/arquitectura.md)
