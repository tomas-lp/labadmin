-- Crear la tabla classes para almacenar las clases programadas
CREATE TABLE IF NOT EXISTS classes (
  id SERIAL PRIMARY KEY,
  subject_name TEXT NOT NULL,
  room_id INTEGER NOT NULL REFERENCES rooms(id),
  class_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  teacher_name TEXT NOT NULL,
  student_count INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_time_range CHECK (start_time < end_time)
);

-- Insertar algunas clases de ejemplo
INSERT INTO classes (subject_name, room_id, class_date, start_time, end_time, teacher_name, student_count) VALUES 
('Programación en Python', 1, '2025-02-23', '08:00', '10:00', 'Dr. Juan Pérez', 25),
('Diseño Web', 2, '2025-02-23', '10:30', '12:30', 'Lic. María González', 20),
('Bases de Datos', 1, '2025-02-24', '14:00', '16:00', 'Ing. Carlos Rodríguez', 18),
('Redes de Computadoras', 3, '2025-02-25', '09:00', '11:00', 'Dra. Ana Martínez', 22);
