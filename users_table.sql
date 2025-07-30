-- Users Table for Elite Wellness Spa Authentication
-- Supports both email/password and Google OAuth authentication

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
    
    -- Indexes for performance
    INDEX idx_email (email),
    INDEX idx_business_id (business_id),
    INDEX idx_social_id (social_id),
    INDEX idx_active (active)
);

-- Business table (required for foreign key)
CREATE TABLE business (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) DEFAULT 'wellness_spa',
    timezone VARCHAR(100) DEFAULT 'America/New_York',
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data
INSERT INTO business (id, name, type, timezone, status) VALUES
('1', 'Elite Wellness Spa', 'wellness_spa', 'America/New_York', 'active');

-- Sample email/password user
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

-- Sample Google OAuth user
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