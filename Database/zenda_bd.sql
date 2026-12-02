-- Entrada compatible para crear una BD LOCAL vacía con datos de prueba (psql).
\set ON_ERROR_STOP on
BEGIN;
\ir schema.sql
\ir seeds/demo.sql
COMMIT;
