# Manual de instalación técnica

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D3 · Instalación local reproducible**

## 1. Requisitos

Instalar Git, Docker Desktop con contenedores Linux y Docker Compose v2. Para desarrollo separado se necesita Node.js 22.23.3, pnpm 11.24.0 y PostgreSQL. ImageMagick y la utilidad file son necesarios para el procesamiento de evidencias fuera de Docker. En un equipo institucional, la configuración debe respetar los permisos de instalación.

## 2. Instalación recomendada con Docker Compose

Ejecutar desde Git Bash o una shell compatible. El archivo `.env` local queda fuera de Git.

~~~bash
git clone https://github.com/player7842/ZENDA.git
cd ZENDA
git switch --detach v12.0.0
cp .env.example .env
~~~

Definir `DB_USER`, `DB_PASSWORD`, `DB_NAME` y un `JWT_SECRET` aleatorio de al menos 32 caracteres. Para generar el secreto con Node se puede usar `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Configurar correo solo si se probarán registro o recuperación. Mantener orígenes y URL locales en los ejemplos del repo.

~~~bash
docker compose config --quiet
docker compose up --build -d
docker compose ps -a
curl http://localhost:4000/api/health
~~~

Abrir `http://localhost:8080`. El volumen vacío inicializa `Database/schema.sql` y `Database/seeds/demo.sql`. El servicio `migrate` ejecuta 002–011 y finaliza con código 0 antes de arrancar la API. Las cuentas demo son de uso local según el seed.

## 3. Desarrollo sin Docker

1. Crear una base aislada con PostgreSQL y cargar `Database/schema.sql`. Agregar el seed únicamente para una base demo autorizada.
2. Copiar `backend/.env.example` a `backend/.env` y `frontend/.env.example` a `frontend/.env`. Ajustar conexión, orígenes locales y carpeta absoluta si se usa el driver filesystem.
3. Instalar dependencias en cada proyecto. Ejecutar el migrador desde `backend/` antes de iniciar la API.
4. Ejecutar `pnpm dev` en cada carpeta desde terminales distintas y abrir `http://localhost:5173`.

~~~bash
pnpm --dir backend install --frozen-lockfile
pnpm --dir frontend install --frozen-lockfile
cd backend
node scripts/migrar.js
pnpm dev
~~~

## 4. Comprobar y detener

| Síntoma | Acción |
| --- | --- |
| API no inicia | Revisar `docker compose logs db migrate backend` y confirmar espacio, variables y puertos. |
| Web no conecta | Revisar `VITE_API_URL`, `FRONTEND_URL` y el puerto público. Vite incorpora la URL al compilar. |
| Falla una imagen | Usar la imagen Docker del proyecto o comprobar `file` y `magick` en el entorno nativo. |
| Quiero detener | Ejecutar `docker compose down`. Los volúmenes se mantienen con ese comando. |

Referencia actualizable en [Setup](https://github.com/player7842/ZENDA/tree/main/docs/Setup).
