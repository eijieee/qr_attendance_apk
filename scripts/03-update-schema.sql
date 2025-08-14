-- Update teachers table to use email instead of phone_number
ALTER TABLE teachers 
DROP COLUMN IF EXISTS phone_number,
ADD COLUMN IF NOT EXISTS email VARCHAR(255);

-- Add teacher_id to attendance table to track who recorded the attendance
ALTER TABLE attendance 
ADD COLUMN IF NOT EXISTS teacher_id UUID REFERENCES teachers(id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_attendance_teacher_id ON attendance(teacher_id);

-- Update existing attendance records to have a default teacher (optional)
-- This is for any existing records that don't have a teacher_id
UPDATE attendance 
SET teacher_id = (SELECT id FROM teachers LIMIT 1)
WHERE teacher_id IS NULL;
