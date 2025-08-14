-- Insert sample students
INSERT INTO students (lrn, first_name, last_name, middle_name, grade_level, section, contact_number, guardian_contact) VALUES
('123456789012', 'Juan', 'Dela Cruz', 'Santos', 'Grade 11', 'STEM-A', '09123456789', '09987654321'),
('123456789013', 'Maria', 'Garcia', 'Lopez', 'Grade 11', 'STEM-A', '09123456790', '09987654322'),
('123456789014', 'Jose', 'Rizal', 'Mercado', 'Grade 12', 'HUMSS-B', '09123456791', '09987654323'),
('123456789015', 'Ana', 'Santos', 'Cruz', 'Grade 11', 'ABM-C', '09123456792', '09987654324'),
('123456789016', 'Pedro', 'Reyes', 'Flores', 'Grade 12', 'GAS-D', '09123456793', '09987654325');

-- Insert sample teachers
INSERT INTO teachers (employee_id, first_name, last_name, middle_name, department, contact_number, email) VALUES
('EMP001', 'Teacher', 'One', 'Admin', 'Mathematics', '09111111111', 'teacher1@bnhs.edu.ph'),
('EMP002', 'Teacher', 'Two', 'Science', 'Science', '09222222222', 'teacher2@bnhs.edu.ph'),
('EMP003', 'Teacher', 'Three', 'English', 'English', '09333333333', 'teacher3@bnhs.edu.ph');
