-- Crear la tabla tasks
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insertar algunas tareas de ejemplo
INSERT INTO tasks (title, description) VALUES 
  ('Actualizar software en Laboratorio A', 'Instalar las últimas actualizaciones de Windows y el software Adobe Creative Cloud en todas las computadoras del Laboratorio A. Verificar que todas las licencias estén activas y funcionando correctamente.'),
  ('Revisar conexiones de red', 'Verificar todas las conexiones de red en el Laboratorio B. Algunos estudiantes han reportado problemas de conectividad intermitente. Revisar los cables, switches y configuración de red.');
