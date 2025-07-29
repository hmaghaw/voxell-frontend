-- Sample Data for Windsurf Appointment System
-- Based on your provided sample data files

USE appointment_db;

-- Insert businesses
INSERT INTO business (business_id, name, timezone, status) VALUES
(1, 'Luxe Hair Studio', 'America/New_York', 'active'),
(2, 'TechGadgets Inc.', 'America/Los_Angeles', 'active'),
(3, 'Wellness Medical Center', 'America/Chicago', 'active'),
(4, 'IdeationMax', 'America/New_York', 'active'),
(5, 'CodeCraft Solutions', 'America/Chicago', 'active'),
(6, 'Digital Innovators', 'America/Los_Angeles', 'active');

-- Insert business phone numbers
INSERT INTO business_phone (business_phone_id, business_id, business_phone, is_primary) VALUES
(1, 1, '+16473605789', TRUE),
(2, 1, '+12025554321', FALSE),
(3, 2, '+18185559876', TRUE),
(4, 3, '+17735550123', TRUE),
(5, 4, '+12025551034', TRUE),
(6, 5, '+13125556789', TRUE),
(7, 6, '+19185554321', TRUE);

-- Insert business hours
-- Luxe Hair Studio hours (Mon-Fri: 9AM-7PM, Sat: 9AM-5PM, Sun: Closed)
INSERT INTO business_hours (business_hours_id, business_id, day_of_week, open_time, close_time, is_closed) VALUES
(1, 1, 0, '09:00:00', '19:00:00', FALSE),  -- Monday
(2, 1, 1, '09:00:00', '19:00:00', FALSE),  -- Tuesday
(3, 1, 2, '09:00:00', '19:00:00', FALSE),  -- Wednesday
(4, 1, 3, '09:00:00', '19:00:00', FALSE),  -- Thursday
(5, 1, 4, '09:00:00', '19:00:00', FALSE),  -- Friday
(6, 1, 5, '09:00:00', '17:00:00', FALSE),  -- Saturday
(7, 1, 6, NULL, NULL, TRUE),               -- Sunday (closed)

-- TechGadgets hours (Mon-Sat: 10AM-8PM, Sun: 11AM-6PM)
(8, 2, 0, '10:00:00', '20:00:00', FALSE),
(9, 2, 1, '10:00:00', '20:00:00', FALSE),
(10, 2, 2, '10:00:00', '20:00:00', FALSE),
(11, 2, 3, '10:00:00', '20:00:00', FALSE),
(12, 2, 4, '10:00:00', '20:00:00', FALSE),
(13, 2, 5, '10:00:00', '20:00:00', FALSE),
(14, 2, 6, '11:00:00', '18:00:00', FALSE),

-- Medical Center hours (Weekdays: 8AM-6PM, Sat: 9AM-1PM, Sun: Closed)
(15, 3, 0, '08:00:00', '18:00:00', FALSE),
(16, 3, 1, '08:00:00', '18:00:00', FALSE),
(17, 3, 2, '08:00:00', '18:00:00', FALSE),
(18, 3, 3, '08:00:00', '18:00:00', FALSE),
(19, 3, 4, '08:00:00', '18:00:00', FALSE),
(20, 3, 5, '09:00:00', '13:00:00', FALSE),
(21, 3, 6, NULL, NULL, TRUE);

-- Insert services
INSERT INTO service (service_id, business_id, name, description, duration_minutes, price, is_active, buffer_before_minutes, buffer_after_minutes) VALUES
-- Luxe Hair Studio services
(1, 1, 'Women\'s Haircut', 'Haircut and style for women', 90, 75.00, TRUE, 10, 10),
(2, 1, 'Men\'s Haircut', 'Haircut and style for men', 30, 40.00, TRUE, 5, 5),
(3, 1, 'Hair Coloring', 'Full hair coloring service', 180, 150.00, TRUE, 15, 15),
(4, 1, 'Blowout', 'Wash and blow dry', 45, 50.00, TRUE, 5, 5),
(5, 1, 'Beard Trim', 'Beard shaping and trimming', 30, 25.00, TRUE, 5, 5),

-- TechGadgets services
(6, 2, 'Virus Removal', 'Computer virus detection and removal', 120, 99.99, TRUE, 15, 10),
(7, 2, 'Data Recovery', 'Hard drive and file recovery service', 180, 199.99, TRUE, 30, 15),
(8, 2, 'Laptop Tune-up', 'System optimization and cleanup', 90, 79.99, TRUE, 10, 10),

-- Wellness Medical Center services
(9, 3, 'General Check-up', 'Routine health examination', 30, 150.00, TRUE, 15, 5),
(10, 3, 'Vaccination', 'Immunization services', 15, 75.00, TRUE, 10, 5),
(11, 3, 'Allergy Testing', 'Comprehensive allergy panel', 60, 299.00, TRUE, 20, 10),
(12, 3, 'Dermatology Consultation', 'Skin health assessment', 45, 149.99, TRUE, 15, 5),
(13, 3, 'Blood Work', 'Laboratory blood tests', 20, 89.99, TRUE, 10, 5);

-- Insert customers
INSERT INTO customer (customer_id, business_id, customer_phone, first_name, last_name, email, language, is_active) VALUES
-- Luxe Hair Studio customers
(1, 1, '+12025551001', 'John', 'Smith', 'john.smith@example.com', 'en', TRUE),
(2, 1, '+12025551002', 'Sarah', 'Johnson', 'sarah.j@example.com', 'en', TRUE),
(3, 1, '+12025551003', 'Michael', 'Brown', 'michael.b@example.com', 'en', TRUE),

-- TechGadgets customers
(4, 2, '+18185551001', 'David', 'Wilson', 'david.w@example.com', 'en', TRUE),
(5, 2, '+18185551002', 'Emily', 'Davis', 'emily.d@example.com', 'en', TRUE),

-- Medical Center customers
(6, 3, '+17735551001', 'Robert', 'Taylor', 'robert.t@example.com', 'en', TRUE),
(7, 3, '+17735551002', 'Jennifer', 'Anderson', 'jennifer.a@example.com', 'en', TRUE);

-- Insert translations
INSERT INTO translations (translation_id, phrase, language_code, translated_phrase) VALUES
-- Days of the week
(1, 'Monday', 'en', 'Monday'),
(2, 'Tuesday', 'en', 'Tuesday'),
(3, 'Wednesday', 'en', 'Wednesday'),
(4, 'Thursday', 'en', 'Thursday'),
(5, 'Friday', 'en', 'Friday'),
(6, 'Saturday', 'en', 'Saturday'),
(7, 'Sunday', 'en', 'Sunday'),

-- Arabic translations
(8, 'Monday', 'ar', 'الاثنين'),
(9, 'Tuesday', 'ar', 'الثلاثاء'),
(10, 'Wednesday', 'ar', 'الأربعاء'),
(11, 'Thursday', 'ar', 'الخميس'),
(12, 'Friday', 'ar', 'الجمعة'),
(13, 'Saturday', 'ar', 'السبت'),
(14, 'Sunday', 'ar', 'الأحد'),

-- French translations
(15, 'Monday', 'fr', 'Lundi'),
(16, 'Tuesday', 'fr', 'Mardi'),
(17, 'Wednesday', 'fr', 'Mercredi'),
(18, 'Thursday', 'fr', 'Jeudi'),
(19, 'Friday', 'fr', 'Vendredi'),
(20, 'Saturday', 'fr', 'Samedi'),
(21, 'Sunday', 'fr', 'Dimanche'),

-- Chinese translations
(22, 'Monday', 'zh', '星期一'),
(23, 'Tuesday', 'zh', '星期二'),
(24, 'Wednesday', 'zh', '星期三'),
(25, 'Thursday', 'zh', '星期四'),
(26, 'Friday', 'zh', '星期五'),
(27, 'Saturday', 'zh', '星期六'),
(28, 'Sunday', 'zh', '星期日'),

-- Common phrases
(29, 'CURRENT DATE & TIME', 'en', 'Current Date & Time'),
(30, 'CUSTOMER INFORMATION', 'en', 'Customer Information'),
(31, 'BUSINESS INFORMATION', 'en', 'Business Information'),
(32, 'BUSINESS WORKING HOURS', 'en', 'Business Working Hours'),
(33, 'SERVICES', 'en', 'Services'),
(34, 'EXAMPLES OF CONCISE RESPONSES', 'en', 'Examples of Concise Responses'),
(35, 'FUNCTION INSTRUCTIONS', 'en', 'Function Instructions'),

-- Arabic business phrases
(36, 'CURRENT DATE & TIME', 'ar', 'التاريخ والوقت الحالي'),
(37, 'CUSTOMER INFORMATION', 'ar', 'معلومات العميل'),
(38, 'BUSINESS INFORMATION', 'ar', 'معلومات العمل'),
(39, 'BUSINESS WORKING HOURS', 'ar', 'ساعات العمل'),
(40, 'SERVICES', 'ar', 'الخدمات'),

-- French business phrases
(41, 'CURRENT DATE & TIME', 'fr', 'Date et heure actuelles'),
(42, 'CUSTOMER INFORMATION', 'fr', 'Informations client'),
(43, 'BUSINESS INFORMATION', 'fr', 'Informations sur l\'entreprise'),
(44, 'BUSINESS WORKING HOURS', 'fr', 'Heures d\'ouverture'),
(45, 'SERVICES', 'fr', 'Services'),

-- Welcome messages
(46, 'Welcome', 'en', 'Welcome to our business'),
(47, 'Welcome', 'ar', 'مرحبا بكم في عملنا'),
(48, 'Welcome', 'fr', 'Bienvenue dans notre entreprise'),
(49, 'Welcome', 'zh', '欢迎来到我们的业务');

-- Insert sample appointments
INSERT INTO appointment (appointment_id, business_id, customer_id, service_id, start_time, end_time, status, notes, call_transcript) VALUES
(1, 1, 1, 1, '2025-07-30 14:00:00', '2025-07-30 15:30:00', 'confirmed', 'Regular customer, prefers shorter styles',
'Customer: Hi, I\'d like to book a haircut appointment.
Receptionist: Of course! When would you like to come in?
Customer: Tomorrow afternoon if possible.
Receptionist: We have a 2 PM slot available. Would that work?
Customer: Perfect! It\'s John Smith, by the way.
Receptionist: Great John, I have you down for a women\'s haircut at 2 PM tomorrow.
Customer: Actually, sorry - I need a men\'s haircut.
Receptionist: No problem, I\'ll update that. See you tomorrow at 2 PM!'),

(2, 1, 2, 2, '2025-07-31 10:00:00', '2025-07-31 10:30:00', 'scheduled', 'New customer', NULL);