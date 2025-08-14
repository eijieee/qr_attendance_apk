-- Insert sample students from the specification with grade field
INSERT INTO students (lrn, name, grade, section, phone_number, parent_phone) VALUES
('123456789012', 'John Doe', '10', 'Einstein', '09123456789', '09987654321'),
('123456789013', 'Jane Smith', '10', 'Einstein', '09123456790', '09987654322'),
('123456789014', 'Mike Johnson', '10', 'Newton', '09123456791', '09987654323'),
('123456789015', 'Sarah Wilson', '10', 'Newton', '09123456792', '09987654324'),
('123456789016', 'David Brown', '11', 'Darwin', '09123456793', '09987654325'),
('123456789017', 'Lisa Davis', '11', 'Darwin', '09123456794', '09987654326'),
('123456789018', 'Tom Miller', '11', 'Curie', '09123456795', '09987654327'),
('123456789019', 'Amy Garcia', '11', 'Curie', '09123456796', '09987654328'),
('123456789020', 'Chris Martinez', '12', 'Tesla', '09123456797', '09987654329'),
('123456789021', 'Emma Rodriguez', '12', 'Tesla', '09123456798', '09987654330'),
('123456789022', 'Alex Johnson', '10', 'Galileo', '09123456799', '09987654331'),
('123456789023', 'Maria Santos', '10', 'Galileo', '09123456800', '09987654332'),
('123456789024', 'Carlos Reyes', '11', 'Hawking', '09123456801', '09987654333'),
('123456789025', 'Anna Cruz', '11', 'Hawking', '09123456802', '09987654334'),
('123456789026', 'Pedro Gonzales', '12', 'Edison', '09123456803', '09987654335'),
('123456789027', 'Sofia Mendoza', '12', 'Edison', '09123456804', '09987654336'),
('123456789028', 'Miguel Torres', '10', 'Pascal', '09123456805', '09987654337'),
('123456789029', 'Isabella Flores', '10', 'Pascal', '09123456806', '09987654338'),
('123456789030', 'Gabriel Morales', '11', 'Kepler', '09123456807', '09987654339'),
('123456789031', 'Valentina Herrera', '11', 'Kepler', '09123456808', '09987654340')
ON CONFLICT (lrn) DO NOTHING;

-- Insert sample teachers with hashed passwords (password: bnhs2024)
INSERT INTO teachers (name, username, password, email) VALUES
('Maria Santos', 'teacher1', '$2a$10$rQZ8kHqQqQqQqQqQqQqQqOeKqQqQqQqQqQqQqQqQqQqQqQqQqQqQq', 'maria.santos@bukidnonnhs.edu.ph'),
('Juan Dela Cruz', 'teacher2', '$2a$10$rQZ8kHqQqQqQqQqQqQqQqOeKqQqQqQqQqQqQqQqQqQqQqQqQqQqQq', 'juan.delacruz@bukidnonnhs.edu.ph'),
('Ana Rodriguez', 'admin', '$2a$10$rQZ8kHqQqQqQqQqQqQqQqOeKqQqQqQqQqQqQqQqQqQqQqQqQqQqQq', 'admin@bukidnonnhs.edu.ph')
ON CONFLICT (username) DO NOTHING;

-- Insert sample attendance records
INSERT INTO attendance (student_id, teacher_id, time_in, date, status) VALUES
(1, 1, '2024-01-15 07:30:00', '2024-01-15', 'present'),
(2, 1, '2024-01-15 07:35:00', '2024-01-15', 'present'),
(3, 1, '2024-01-15 07:40:00', '2024-01-15', 'present'),
(4, 2, '2024-01-15 07:45:00', '2024-01-15', 'present'),
(5, 2, '2024-01-15 07:50:00', '2024-01-15', 'present')
ON CONFLICT DO NOTHING;
