# Guía de despliegue por ambiente

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D3 · Vercel, Render, Neon, Supabase y Brevo**

## 1. Topología y configuración

| Ambiente | Frontend | Backend y datos | Archivos y correo |
| --- | --- | --- | --- |
| Desarrollo | Vite 5173 o Compose 8080. | Express 4000 y PostgreSQL de prueba. | Volumen local de Compose. Correo de prueba si está configurado. |
| Ensayo de migración | Web o cliente de prueba según objetivo. | Rama aislada Neon usada para validar 002–011. | Configuración no productiva cuando el ensayo escriba archivos. |
| Producción | https://zenda-flax.vercel.app/ | https://zenda-q14s.onrender.com · Docker · Neon `production/neondb`. | Supabase S3 privado · Brevo HTTPS. |

## 2. Neon, Supabase y correo

1. Para una base existente, respaldar y ensayar migración aislada. Para una base vacía autorizada, inicializar `Database/schema.sql` sin seed demo. Copiar la conexión TLS desde el panel de Neon.
2. En Supabase Storage, comprobar el bucket privado y copiar el **nombre exacto**. En el entorno validado se corrigió la diferencia entre guion y guion bajo. Copiar endpoint S3, región y un par de credenciales del mismo proyecto.
3. En Brevo, preparar un remitente verificado y una clave con permiso de envío transaccional. Guardar el secreto en Render.

## 3. Render y Vercel

| Parámetro Render | Valor efectivo |
| --- | --- |
| Repo y rama | `player7842/ZENDA` · `main`. |
| Runtime y directorios | Docker. Root Directory vacío. Dockerfile `./backend/Dockerfile`, contexto `.`. |
| Arranque y salud | Docker Command vacío. `CMD` ejecuta el migrador y luego Node. Health check `/api/health`. |
| Conexión y sesión | `DATABASE_URL`, `JWT_SECRET`, TLS con certificados válidos. |
| Origen web | `FRONTEND_URL=https://zenda-flax.vercel.app` como primer origen para enlaces de correo. |
| Correo | `EMAIL_PROVIDER=brevo`, `EMAIL_FROM`, `BREVO_API_KEY`. |
| S3 | `EVIDENCE_STORAGE_DRIVER=s3`, `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`. |

En Vercel, enlazar la réplica personal, elegir `main`, raíz `frontend`, preset Vite y `VITE_API_URL=https://zenda-q14s.onrender.com`. `frontend/vercel.json` permite resolver rutas SPA. Publicar solo parámetros de frontend en Vercel. Si cambia la URL de API, recompilar el frontend.

## 4. Validar y diagnosticar

1. Verificar las migraciones y servicio Live en Render. Consultar `/api/health` y `/api/fichas/publicas`.
2. Abrir la web, iniciar sesión, recargar, probar el correo y subir y bajar una evidencia de prueba. Registrar ambos SHA.
3. Para código 127 al arrancar, comprobar que el override de Docker esté vacío. Para «procesador de imágenes no disponible», comprobar runtime Docker. Ante NoSuchBucket, comprobar el valor exacto del bucket y el endpoint. Ante error de sesión, confirmar migraciones, dominio, CORS y cookies.

Referencias oficiales: [Docker en Render](https://render.com/docs/docker), [S3 en Supabase](https://supabase.com/docs/guides/storage/s3/authentication) y [despliegue registrado](https://vercel.com/zenda6/zenda/9XpPiJqidsf4GB1DnXc1RgfZseLz).
