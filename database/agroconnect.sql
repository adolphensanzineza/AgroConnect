-- CREATE DATABASE
CREATE DATABASE IF NOT EXISTS agroconnect;

USE agroconnect;

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'farmer', 'officer') DEFAULT 'farmer',
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS registration_invites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL,
    role ENUM('admin', 'farmer', 'officer') NOT NULL,
    created_by INT NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_registration_invites_email (email),
    INDEX idx_registration_invites_expires_at (expires_at),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- 2. FARMERS TABLE
CREATE TABLE IF NOT EXISTS farmers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    location VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 3. CROPS TABLE
CREATE TABLE IF NOT EXISTS crops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    crop_name VARCHAR(100) NOT NULL,
    planting_date DATE,
    farm_location VARCHAR(150),
    status VARCHAR(50) DEFAULT 'Growing',
    farmer_id INT,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id)
);

-- 4. ACTIVITIES TABLE
CREATE TABLE IF NOT EXISTS activities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    activity_name VARCHAR(100) NOT NULL,
    activity_date DATE,
    description TEXT,
    farmer_id INT,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id)
);

-- 5. RESOURCES TABLE
CREATE TABLE IF NOT EXISTS resources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resource_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    unit VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. PRODUCTION TABLE
CREATE TABLE IF NOT EXISTS production (
    id INT AUTO_INCREMENT PRIMARY KEY,
    crop_name VARCHAR(100) NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    harvest_date DATE,
    unit VARCHAR(30) DEFAULT 'kg',
    farmer_id INT,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id)
);

-- VERIFY TABLES
SHOW TABLES;