-- Complete QR Attendance System Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create students table
CREATE TABLE IF NOT EXISTS students (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    lrn VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(255) NOT NULL,
    middle_name VARCHAR(255),
    last_name VARCHAR(255) NOT NULL,
    grade_level VARCHAR(10) NOT NULL,
    section VARCHAR(100) NOT NULL,
    contact_number VARCHAR(20),
    guardian_contact VARCHAR(20),
    photo_url TEXT,
    qr_code_data TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create teachers table
CREATE TABLE IF NOT EXISTS teachers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    employee_id VARCHAR(20) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(255) NOT NULL,
    middle_name VARCHAR(255),
    last_name VARCHAR(255) NOT NULL,
    department VARCHAR(100),
    contact_number VARCHAR(20),
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create attendance table
CREATE TABLE IF NOT EXISTS attendance (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    teacher_id UUID REFERENCES teachers(id),
    time_in TIMESTAMP WITH TIME ZONE,
    time_out TIMESTAMP WITH TIME ZONE,
    attendance_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(20) DEFAULT 'present',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create SMS logs table
CREATE TABLE IF NOT EXISTS sms_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    phone_number VARCHAR(20) NOT NULL,
    message_content TEXT NOT NULL,
    delivery_status VARCHAR(20) DEFAULT 'pending',
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    error_details TEXT
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_lrn ON students(lrn);
CREATE INDEX IF NOT EXISTS idx_students_grade_section ON students(grade_level, section);
CREATE INDEX IF NOT EXISTS idx_teachers_username ON teachers(username);
CREATE INDEX IF NOT EXISTS idx_teachers_employee_id ON teachers(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance(student_id, attendance_date);

-- Enable Row Level Security (RLS)
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE sms_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for students (allow all operations for now)
CREATE POLICY "Allow all operations on students" ON students FOR ALL USING (true);

-- Create RLS policies for teachers (allow all operations for now)
CREATE POLICY "Allow all operations on teachers" ON teachers FOR ALL USING (true);

-- Create RLS policies for attendance (allow all operations for now)
CREATE POLICY "Allow all operations on attendance" ON attendance FOR ALL USING (true);

-- Create RLS policies for SMS logs (allow all operations for now)
CREATE POLICY "Allow all operations on sms_logs" ON sms_logs FOR ALL USING (true);

-- Insert sample data for testing
INSERT INTO students (lrn, first_name, last_name, grade_level, section, contact_number, guardian_contact) VALUES
('123456789012', 'Juan', 'Dela Cruz', '11', 'STEM-A', '09123456789', '09987654321'),
('123456789013', 'Maria', 'Santos', '12', 'HUMSS-B', '09234567890', '09876543210'),
('123456789014', 'Jose', 'Rizal', '11', 'ABM-C', '09345678901', '09765432109')
ON CONFLICT (lrn) DO NOTHING;

INSERT INTO teachers (employee_id, username, password_hash, first_name, last_name, department, contact_number, email) VALUES
('EMP001', 'admin', '$2b$10$rQZ9QmjytWIeJH7.vKSp4eKJ5o8jQZ9QmjytWIeJH7.vKSp4eKJ5o8', 'Admin', 'Teacher', 'Administration', '09111222333', 'admin@bnhs.edu.ph')
ON CONFLICT (employee_id) DO NOTHING;
