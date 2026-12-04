-- ==========================================================
-- SMART NETWORK ALERT AND NOTIFICATION SYSTEM
-- Database Schema for MySQL / MariaDB
-- College Mini Project Database Definition
-- ==========================================================

CREATE DATABASE IF NOT EXISTS smart_network_db
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE smart_network_db;

DROP TABLE IF EXISTS alerts;
DROP TABLE IF EXISTS network_events;
DROP TABLE IF EXISTS monitoring_logs;
DROP TABLE IF EXISTS devices;

-- 1. Table: devices
CREATE TABLE devices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45) NOT NULL UNIQUE,
    device_type ENUM('Router', 'Switch', 'Server', 'PC', 'Printer', 'Access Point', 'Firewall', 'CCTV Camera') NOT NULL,
    location VARCHAR(150) NOT NULL,
    status ENUM('ONLINE', 'OFFLINE', 'CHECKING') DEFAULT 'CHECKING',
    latency_ms INT DEFAULT NULL,
    port INT DEFAULT NULL,
    mac_address VARCHAR(20) DEFAULT NULL,
    last_checked DATETIME DEFAULT NULL,
    uptime_percentage DECIMAL(5,2) DEFAULT 100.00,
    total_uptime_seconds INT DEFAULT 0,
    total_downtime_seconds INT DEFAULT 0,
    failure_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_ip (ip_address),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- 2. Table: monitoring_logs
CREATE TABLE monitoring_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL,
    device_name VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    status ENUM('ONLINE', 'OFFLINE', 'CHECKING') NOT NULL,
    latency_ms INT DEFAULT NULL,
    failure_time DATETIME DEFAULT NULL,
    recovery_time DATETIME DEFAULT NULL,
    downtime_seconds INT DEFAULT NULL,
    downtime_formatted VARCHAR(100) DEFAULT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
    INDEX idx_log_device (device_id),
    INDEX idx_log_timestamp (timestamp)
) ENGINE=InnoDB;

-- 3. Table: alerts
CREATE TABLE alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL,
    device_name VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    alert_type ENUM('FAILURE', 'RECOVERY', 'HIGH_LATENCY', 'WARNING') NOT NULL,
    severity ENUM('CRITICAL', 'WARNING', 'RECOVERY', 'INFO') NOT NULL DEFAULT 'CRITICAL',
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    downtime_formatted VARCHAR(100) DEFAULT NULL,
    is_acknowledged BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
    INDEX idx_alert_status (is_acknowledged),
    INDEX idx_alert_time (created_at)
) ENGINE=InnoDB;

-- 4. Table: network_events
CREATE TABLE network_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL,
    device_name VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    event_type ENUM('CONNECTED', 'DISCONNECTED', 'LATENCY_SPIKE', 'DEVICE_ADDED', 'DEVICE_REMOVED') NOT NULL,
    description TEXT NOT NULL,
    latency_ms INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
    INDEX idx_event_device (device_id),
    INDEX idx_event_time (created_at)
) ENGINE=InnoDB;

-- Sample Seed Data
INSERT INTO devices (name, ip_address, device_type, location, status, latency_ms, port, mac_address) VALUES
('Main Router', '192.168.1.1', 'Router', 'Server Room - Rack A1', 'ONLINE', 12, 80, '00:1A:2B:3C:4D:01'),
('Core Switch 24P', '192.168.1.2', 'Switch', 'Server Room - Rack A2', 'ONLINE', 4, 22, '00:1A:2B:3C:4D:02'),
('Primary Database Server', '192.168.1.10', 'Server', 'Data Center - Floor 2', 'ONLINE', 18, 3306, '00:1A:2B:3C:4D:10'),
('Lab Workstation PC-01', '192.168.1.20', 'PC', 'Computer Lab 3 - Desk 12', 'OFFLINE', NULL, 445, '00:1A:2B:3C:4D:20'),
('Office Network Printer', '192.168.1.30', 'Printer', 'Admin Office - Floor 1', 'ONLINE', 25, 9100, '00:1A:2B:3C:4D:30'),
('Campus Wi-Fi AP 04', '192.168.1.15', 'Access Point', 'Library Reading Hall', 'ONLINE', 14, 80, '00:1A:2B:3C:4D:15'),
('Security CCTV Camera 08', '192.168.1.45', 'CCTV Camera', 'Main Campus Gate', 'ONLINE', 31, 554, '00:1A:2B:3C:4D:45'),
('Public DNS Resolver', '8.8.8.8', 'Server', 'Cloud WAN Gateway', 'ONLINE', 22, 53, '52:54:00:12:34:56');

INSERT INTO alerts (device_id, device_name, ip_address, alert_type, severity, title, message, is_acknowledged) VALUES
(4, 'Lab Workstation PC-01', '192.168.1.20', 'FAILURE', 'CRITICAL', '🔴 Network Alert: Device Offline', 'PC-01 cannot be reached via network probe. Status changed to OFFLINE.', FALSE),
(3, 'Primary Database Server', '192.168.1.10', 'RECOVERY', 'RECOVERY', '🟢 Recovery Alert: Link Restored', 'Primary Database Server is back ONLINE. Response time: 18 ms.', TRUE);

INSERT INTO network_events (device_id, device_name, ip_address, event_type, description, latency_ms) VALUES
(4, 'Lab Workstation PC-01', '192.168.1.20', 'DISCONNECTED', 'Host unreachable. ICMP Echo request timeout.', NULL),
(3, 'Primary Database Server', '192.168.1.10', 'CONNECTED', 'Connection re-established. Port 3306 and ICMP responding normally.', 18);
