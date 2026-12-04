# Despliegue de ZENDA v12 en producción

La API corre en [Render](https://zenda-q14s.onrender.com/api/health), la [web en Vercel](https://zenda-flax.vercel.app/), el catálogo en Neon, los objetos privados en Supabase S3 y el correo en Brevo. El [acta](../gestion/acta-liberacion-v12.md) vincula versiones y resultados. Los tutoriales previos quedan disponibles en el historial Git.

## 1. Preparar datos y configuración

1. Confirmar el origen, la rama y la base en Neon. Para una base existente, generar respaldo y ensayar migraciones en una copia aislada. Para una base nueva, crear el esquema con `Database/schema.sql` sin datos demo.
2. Completar en Render `DATABASE_URL`, `JWT_SECRET` y `FRONTEND_URL`. Usar TLS y credenciales del ambiente. `FRONTEND_URL` controla CORS y su primer origen define los enlaces de correo.
3. Preparar el bucket privado y el proveedor transaccional con las variables de las siguientes secciones.

## 2. Backend en Render

| Ajuste | Valor |
| --- | --- |
| Repositorio y rama | `player7842/ZENDA` · `main` |
| Runtime | Docker |
| Root Directory | Vacío |
| Dockerfile Path | `./backend/Dockerfile` |
| Docker Build Context | `.` |
| Docker Command | Vacío. La imagen ejecuta su `CMD`. |
| Health Check Path | `/api/health` |

El CMD ejecuta `node scripts/migrar.js` y, si completa las migraciones 002–011, inicia `node server.js`. El registro de la versión liberada confirma ImageMagick disponible, conexión a Neon y estado Live. Con `PORT` inyectado por Render, el backend usa el valor de ese ambiente.

## 3. Frontend en Vercel

El proyecto Vercel publica el `main` de `rbldhernan-fullS/zenda`, con raíz `frontend` y preset Vite. Configurar `VITE_API_URL=https://zenda-q14s.onrender.com`. `frontend/vercel.json` define instalación con lockfile, build, salida `dist` y rutas SPA. Volver a construir la web si cambia la URL de la API.

## Almacenamiento privado de evidencias

En Supabase verificar bucket privado, activar S3 cuando haga falta y copiar el endpoint y región del proyecto. Guardar en Render `EVIDENCE_STORAGE_DRIVER=s3`, `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY`. El nombre del bucket debe coincidir exactamente, incluidos guiones y guiones bajos. La API controla la descarga y mantiene metadatos y versiones en PostgreSQL.

## Correo transaccional

En Render, definir `EMAIL_PROVIDER=brevo`, `EMAIL_FROM` y `BREVO_API_KEY`. El proveedor usa HTTPS para verificación y recuperación. Revisar la entrega en Brevo y probar un enlace generado desde la URL pública. Los secretos permanecen en el backend.

## Verificación y diagnóstico

- Revisar migraciones 002–011 y consultar `/api/health` y `/api/fichas/publicas`.
- Iniciar sesión con roles de prueba, verificar el flujo de correo y subir y descargar una imagen o PDF privado.
- Si el arranque da 127, confirmar el Docker Command vacío. Si la imagen falla por magick, revisar la imagen Docker. Si S3 devuelve NoSuchBucket, cotejar nombre exacto y proyecto del endpoint.
- Registrar SHA de Render y Vercel, resultado, ambiente y decisión de implantación.

[Guía Word](../Entrega-Final-v12/Fuentes/05-Guia-de-despliegue.md) · [Variables](variables-de-entorno.md) · [Restauración](restauracion-postgresql.md)
