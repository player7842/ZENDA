CREATE TABLE IF NOT EXISTS sistema_respaldo (
  id smallint PRIMARY KEY CHECK (id = 1),
  generado_en timestamptz NOT NULL
);
