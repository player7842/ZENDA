BEGIN;
ALTER TABLE evidencias ADD COLUMN IF NOT EXISTS eliminada_en timestamptz;
ALTER TABLE evidencias ADD COLUMN IF NOT EXISTS version_actual int NOT NULL DEFAULT 1;
ALTER TABLE evaluaciones ADD COLUMN IF NOT EXISTS version_numero int NOT NULL DEFAULT 1;
CREATE TABLE IF NOT EXISTS evidencia_versiones (
  evidencia_id int NOT NULL REFERENCES evidencias,
  numero int NOT NULL CHECK (numero > 0),
  usuario_id int NOT NULL REFERENCES usuarios,
  ubicacion text,
  objeto_clave text,
  mime text,
  tamano_bytes bigint,
  nombre_evidencia varchar(200) NOT NULL,
  tipo_evidencia varchar(20) NOT NULL,
  fecha_subida timestamp NOT NULL,
  PRIMARY KEY (evidencia_id, numero),
  CHECK (num_nonnulls(ubicacion,objeto_clave) = 1)
);
INSERT INTO evidencia_versiones
  (evidencia_id,numero,usuario_id,ubicacion,objeto_clave,mime,tamano_bytes,nombre_evidencia,tipo_evidencia,fecha_subida)
SELECT evidencia_id,version_actual,usuario_id,ubicacion,objeto_clave,mime,tamano_bytes,nombre_evidencia,tipo_evidencia,fecha_subida
FROM evidencias ON CONFLICT (evidencia_id,numero) DO NOTHING;

CREATE UNIQUE INDEX IF NOT EXISTS evidencia_versiones_objeto ON evidencia_versiones(objeto_clave)
  WHERE objeto_clave IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM pg_constraint
    WHERE conrelid = 'evaluaciones'::regclass AND conname = 'evaluaciones_version_fk'
  ) THEN
    ALTER TABLE evaluaciones ADD CONSTRAINT evaluaciones_version_fk
      FOREIGN KEY (evidencia_id, version_numero) REFERENCES evidencia_versiones(evidencia_id, numero);
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION zenda_version_inicial() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO evidencia_versiones
    (evidencia_id,numero,usuario_id,ubicacion,objeto_clave,mime,tamano_bytes,nombre_evidencia,tipo_evidencia,fecha_subida)
  VALUES (NEW.evidencia_id,NEW.version_actual,NEW.usuario_id,NEW.ubicacion,NEW.objeto_clave,NEW.mime,NEW.tamano_bytes,
          NEW.nombre_evidencia,NEW.tipo_evidencia,NEW.fecha_subida);
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS evidencia_version_inicial ON evidencias;
CREATE TRIGGER evidencia_version_inicial AFTER INSERT ON evidencias
  FOR EACH ROW EXECUTE FUNCTION zenda_version_inicial();
CREATE OR REPLACE VIEW evidencias_vigentes AS SELECT * FROM evidencias WHERE eliminada_en IS NULL;
CREATE OR REPLACE VIEW evaluaciones_vigentes AS SELECT v.* FROM evaluaciones v JOIN evidencias e
  ON v.evidencia_id=e.evidencia_id AND v.version_numero=e.version_actual WHERE e.eliminada_en IS NULL;

CREATE OR REPLACE FUNCTION zenda_version_evaluada() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  SELECT version_actual INTO STRICT NEW.version_numero FROM evidencias
   WHERE evidencia_id=NEW.evidencia_id AND eliminada_en IS NULL FOR SHARE;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS evaluacion_version_actual ON evaluaciones;
CREATE TRIGGER evaluacion_version_actual BEFORE INSERT ON evaluaciones
  FOR EACH ROW EXECUTE FUNCTION zenda_version_evaluada();
CREATE OR REPLACE FUNCTION zenda_recalcular_carpeta(p_carpeta_id int)
RETURNS varchar(20)
LANGUAGE plpgsql
AS $$
DECLARE
  v_estado varchar(20);
BEGIN
  SELECT CASE
           WHEN COUNT(ev.evidencia_id) = 0 THEN 'Pendiente'
           WHEN BOOL_OR(ult.resultado = 'REPROBADO') THEN 'Desaprobada'
           WHEN COUNT(*) FILTER (WHERE ult.resultado = 'APROBADO') = COUNT(ev.evidencia_id)
             THEN 'Aprobada'
           ELSE 'En revisión'
         END
    INTO v_estado
  FROM carpetas c
  LEFT JOIN evidencias_vigentes ev ON ev.carpeta_id = c.carpeta_id
  LEFT JOIN LATERAL (
    SELECT e2.resultado
    FROM evaluaciones_vigentes e2
    WHERE e2.evidencia_id = ev.evidencia_id
    ORDER BY e2.evaluacion_id DESC
    LIMIT 1
  ) ult ON true
  WHERE c.carpeta_id = p_carpeta_id
  GROUP BY c.carpeta_id;

  v_estado := COALESCE(v_estado, 'Pendiente');

  UPDATE carpetas SET estado_carpeta = v_estado WHERE carpeta_id = p_carpeta_id;

  RETURN v_estado;
END;
$$;

CREATE OR REPLACE FUNCTION zenda_recalcular_fase(p_fase_id int)
RETURNS varchar(20)
LANGUAGE plpgsql
AS $$
DECLARE
  v_estado varchar(20);
BEGIN
  SELECT CASE
           WHEN COUNT(ev.evidencia_id) = 0 THEN 'Pendiente'
           WHEN BOOL_OR(ult.resultado = 'REPROBADO') THEN 'Desaprobada'
           WHEN COUNT(*) FILTER (WHERE ult.resultado = 'APROBADO') = COUNT(ev.evidencia_id)
             THEN 'Aprobada'
           ELSE 'En revisión'
         END
    INTO v_estado
  FROM fases f
  LEFT JOIN carpetas c ON c.fase_id = f.fase_id
  LEFT JOIN evidencias_vigentes ev ON ev.carpeta_id = c.carpeta_id
  LEFT JOIN LATERAL (
    SELECT e2.resultado
    FROM evaluaciones_vigentes e2
    WHERE e2.evidencia_id = ev.evidencia_id
    ORDER BY e2.evaluacion_id DESC
    LIMIT 1
  ) ult ON true
  WHERE f.fase_id = p_fase_id
  GROUP BY f.fase_id;

  v_estado := COALESCE(v_estado, 'Pendiente');

  UPDATE fases SET estado_fase = v_estado WHERE fase_id = p_fase_id;

  RETURN v_estado;
END;
$$;

COMMIT;
