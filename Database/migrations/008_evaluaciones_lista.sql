BEGIN;

CREATE TABLE IF NOT EXISTS lista_chequeo_evaluaciones (
  evaluacion_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  item_id integer NOT NULL REFERENCES lista_chequeo_items (item_id),
  grupo_id integer NOT NULL REFERENCES grupos (grupo_id),
  instructor_id integer NOT NULL REFERENCES usuarios (usuario_id),
  resultado text NOT NULL CHECK (resultado IN ('APROBADO', 'REPROBADO')),
  comentario varchar(500),
  fecha_evaluacion timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE INDEX IF NOT EXISTS idx_lista_evaluaciones_vigentes
  ON lista_chequeo_evaluaciones (grupo_id, item_id, evaluacion_id DESC);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'lista_chequeo_items'::regclass
      AND conname = 'lista_chequeo_items_lista_id_orden_key'
      AND NOT condeferrable
  ) THEN
    ALTER TABLE lista_chequeo_items DROP CONSTRAINT lista_chequeo_items_lista_id_orden_key;
    ALTER TABLE lista_chequeo_items ADD CONSTRAINT lista_chequeo_items_lista_id_orden_key
      UNIQUE (lista_id, orden) DEFERRABLE INITIALLY IMMEDIATE;
  END IF;
END;
$$;

COMMIT;
