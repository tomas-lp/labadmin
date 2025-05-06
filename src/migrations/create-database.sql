-- Create database (uncomment and modify as needed)
-- CREATE DATABASE computer_lab_management;

-- Create the update_updated_at_column function
CREATE FUNCTION update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Crear la función de disparador para validar row_number y column_number
CREATE FUNCTION validate_computer_position() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Verificar que la sala (room) exista
    IF NOT EXISTS (SELECT 1 FROM rooms WHERE id = NEW.room_id) THEN
        RAISE EXCEPTION 'La sala con id % no existe', NEW.room_id;
    END IF;

    -- Verificar que row_number y column_number no excedan los límites de la sala
    IF NEW.row_number > (SELECT total_rows FROM rooms WHERE id = NEW.room_id) THEN
        RAISE EXCEPTION 'El valor de row_number (%) excede el máximo permitido para la sala (%)', NEW.row_number, NEW.room_id;
    END IF;

    IF NEW.column_number > (SELECT total_columns FROM rooms WHERE id = NEW.room_id) THEN
        RAISE EXCEPTION 'El valor de column_number (%) excede el máximo permitido para la sala (%)', NEW.column_number, NEW.room_id;
    END IF;

    RETURN NEW;
END;
$$;

-- Create tables
CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    total_rows INTEGER NOT NULL DEFAULT 1,
    total_columns INTEGER NOT NULL DEFAULT 1,
    description TEXT
);

CREATE TABLE classes (
    id SERIAL PRIMARY KEY,
    subject_name TEXT NOT NULL,
    room_id INTEGER NOT NULL REFERENCES rooms(id),
    class_date DATE NOT NULL,
    start_time TIME WITHOUT TIME ZONE NOT NULL,
    end_time TIME WITHOUT TIME ZONE NOT NULL,
    teacher_name TEXT NOT NULL,
    student_count INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_time_range CHECK (start_time < end_time)
);

CREATE TABLE computers (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    location TEXT,
    status TEXT NOT NULL,
    room_id INTEGER NOT NULL REFERENCES rooms(id),
    row_number INTEGER NOT NULL,
    column_number INTEGER NOT NULL,
    CONSTRAINT computers_status_check CHECK (status IN ('Activo', 'Desconectado'))
);

CREATE TABLE programs (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    version TEXT NOT NULL,
    CONSTRAINT programs_name_version_key UNIQUE (name, version)
);

CREATE TABLE computer_programs (
    id SERIAL PRIMARY KEY,
    computer_id INTEGER NOT NULL REFERENCES computers(id) ON DELETE CASCADE,
    program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    CONSTRAINT computer_programs_computer_id_program_id_key UNIQUE (computer_id, program_id)
);

CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed BOOLEAN DEFAULT false,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE
);

create table users (
    id uuid primary key references auth.users(id) on delete cascade,
    email text,
    name text,
    role text,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_role_check CHECK (role IN ('admin', 'user'))
);

-- Create indexes
CREATE INDEX idx_computer_programs_computer_id ON computer_programs USING btree (computer_id);
CREATE INDEX idx_computer_programs_program_id ON computer_programs USING btree (program_id);

-- Create triggers
CREATE TRIGGER update_tasks_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Crear el disparador para la tabla computers
CREATE TRIGGER validate_computer_position_trigger
BEFORE INSERT OR UPDATE ON computers
FOR EACH ROW
EXECUTE FUNCTION validate_computer_position();