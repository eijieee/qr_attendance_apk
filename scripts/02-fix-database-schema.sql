-- Add missing fields to teachers table for authentication
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS username VARCHAR(100) UNIQUE;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

-- Add missing fields to attendance table
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS time_in TIMESTAMP WITH TIME ZONE;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS time_out TIMESTAMP WITH TIME ZONE;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS attendance_date DATE DEFAULT CURRENT_DATE;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'present';

-- Update attendance table to match expected structure
ALTER TABLE attendance RENAME COLUMN scan_time TO created_at;
ALTER TABLE attendance RENAME COLUMN scan_type TO scan_method;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_lrn ON students(lrn);
CREATE INDEX IF NOT EXISTS idx_teachers_username ON teachers(username);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance(student_id, attendance_date);
