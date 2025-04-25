-- Modificar la tabla computers para hacer que el campo location sea opcional
ALTER TABLE computers ALTER COLUMN location DROP NOT NULL;
