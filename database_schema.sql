-- Elite Wellness Spa Database Schema
-- Supports both email/password and social login authentication

-- =====================================================
-- USERS TABLE (Primary Authentication)
-- =====================================================
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NULL,  -- NULL for social login users
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'staff')),
    business_id VARCHAR(50) NOT NULL,
    permissions JSON,
    active BOOLEAN DEFAULT TRUE,
    auth_provider VARCHAR(50) DEFAULT 'email' CHECK (auth_provider IN ('email', 'google', 'facebook', 'apple', 'email,google', 'email,facebook', 'email,apple')),
    social_id VARCHAR(255) NULL,  -- Provider's unique user ID
    profile_picture_url VARCHAR(500) NULL,
    phone VARCHAR(20) NULL,
    last_login TIMESTAMP NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Ensure either password or social login exists
    CONSTRAINT check_auth_method CHECK (
        (auth_provider = 'email' AND password_hash IS NOT NULL) OR
        (auth_provider != 'email' AND social_id IS NOT NULL) OR
        (auth_provider LIKE 'email,%' AND password_hash IS NOT NULL AND social_id IS NOT NULL)
    ),
    
    -- Index for performance
    INDEX idx_email (email),
    INDEX idx_business_id (business_id),
    INDEX idx_social_id (social_id),
    INDEX idx_active (active)
);

-- =====================================================
-- BUSINESS TABLE
-- =====================================================
CREATE TABLE business (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) DEFAULT 'wellness_spa',
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(255),
    website VARCHAR(255),
    timezone VARCHAR(100) DEFAULT 'America/New_York',
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    subscription_tier VARCHAR(50) DEFAULT 'basic' CHECK (subscription_tier IN ('basic', 'premium', 'enterprise')),
    settings JSON,  -- Business-specific configuration
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================
-- CUSTOMERS TABLE
-- =====================================================
CREATE TABLE customers (
    id VARCHAR(50) PRIMARY KEY,
    business_id VARCHAR(50) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(20),
    address TEXT,
    notes TEXT,
    language_preference VARCHAR(10) DEFAULT 'en',
    marketing_consent BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (business_id) REFERENCES business(id) ON DELETE CASCADE,
    INDEX idx_business_customer (business_id),
    INDEX idx_customer_email (email),
    INDEX idx_customer_phone (phone)
);

-- =====================================================
-- SERVICES TABLE
-- =====================================================
CREATE TABLE services (
    id VARCHAR(50) PRIMARY KEY,
    business_id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    duration_minutes INT NOT NULL DEFAULT 60,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    category VARCHAR(100),
    staff_required INT DEFAULT 1,
    active BOOLEAN DEFAULT TRUE,
    online_booking BOOLEAN DEFAULT TRUE,
    translations JSON,  -- Multi-language support
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (business_id) REFERENCES business(id) ON DELETE CASCADE,
    INDEX idx_business_service (business_id),
    INDEX idx_service_active (active)
);

-- =====================================================
-- APPOINTMENTS TABLE
-- =====================================================
CREATE TABLE appointments (
    id VARCHAR(50) PRIMARY KEY,
    business_id VARCHAR(50) NOT NULL,
    customer_id VARCHAR(50) NOT NULL,
    service_id VARCHAR(50) NOT NULL,
    staff_id VARCHAR(50) NULL,  -- Assigned staff member
    appointment_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show')),
    notes TEXT,
    total_price DECIMAL(10,2),
    payment_status VARCHAR(50) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (business_id) REFERENCES business(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_business_appointment (business_id),
    INDEX idx_appointment_date (appointment_date),
    INDEX idx_customer_appointment (customer_id),
    INDEX idx_staff_appointment (staff_id)
);

-- =====================================================
-- BUSINESS HOURS TABLE
-- =====================================================
CREATE TABLE business_hours (
    id VARCHAR(50) PRIMARY KEY,
    business_id VARCHAR(50) NOT NULL,
    day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),  -- 0=Sunday, 6=Saturday
    open_time TIME NULL,
    close_time TIME NULL,
    is_closed BOOLEAN DEFAULT FALSE,
    break_start_time TIME NULL,
    break_end_time TIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (business_id) REFERENCES business(id) ON DELETE CASCADE,
    UNIQUE KEY unique_business_day (business_id, day_of_week)
);

-- =====================================================
-- BUSINESS PHONES TABLE
-- =====================================================
CREATE TABLE business_phones (
    id VARCHAR(50) PRIMARY KEY,
    business_id VARCHAR(50) NOT NULL,
    admin_id VARCHAR(50) NOT NULL,  -- User who manages this phone
    phone_number VARCHAR(20) NOT NULL,
    phone_type VARCHAR(50) DEFAULT 'business' CHECK (phone_type IN ('personal', 'business', 'emergency')),
    is_primary BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'requested')),
    assigned_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (business_id) REFERENCES business(id) ON DELETE CASCADE,
    FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE,
    
    INDEX idx_business_phone (business_id),
    INDEX idx_admin_phone (admin_id)
);

-- =====================================================
-- CALL HISTORY TABLE (for voice analytics)
-- =====================================================
CREATE TABLE call_history (
    id VARCHAR(50) PRIMARY KEY,
    business_id VARCHAR(50) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    caller_number VARCHAR(20),
    call_type VARCHAR(50) CHECK (call_type IN ('inbound', 'outbound')),
    call_date TIMESTAMP NOT NULL,
    duration_seconds INT DEFAULT 0,
    status VARCHAR(50) CHECK (status IN ('answered', 'missed', 'busy', 'failed')),
    recording_url VARCHAR(500) NULL,
    transcript TEXT NULL,
    sentiment_score DECIMAL(3,2) NULL,  -- -1.00 to 1.00
    customer_id VARCHAR(50) NULL,
    appointment_id VARCHAR(50) NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (business_id) REFERENCES business(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    
    INDEX idx_business_call (business_id),
    INDEX idx_call_date (call_date),
    INDEX idx_caller_number (caller_number)
);

-- =====================================================
-- SESSION STORAGE (for authentication)
-- =====================================================
CREATE TABLE sessions (
    sid VARCHAR(255) PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP NOT NULL,
    
    INDEX idx_session_expire (expire)
);

-- =====================================================
-- PASSWORD RESET TOKENS
-- =====================================================
CREATE TABLE password_reset_tokens (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_user_reset (user_id)
);

-- =====================================================
-- AUDIT LOG (track important changes)
-- =====================================================
CREATE TABLE audit_log (
    id VARCHAR(50) PRIMARY KEY,
    business_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NULL,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(100),
    record_id VARCHAR(50),
    old_values JSON NULL,
    new_values JSON NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (business_id) REFERENCES business(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_audit_business (business_id),
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_date (created_at)
);

-- =====================================================
-- INSERT SAMPLE DATA
-- =====================================================

-- Insert sample business
INSERT INTO business (id, name, type, timezone, status, subscription_tier) VALUES
('1', 'Elite Wellness Spa', 'wellness_spa', 'America/New_York', 'active', 'premium');

-- Insert sample admin user (email/password)
INSERT INTO users (
    id, email, password_hash, first_name, last_name, role, business_id, 
    permissions, auth_provider, active, email_verified
) VALUES (
    'admin_12345',
    'admin@elitewellnessspa.com',
    '$pbkdf2-sha256$29000$N6Y0xhhDiDFGyNl7T4kRQg$4onZP1eOYOLGGDgp8cOkRzPw0HBjUBx6jRDJL.d1234',  -- hashed 'spa123'
    'Sarah',
    'Manager',
    'admin',
    '1',
    '["read", "write", "delete", "manage_staff", "manage_appointments", "manage_business"]',
    'email',
    TRUE,
    TRUE
);

-- Insert sample manager user (Google OAuth)
INSERT INTO users (
    id, email, password_hash, first_name, last_name, role, business_id,
    permissions, auth_provider, social_id, profile_picture_url, active, email_verified
) VALUES (
    'manager_67890',
    'manager@elitewellnessspa.com',
    NULL,  -- No password for Google user
    'John',
    'Smith',
    'manager',
    '1',
    '["read", "write", "manage_appointments", "view_reports"]',
    'google',
    'google_user_123456789',
    'https://lh3.googleusercontent.com/a/default-user',
    TRUE,
    TRUE
);

-- Insert business hours (Monday-Friday 9am-6pm)
INSERT INTO business_hours (id, business_id, day_of_week, open_time, close_time, is_closed) VALUES
('bh_1', '1', 1, '09:00:00', '18:00:00', FALSE),  -- Monday
('bh_2', '1', 2, '09:00:00', '18:00:00', FALSE),  -- Tuesday
('bh_3', '1', 3, '09:00:00', '18:00:00', FALSE),  -- Wednesday
('bh_4', '1', 4, '09:00:00', '18:00:00', FALSE),  -- Thursday
('bh_5', '1', 5, '09:00:00', '18:00:00', FALSE),  -- Friday
('bh_6', '1', 6, '10:00:00', '16:00:00', FALSE),  -- Saturday
('bh_7', '1', 0, NULL, NULL, TRUE);              -- Sunday (closed)

-- Insert sample services
INSERT INTO services (id, business_id, name, description, duration_minutes, price, category, active) VALUES
('service_1', '1', 'Swedish Massage', 'Relaxing full-body massage', 60, 120.00, 'Massage', TRUE),
('service_2', '1', 'Facial Treatment', 'Deep cleansing facial with moisturizer', 90, 150.00, 'Skincare', TRUE),
('service_3', '1', 'Aromatherapy Session', 'Essential oil therapy for relaxation', 45, 80.00, 'Wellness', TRUE);

-- Insert sample customer
INSERT INTO customers (id, business_id, first_name, last_name, email, phone, language_preference, status) VALUES
('customer_1', '1', 'Emma', 'Johnson', 'emma.johnson@email.com', '+1-555-0123', 'en', 'active');

-- =====================================================
-- HELPFUL QUERIES FOR DEVELOPMENT
-- =====================================================

-- Get all users with their authentication method
-- SELECT id, email, first_name, last_name, role, auth_provider, 
--        CASE WHEN password_hash IS NOT NULL THEN 'Has Password' ELSE 'No Password' END as password_status,
--        CASE WHEN social_id IS NOT NULL THEN 'Has Social ID' ELSE 'No Social ID' END as social_status
-- FROM users;

-- Get business with admin users
-- SELECT b.name as business_name, u.first_name, u.last_name, u.email, u.role, u.auth_provider
-- FROM business b
-- JOIN users u ON b.id = u.business_id
-- WHERE u.role IN ('admin', 'manager');

-- Get appointments with customer and service details
-- SELECT a.appointment_date, a.start_time, a.status,
--        c.first_name as customer_name, c.last_name as customer_surname,
--        s.name as service_name, s.duration_minutes, s.price
-- FROM appointments a
-- JOIN customers c ON a.customer_id = c.id
-- JOIN services s ON a.service_id = s.id
-- ORDER BY a.appointment_date DESC;