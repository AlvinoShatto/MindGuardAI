-- ======================================================
-- MindGuard Database Schema
-- ======================================================
-- This script creates the database and all required tables
-- Run this script before starting the Flask application
-- ======================================================

-- Create database (if it doesn't exist)
CREATE DATABASE IF NOT EXISTS mindguard_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE mindguard_db;

-- ======================================================
-- STUDENTS TABLE
-- ======================================================
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ======================================================
-- ADMINS TABLE
-- ======================================================
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ======================================================
-- HIGH RISK CASES TABLE
-- ======================================================
CREATE TABLE IF NOT EXISTS high_risk_cases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    text TEXT NOT NULL,
    mood VARCHAR(50),
    severity ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL DEFAULT 'MEDIUM',
    confidence DECIMAL(5, 3) DEFAULT 0.0,
    source VARCHAR(50) DEFAULT 'ai_model',
    status VARCHAR(50) DEFAULT 'active',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_student_id (student_id),
    INDEX idx_severity (severity),
    INDEX idx_timestamp (timestamp),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ======================================================
-- RESOURCES TABLE
-- ======================================================
CREATE TABLE IF NOT EXISTS resources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    type VARCHAR(50) NOT NULL, -- article, video, worksheet, audio, program, study
    read_time VARCHAR(50),
    url TEXT,
    created_by VARCHAR(100) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ======================================================
-- INSERT DEFAULT ADMIN
-- ======================================================
-- Note: Password hash for "mindguard123" should be set via application
-- This is a placeholder - actual password hashing should be done in the application
-- INSERT INTO admins (username, password_hash, email) 
-- VALUES ('admin', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYTHD5kTt6G', 'admin@mindguard.ai');

-- ======================================================
-- END OF SCHEMA
-- ======================================================

