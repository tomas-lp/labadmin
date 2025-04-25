-- Create rooms table
CREATE TABLE rooms (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  UNIQUE(name)
);

-- Add some default rooms
INSERT INTO rooms (name, description) VALUES 
  ('Room A', 'Main Computer Lab'),
  ('Room B', 'Science Department Lab'),
  ('Room C', 'Library Computers');

-- Add room_id column to computers table
ALTER TABLE computers ADD COLUMN room_id INTEGER REFERENCES rooms(id);

-- Update existing computers to use Room A by default
UPDATE computers SET room_id = (SELECT id FROM rooms WHERE name = 'Room A');

-- Make room_id required
ALTER TABLE computers ALTER COLUMN room_id SET NOT NULL;
