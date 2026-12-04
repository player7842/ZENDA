# =====================================================================
# ZENDA — Backend (Express + PostgreSQL)
# Node 22 LTS, pnpm con lockfile congelado y puerto 4000.
# El contexto de build es la raíz del repositorio para poder incluir la
# migración idempotente que Render ejecuta antes de desplegar.
# =====================================================================
FROM node:22.23.3-alpine

RUN apk add --no-cache ca-certificates file imagemagick imagemagick-jpeg postgresql18-client
ENV MAGICK_CONFIGURE_PATH=/app/config/imagemagick
RUN corepack enable
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0

WORKDIR /app

# Copiamos primero solo las dependencias para aprovechar la caché de capas
COPY backend/package.json backend/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

# El código de la aplicación y las migraciones requeridas por Render
COPY backend/ ./
COPY Database/migrations/002_semana2.sql ./Database/migrations/002_semana2.sql
COPY Database/migrations/003_cierre.sql ./Database/migrations/003_cierre.sql
COPY Database/migrations/004_listas_chequeo.sql ./Database/migrations/004_listas_chequeo.sql
COPY Database/migrations/005_cesiones.sql ./Database/migrations/005_cesiones.sql

COPY Database/migrations/006_archivos.sql ./Database/migrations/006_archivos.sql
COPY Database/migrations/007_versiones.sql ./Database/migrations/007_versiones.sql
COPY Database/migrations/008_evaluaciones_lista.sql ./Database/migrations/008_evaluaciones_lista.sql
COPY Database/migrations/009_respaldo_administrativo.sql ./Database/migrations/009_respaldo_administrativo.sql
COPY Database/migrations/010_retiro_versiones.sql ./Database/migrations/010_retiro_versiones.sql
COPY Database/migrations/011_jornada_mixta.sql ./Database/migrations/011_jornada_mixta.sql

ENV NODE_ENV=production
EXPOSE 4000

# Punto de montaje local para Compose. Render usa almacenamiento externo.
RUN mkdir -p /var/lib/zenda/evidencias && chown node:node /var/lib/zenda/evidencias
USER node

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget --quiet --tries=1 --spider "http://127.0.0.1:${PORT:-4000}/api/health" || exit 1

CMD ["sh", "-c", "node scripts/migrar.js && exec node server.js"]
