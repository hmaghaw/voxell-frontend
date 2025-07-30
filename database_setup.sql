-- Database setup for Elite Wellness Spa Authentication System
-- Run this to ensure all required tables exist

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS elite_wellness_spa;
USE elite_wellness_spa;

-- Business table
CREATE TABLE IF NOT EXISTS business (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) DEFAULT 'wellness_spa',
    timezone VARCHAR(100) DEFAULT 'America/New_York',
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Users table with support for both email/password and social login
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NULL, -- NULL for social-only users
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    business_id VARCHAR(50) NOT NULL,
    auth_provider VARCHAR(50) DEFAULT 'email', -- 'email', 'google', 'email,google'
    social_id VARCHAR(255) NULL, -- Google user ID
    profile_picture_url TEXT NULL,
    phone VARCHAR(20) NULL,
    permissions JSON NULL,
    active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (business_id) REFERENCES business(id) ON DELETE CASCADE,
    INDEX idx_email (email),
    INDEX idx_business_id (business_id),
    INDEX idx_social_id (social_id)
);

-- Insert default business for testing
INSERT IGNORE INTO business (id, name, type, timezone, status) 
VALUES ('1', 'Elite Wellness Spa', 'wellness_spa', 'America/New_York', 'active');

-- Show tables to verify creation
SHOW TABLES;