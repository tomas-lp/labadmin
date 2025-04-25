-- Añadir el campo completed a la tabla tasks
ALTER TABLE tasks ADD COLUMN completed BOOLEAN DEFAULT FALSE;

-- Actualizar el campo updated_at para que se actualice automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tasks_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
