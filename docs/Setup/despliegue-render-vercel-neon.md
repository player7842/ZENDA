# Despliegue en Render + Vercel + Neon

<!--
  ¿Qué? Guía paso a paso para publicar ZENDA con el backend en Render, el
  frontend en Vercel y PostgreSQL en Neon.
  ¿Para qué? Tener una URL pública antes de la semana 3 y dejar por escrito
  quién configura qué, para que no dependa de una sola persona.
  ¿Impacto? Si un origen, una variable o el SSL quedan mal, el login falla o
  el enlace de recuperación apunta a localhost.
-->

---

## Identificación

| Campo | Valor |
|---|---|
| **Arquitectura** | Frontend estático (Vercel) → API Express (Render) → PostgreSQL (Neon) |
| **Costo** | Planes gratuitos de los tres servicios |
| **Archivos de configuración** | `render.yaml`, `frontend/vercel.json`, `.env.example` |
| **Responsable de las cuentas** | _(completar con el nombre del integrante)_ |
| **Fecha** | Octubre 2026 |

> **Advertencia:** los planes gratuitos suspenden el servicio tras un periodo
> de inactividad. La primera petición después de la pausa puede tardar entre
> 30 y 60 segundos. Avísalo en la demo y en el manual de usuario.

---

## 1. Orden de creación

```
1. Neon      → base de datos y cadena de conexión
2. Render    → API con esa cadena
3. Vercel    → frontend apuntando a la URL de Render
4. Render    → actualizar FRONTEND_URL con la URL de Vercel
```

El último paso es obligatorio: CORS y el enlace de recuperación usan
`FRONTEND_URL`, y Vercel solo entrega su dominio definitivo al terminar el
primer despliegue.

---

## 2. Base de datos en Neon

1. Crear una cuenta en <https://neon.tech> y un proyecto llamado `zenda`.
2. Elegir la región más cercana (por ejemplo, `us-east-1`).
3. Copiar la **connection string** que ofrece el panel. Tiene esta forma:

   ```
   postgresql://usuario:clave@ep-xxx.us-east-1.aws.neon.tech/zenda?sslmode=require
   ```

4. Si la base está vacía, ejecutar `Database/schema.sql` en el SQL Editor de Neon. El esquema de una base pública parte sin usuarios ni proyectos de demostración.
   - Si la base ya contiene datos, respaldarla y ensayar la restauración en una base aislada. Render ejecuta `node scripts/migrar.js` antes de `server.js` y aplica las migraciones 002 a 011 en orden. Usar una rama de prueba de Neon para validar el arranque antes del cambio productivo.
5. Verificar los conteos. En una base recién inicializada ambos deben ser 0:

   ```sql
   SELECT count(*) FROM usuarios;
   SELECT count(*) FROM proyectos;
   ```

> Neon exige SSL. El backend lo activa automáticamente cuando recibe
> `DATABASE_URL` (`backend/src/config/db.js`). No hace falta `DB_SSL=true`,
> aunque dejarlo también es correcto.

---

## 3. Backend en Render

### 3.1 Con el blueprint (`render.yaml`)

1. En Render: **New → Blueprint** y conectar el repositorio de GitHub.
2. Render detecta `render.yaml` y propone el servicio `zenda-api`. Si el
   blueprint no fija `branch`, Render usa la rama por defecto del repositorio
   (`main`). Para desplegar el código de las Semanas 1–2, selecciona
   `develop` en el servicio o fusiona `develop` en `main` antes de desplegar.
3. Completar las variables marcadas con `sync: false`:

   | Variable | Valor |
   |---|---|
   | `DATABASE_URL` | Cadena de Neon del paso 2 |
   | `FRONTEND_URL` | Se completa en el paso 4 |
   | `EMAIL_USER` | Cuenta de Gmail institucional |
   | `EMAIL_PASS` | Contraseña de aplicación de Gmail |

   `JWT_SECRET` lo genera Render automáticamente. `PORT` lo inyecta Render;
   el valor 4000 del blueprint es solo una referencia y no estorba.

   > **Correo en Render Free:** los puertos SMTP 25, 465 y 587 están bloqueados. Configura el transporte HTTPS descrito en la sección 3.4 para la verificación de registro y la recuperación de contraseña.

4. Esperar el primer despliegue y comprobar:

   ```bash
   curl https://<servicio>.onrender.com/api/health
   # {"status":"OK","message":"Servicio disponible"}
   ```

### 3.2 Sin blueprint

Crear **New → Web Service**, seleccionar el repositorio y configurar:

| Campo | Valor |
|---|---|
| Runtime | Docker |
| Branch | `develop` (o `main` si ya se fusionó) |
| Dockerfile path | `backend/Dockerfile` |
| Docker context | `.` (raíz del repositorio, para incluir `Database/migrations/`) |
| Health check path | `/api/health` |
| Start command | `sh -c "node scripts/migrar.js && node server.js"` |

Agregar a mano las variables de la tabla 3.1. El contexto **debe** ser `.`:
con `backend` la imagen no incluye la migración y `scripts/migrar.js` falla.

### 3.3 Aprovisionar el primer administrador de una base pública vacía

Desde Git Bash, en `backend/` con las dependencias instaladas, genera un hash bcrypt. Elige una contraseña única y guárdala en el gestor del equipo.

```bash
read -rsp 'Contraseña del administrador: ' ZENDA_ADMIN_INICIAL
printf '\n'
ZENDA_ADMIN_INICIAL="$ZENDA_ADMIN_INICIAL" node --input-type=module -e 'import bcrypt from "bcryptjs"; console.log(bcrypt.hashSync(process.env.ZENDA_ADMIN_INICIAL, 10));'
unset ZENDA_ADMIN_INICIAL
```

En el SQL Editor de la base correcta, sustituye el correo, nombre y hash por los de la cuenta aprobada.

```sql
INSERT INTO usuarios (rol, nombre, apellido, correo, contrasena, estado, correo_verificado)
VALUES ('ADMINISTRADOR', 'Nombre', 'Apellido', 'correo-autorizado@dominio.example', 'HASH_BCRYPT', 'Activo', true);
```

Abre la URL de Vercel e inicia sesión con esa cuenta para verificar la integración. En una base pública existente compara sus cuentas con el inventario del equipo y revisa las cuentas de demostración antes de compartir acceso. Conserva el historial al retirar accesos según las reglas de la etapa 2.

---

### 3.4 Correo HTTPS con Resend

1. En Resend, añade y verifica un dominio que controles. Publica los registros DNS que indique Resend. Para una prueba inicial con `onboarding@resend.dev`, el destinatario debe ser la dirección de la cuenta Resend.
2. Crea una API key con permiso de envío. Limítala al dominio de ZENDA cuando el selector esté disponible. Guarda la clave en Render, en el servicio del backend.
3. En **Environment**, configura `EMAIL_PROVIDER=resend`, `RESEND_API_KEY` con la clave y `EMAIL_FROM` con un remitente del dominio verificado, como `Plataforma ZENDA <no-reply@correo.tudominio>`. Usa como primer valor de `FRONTEND_URL` el origen HTTPS del frontend público. Guarda con **Save only** si el candidato aún no está listo para desplegar.
4. Al publicar el backend, usa un buzón de prueba que puedas abrir. Solicita recuperar una cuenta activa y haz un registro de ensayo para verificar los dos tipos de correo. Confirma en Resend que se entregaron y que los enlaces recibidos abren `/reset-password` y `/verificar-correo` en la web pública. Cuando el proveedor rechaza un envío, los logs de Render incluyen el código HTTP sin guardar el contenido del mensaje.

Docker local sigue usando Gmail con `EMAIL_PROVIDER=smtp`, `EMAIL_USER` y `EMAIL_PASS`.

### 3.5 Correo HTTPS con Brevo

1. Crea una cuenta en Brevo y verifica en **Configuración → Remitentes, Dominios, IP → Remitentes** la dirección de correo que el equipo controla. La cuenta debe tener habilitado el envío de emails transaccionales.
2. En **Configuración → SMTP y API → Claves API y MCP**, genera una clave API. Configura en Render `EMAIL_PROVIDER=brevo`, `BREVO_API_KEY` y `EMAIL_FROM` con la dirección verificada, sin nombre ni signos de ángulo. Conserva como primer `FRONTEND_URL` el origen HTTPS público de ZENDA.
3. Prueba un envío a un buzón distinto del remitente antes de desplegar. Si usas Gmail como remitente sin dominio propio, Brevo puede mostrar una dirección de su dominio en el mensaje entregado. Confirma que la cuenta tiene permitido enviar de ese modo.
4. Tras desplegar el backend, prueba el registro y la recuperación de contraseña desde la web pública. Los registros de Brevo permiten distinguir un envío aceptado de una entrega confirmada.

---

## 4. Frontend en Vercel

1. En Vercel: **Add New → Project** e importar el repositorio.
2. Configurar el proyecto:

   | Campo | Valor |
   |---|---|
   | Framework preset | Vite |
   | Root Directory | `frontend` |
   | Build Command | `pnpm build` |
   | Output Directory | `dist` |
   | Install Command | `pnpm install --frozen-lockfile` |

3. En **Environment Variables** agregar:

   | Variable | Valor |
   |---|---|
   | `VITE_API_URL` | `https://<servicio>.onrender.com` (sin `/api`) |

   `frontend/vercel.json` ya define el build, el fallback de la SPA y las
   cabeceras de caché y seguridad.

4. Desplegar. Vercel entrega un dominio parecido a
   `https://zenda-equipo.vercel.app`.
5. Volver a Render y poner ese dominio en `FRONTEND_URL`
   (sin barra final). Si también pruebas desde local, sepáralos con coma:

   ```
   https://zenda-equipo.vercel.app,http://localhost:8080
   ```

6. Redesplegar el backend para que tome la variable.

---

## 5. Verificación de extremo a extremo

| # | Prueba | Resultado esperado |
|:--:|---|---|
| 1 | Abrir la URL de Vercel | Carga el login |
| 2 | Entrar con el administrador definido en el seed (o creado manualmente en Neon) | Llega al panel de administración |
| 3 | Entrar con `carlos@zenda.com` / `Prueba123!` | Llega al panel de aprendiz con su proyecto |
| 4 | Recargar una ruta interna (por ejemplo `/aprendiz/fases`) | No devuelve 404 (fallback de la SPA) |
| 5 | Pedir recuperación con un correo inexistente | Responde 200 con el mismo mensaje que con uno real |
| 6 | Revisar la consola del navegador | Sin errores de CORS |
| 7 | `curl .../api/health` desde otra red | Responde `OK` |

---

## 6. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| El navegador bloquea las peticiones con error de CORS | `FRONTEND_URL` no coincide exactamente con el dominio de Vercel | Copiar el dominio sin barra final y redesplegar Render |
| `password authentication failed` | Contraseña mal copiada de Neon | Volver a copiar la cadena completa |
| `relation "usuarios" does not exist` | Falta el esquema base | Inicializar `Database/schema.sql` en una base vacía |
| El frontend llama a `localhost:4000` | `VITE_API_URL` no estaba definida al compilar | Definirla en Vercel y redesplegar |
| El enlace del correo abre localhost | `FRONTEND_URL` sin actualizar | Actualizarla y redesplegar el backend |
| El backend tarda 30–60 s en responder | Suspensión del plan gratuito de Render | Esperar la primera petición o cambiar de plan |
| El despliegue de Render falla en `pnpm install` | `pnpm-lock.yaml` desactualizado | Ejecutar `pnpm install` en `backend/` y commitear el lockfile |
| El despliegue de Render no incluye los cambios de Semana 2 | El servicio está desplegando `main` y los cambios están en `develop` | Cambiar la rama del servicio a `develop` o fusionar en `main` |
| `psql: ... No such file or directory` o `migrar.js` no encuentra la migración | El contexto de Docker es `backend` | Cambiar el contexto a `.` y redesplegar |
| La recuperación de contraseña no envía correo | Render Free bloquea SMTP 25/465/587 | Configurar Resend por HTTPS según la sección 3.4 |

---

## 7. Límites de los planes gratuitos

| Servicio | Límite | Efecto en ZENDA |
|---|---|---|
| Render Free | Suspensión por inactividad | Primera petición lenta |
| Render Free | 512 MB de RAM | Suficiente para la API, no para procesar archivos grandes |
| Render Free | SMTP 25/465/587 bloqueado | Configurar Resend por HTTPS para la verificación y recuperación |
| Render Free | Sin `preDeployCommand` | La migración va en `startCommand` |
| Neon Free | 0.5 GB de almacenamiento | Alcanza para el proyecto; las evidencias son enlaces, no archivos |
| Vercel Hobby | Uso no comercial | Aceptable para el proyecto formativo |

Las evidencias como archivo (almacenamiento compatible con S3) quedan para la
**Semana 4** según el roadmap; hoy se guardan como enlace.

---

## Documentos relacionados

- [Variables de entorno](variables-de-entorno.md)
- [Instalación con Docker](con-docker.md)
- [Arquitectura](../Referencia-Tecnica/arquitectura.md)


## Almacenamiento privado de evidencias

El volumen de Compose se reserva para ensayo local. Para habilitar archivos en Render, escoger un bucket privado compatible con S3 y vincularlo al servicio con permisos de lectura, escritura y eliminación de objetos bajo `evidencias/`. Antes de publicar esa configuración, fijar el SDK en la rama de entrega desde Git Bash con acceso a npm.

~~~bash
pnpm --dir backend add --save-exact @aws-sdk/client-s3@3
pnpm --dir backend install --frozen-lockfile
git add backend/package.json backend/pnpm-lock.yaml
git commit -m "build(evidencias): fijar SDK de almacenamiento privado"
~~~

Configurar en Render `EVIDENCE_STORAGE_DRIVER=s3`, `S3_BUCKET`, `S3_REGION` y el mecanismo de credenciales del proveedor. Si se usan claves, definir `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` como secretos del servicio. Para un proveedor compatible, indicar el `S3_ENDPOINT` HTTPS. Probar recuperaciones históricas antes de activar el uso de archivos públicos. Coordinar el respaldo de los objetos con el respaldo de Neon y verificar ambos en un ambiente aislado.

Si el backend registra una clave pendiente de conciliación, consultar en esa base si existe en `evidencia_versiones.objeto_clave`. Conserva las claves referenciadas, incluidas las retiradas o históricas. Para una clave sin referencia tras resolver el estado de la transacción y verificar el almacenamiento, ejecutar el procedimiento de limpieza con el responsable.


## Verificación y recuperación del candidato v12

El entorno de ensayo usa Node 22.23.3 y pnpm 11.24.0; Vercel usa la rama mayor 22.x. El arranque configurado en `render.yaml` aplica las migraciones 002–011 antes de iniciar el backend. Para ensayar sin datos productivos, seguir la [guía de restauración](restauracion-postgresql.md). La publicación externa del SHA se registra en el [acta](../gestion/acta-liberacion-v12.md).
