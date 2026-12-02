BEGIN;
ALTER TABLE evidencias ADD COLUMN IF NOT EXISTS objeto_clave text;
ALTER TABLE evidencias ADD COLUMN IF NOT EXISTS mime text;
ALTER TABLE evidencias ADD COLUMN IF NOT EXISTS tamano_bytes bigint;
ALTER TABLE evidencias ALTER COLUMN ubicacion DROP NOT NULL;
ALTER TABLE evidencias DROP CONSTRAINT IF EXISTS chk_evidencias_origen;
ALTER TABLE evidencias ADD CONSTRAINT chk_evidencias_origen CHECK (
  (ubicacion IS NOT NULL AND objeto_clave IS NULL AND mime IS NULL AND tamano_bytes IS NULL)
  OR (ubicacion IS NULL AND objeto_clave IS NOT NULL AND length(objeto_clave) > 0
      AND mime IS NOT NULL AND tamano_bytes IS NOT NULL AND tamano_bytes > 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS evidencias_objeto ON evidencias(objeto_clave)
  WHERE objeto_clave IS NOT NULL;
COMMIT;
