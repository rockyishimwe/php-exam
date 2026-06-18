-- Magerwa Vehicle Tracking Management System - Database Schema
-- Created for Magerwa Public Bonded Warehouse, Rwanda

CREATE DATABASE IF NOT EXISTS magerwa_vtms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE magerwa_vtms;

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    national_id VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Clients Table
CREATE TABLE IF NOT EXISTS clients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    national_id VARCHAR(50) NOT NULL UNIQUE,
    telephone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Vehicles Table
CREATE TABLE IF NOT EXISTS vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chassis_number VARCHAR(100) NOT NULL UNIQUE,
    manufacture_company VARCHAR(255) NOT NULL,
    manufacture_year INT NOT NULL,
    price DECIMAL(15,2) NOT NULL,
    model_name VARCHAR(255) NOT NULL,
    client_id INT,
    plate_number VARCHAR(50) UNIQUE,
    status ENUM('available', 'assigned') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
);

-- Insert default admin (password: admin123)
INSERT INTO admins (full_name, email, phone, national_id, password_hash) 
VALUES ('System Administrator', 'admin@magerwa.rw', '0788000000', '1199000000000000', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');