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

-- Create tables
CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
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
    CONSTRAINT computers_status_check CHECK (status IN ('Active', 'Maintenance', 'Offline'))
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
    completed BOOLEAN DEFAULT false
);

-- Create indexes
CREATE INDEX idx_computer_programs_computer_id ON computer_programs USING btree (computer_id);
CREATE INDEX idx_computer_programs_program_id ON computer_programs USING btree (program_id);

-- Create triggers
CREATE TRIGGER update_tasks_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();