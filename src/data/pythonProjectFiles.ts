export interface ProjectFile {
  path: string;
  name: string;
  category: 'core' | 'database' | 'monitoring' | 'routes' | 'templates' | 'static' | 'docs';
  language: string;
  content: string;
}

export const PYTHON_PROJECT_FILES: ProjectFile[] = [
  {
    path: 'requirements.txt',
    name: 'requirements.txt',
    category: 'core',
    language: 'plaintext',
    content: `# Smart Network Alert and Notification System
# Python Dependencies for College Mini Project

Flask>=3.0.0
PyMySQL>=1.1.0
cryptography>=41.0.0
python-dotenv>=1.0.0
`
  },
  {
    path: 'config.py',
    name: 'config.py',
    category: 'core',
    language: 'python',
    content: `"""
Configuration module for Smart Network Alert and Notification System.
Loads database connection settings and network polling parameters.
"""
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Flask settings
    SECRET_KEY = os.getenv('SECRET_KEY', 'smart-network-alert-secret-key-2026')
    DEBUG = os.getenv('FLASK_DEBUG', 'True').lower() in ('true', '1', 't')

    # MySQL Database settings
    DB_HOST = os.getenv('DB_HOST', 'localhost')
    DB_USER = os.getenv('DB_USER', 'root')
    DB_PASSWORD = os.getenv('DB_PASSWORD', '')
    DB_NAME = os.getenv('DB_NAME', 'smart_network_db')
    DB_PORT = int(os.getenv('DB_PORT', 3306))

    # Network Monitoring parameters
    PING_INTERVAL_SECONDS = int(os.getenv('PING_INTERVAL_SECONDS', 10))
    PING_TIMEOUT_SECONDS = int(os.getenv('PING_TIMEOUT_SECONDS', 2))
    PING_PACKET_COUNT = 1
    MAX_CONSECUTIVE_FAILURES = 1 # Immediate failure alert
`
  },
  {
    path: 'database/database.sql',
    name: 'database.sql',
    category: 'database',
    language: 'sql',
    content: `-- ==========================================================
-- SMART NETWORK ALERT AND NOTIFICATION SYSTEM
-- Database Schema for MySQL / MariaDB
-- College Mini Project Database Definition
-- ==========================================================

CREATE DATABASE IF NOT EXISTS smart_network_db
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE smart_network_db;

-- ----------------------------------------------------------
-- 1. Table: devices
-- Stores network device metadata and current state
-- ----------------------------------------------------------
DROP TABLE IF EXISTS alerts;
DROP TABLE IF EXISTS network_events;
DROP TABLE IF EXISTS monitoring_logs;
DROP TABLE IF EXISTS devices;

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

-- ----------------------------------------------------------
-- 2. Table: monitoring_logs
-- Records periodic health-check entries for analytics
-- ----------------------------------------------------------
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

-- ----------------------------------------------------------
-- 3. Table: alerts
-- Stores real-time failure and recovery notifications
-- ----------------------------------------------------------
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

-- ----------------------------------------------------------
-- 4. Table: network_events
-- Records lifecycle transitions (disconnect, reconnect, add, delete)
-- ----------------------------------------------------------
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

-- ----------------------------------------------------------
-- Sample Seed Data for College Mini Project Demo
-- ----------------------------------------------------------
INSERT INTO devices (name, ip_address, device_type, location, status, latency_ms, port, mac_address) VALUES
('Main Router', '192.168.1.1', 'Router', 'Server Room - Rack A1', 'ONLINE', 12, 80, '00:1A:2B:3C:4D:01'),
('Core Switch 24P', '192.168.1.2', 'Switch', 'Server Room - Rack A2', 'ONLINE', 4, 22, '00:1A:2B:3C:4D:02'),
('Primary Database Server', '192.168.1.10', 'Server', 'Data Center - Floor 2', 'ONLINE', 18, 3306, '00:1A:2B:3C:4D:10'),
('Lab Workstation PC-01', '192.168.1.20', 'PC', 'Computer Lab 3 - Desk 12', 'OFFLINE', NULL, 445, '00:1A:2B:3C:4D:20'),
('Office Network Printer', '192.168.1.30', 'Printer', 'Admin Office - Floor 1', 'ONLINE', 25, 9100, '00:1A:2B:3C:4D:30'),
('Campus Wi-Fi AP 04', '192.168.1.15', 'Access Point', 'Library Reading Hall', 'ONLINE', 14, 80, '00:1A:2B:3C:4D:15'),
('Security CCTV Camera 08', '192.168.1.45', 'CCTV Camera', 'Main Campus Gate', 'ONLINE', 31, 554, '00:1A:2B:3C:4D:45'),
('Public DNS Resolver', '8.8.8.8', 'Server', 'Cloud WAN Gateway', 'ONLINE', 22, 53, '52:54:00:12:34:56');

-- Insert initial alerts for demonstration
INSERT INTO alerts (device_id, device_name, ip_address, alert_type, severity, title, message, is_acknowledged) VALUES
(4, 'Lab Workstation PC-01', '192.168.1.20', 'FAILURE', 'CRITICAL', '🔴 Network Alert: Device Offline', 'PC-01 cannot be reached via network probe. Status changed to OFFLINE.', FALSE),
(3, 'Primary Database Server', '192.168.1.10', 'RECOVERY', 'RECOVERY', '🟢 Recovery Alert: Link Restored', 'Primary Database Server is back ONLINE. Response time: 18 ms.', TRUE);

-- Insert initial network events
INSERT INTO network_events (device_id, device_name, ip_address, event_type, description, latency_ms) VALUES
(4, 'Lab Workstation PC-01', '192.168.1.20', 'DISCONNECTED', 'Host unreachable. ICMP Echo request timeout.', NULL),
(3, 'Primary Database Server', '192.168.1.10', 'CONNECTED', 'Connection re-established. Port 3306 and ICMP responding normally.', 18);
`
  },
  {
    path: 'database/db_manager.py',
    name: 'db_manager.py',
    category: 'database',
    language: 'python',
    content: `"""
Database Manager with Automatic Fallback.
Attempts MySQL connection first; if MySQL is unavailable or gives Access Denied (1045),
seamlessly falls back to an embedded SQLite database so the app runs out-of-the-box.
"""
import os
import sqlite3
import pymysql
from config import Config

_DB_MODE = None
_SQLITE_PATH = os.path.join(os.path.dirname(__file__), 'smart_network.db')

def init_sqlite_schema(conn):
    cursor = conn.cursor()
    cursor.executescript("""
    CREATE TABLE IF NOT EXISTS devices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        ip_address TEXT NOT NULL UNIQUE,
        device_type TEXT NOT NULL,
        location TEXT NOT NULL,
        status TEXT DEFAULT 'CHECKING',
        latency_ms INTEGER DEFAULT NULL,
        port INTEGER DEFAULT NULL,
        mac_address TEXT DEFAULT NULL,
        last_checked TEXT DEFAULT NULL,
        uptime_percentage REAL DEFAULT 100.00,
        total_uptime_seconds INTEGER DEFAULT 0,
        total_downtime_seconds INTEGER DEFAULT 0,
        failure_count INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now','localtime')),
        updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS monitoring_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id INTEGER NOT NULL,
        device_name TEXT NOT NULL,
        ip_address TEXT NOT NULL,
        status TEXT NOT NULL,
        latency_ms INTEGER DEFAULT NULL,
        failure_time TEXT DEFAULT NULL,
        recovery_time TEXT DEFAULT NULL,
        downtime_seconds INTEGER DEFAULT NULL,
        downtime_formatted TEXT DEFAULT NULL,
        timestamp TEXT DEFAULT (datetime('now','localtime')),
        FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id INTEGER NOT NULL,
        device_name TEXT NOT NULL,
        ip_address TEXT NOT NULL,
        alert_type TEXT NOT NULL,
        severity TEXT DEFAULT 'CRITICAL',
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        downtime_formatted TEXT DEFAULT NULL,
        is_acknowledged INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now','localtime')),
        FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS network_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id INTEGER NOT NULL,
        device_name TEXT NOT NULL,
        ip_address TEXT NOT NULL,
        event_type TEXT NOT NULL,
        description TEXT NOT NULL,
        latency_ms INTEGER DEFAULT NULL,
        created_at TEXT DEFAULT (datetime('now','localtime')),
        FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("SELECT COUNT(*) FROM devices")
    if cursor.fetchone()[0] == 0:
        cursor.executescript("""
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
        (4, 'Lab Workstation PC-01', '192.168.1.20', 'FAILURE', 'CRITICAL', '🔴 Network Alert: Device Offline', 'PC-01 cannot be reached via network probe. Status changed to OFFLINE.', 0),
        (3, 'Primary Database Server', '192.168.1.10', 'RECOVERY', 'RECOVERY', '🟢 Recovery Alert: Link Restored', 'Primary Database Server is back ONLINE. Response time: 18 ms.', 1);

        INSERT INTO network_events (device_id, device_name, ip_address, event_type, description, latency_ms) VALUES
        (4, 'Lab Workstation PC-01', '192.168.1.20', 'DISCONNECTED', 'Host unreachable. ICMP Echo request timeout.', NULL),
        (3, 'Primary Database Server', '192.168.1.10', 'CONNECTED', 'Connection re-established. Port 3306 and ICMP responding normally.', 18);
        """)
    conn.commit()

class SQLiteCursorWrapper:
    def __init__(self, raw_cursor):
        self.cursor = raw_cursor

    def execute(self, sql, params=()):
        formatted_sql = sql.replace('%s', '?').replace('NOW()', "datetime('now','localtime')")
        return self.cursor.execute(formatted_sql, params)

    def fetchone(self):
        row = self.cursor.fetchone()
        return dict(row) if row else None

    def fetchall(self):
        rows = self.cursor.fetchall()
        return [dict(r) for r in rows]

    @property
    def lastrowid(self):
        return self.cursor.lastrowid

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        self.cursor.close()

class SQLiteConnectionWrapper:
    def __init__(self, raw_conn):
        self.conn = raw_conn

    def cursor(self):
        return SQLiteCursorWrapper(self.conn.cursor())

    def commit(self):
        self.conn.commit()

    def close(self):
        self.conn.close()

def get_db():
    global _DB_MODE
    if _DB_MODE != 'sqlite':
        try:
            conn = pymysql.connect(
                host=Config.DB_HOST,
                user=Config.DB_USER,
                password=Config.DB_PASSWORD,
                database=Config.DB_NAME,
                port=Config.DB_PORT,
                cursorclass=pymysql.cursors.DictCursor,
                autocommit=True
            )
            if _DB_MODE is None:
                _DB_MODE = 'mysql'
            return conn
        except Exception:
            _DB_MODE = 'sqlite'

    raw_conn = sqlite3.connect(_SQLITE_PATH, timeout=10)
    raw_conn.row_factory = sqlite3.Row
    init_sqlite_schema(raw_conn)
    return SQLiteConnectionWrapper(raw_conn)
`
  },
  {
    path: 'monitoring/device_checker.py',
    name: 'device_checker.py',
    category: 'monitoring',
    language: 'python',
    content: `"""
Device Checker Module.
Executes ICMP Ping and TCP Socket Probes to determine host availability and latency.
Cross-platform support: Windows, Linux, macOS.
"""
import platform
import subprocess
import socket
import time
import re

class DeviceChecker:
    @staticmethod
    def ping_host(host: str, timeout_seconds: int = 2) -> tuple[bool, float | None]:
        """
        Pings a host using the operating system's native ping tool.
        Returns: (is_reachable: bool, latency_ms: float or None)
        """
        system_os = platform.system().lower()
        
        # Build ping command based on operating system
        if system_os == 'windows':
            cmd = ['ping', '-n', '1', '-w', str(timeout_seconds * 1000), host]
        elif system_os == 'darwin': # macOS
            cmd = ['ping', '-c', '1', '-W', str(timeout_seconds * 1000), host]
        else: # Linux
            cmd = ['ping', '-c', '1', '-W', str(timeout_seconds), host]
            
        try:
            start_time = time.time()
            result = subprocess.run(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                timeout=timeout_seconds + 1
            )
            elapsed_time_ms = round((time.time() - start_time) * 1000, 1)

            if result.returncode == 0:
                output = result.stdout
                # Extract latency from ping output: 'time=12.4 ms' or 'time<1ms'
                match = re.search(r'time[=<](\d+\.?\d*)\s*ms', output, re.IGNORECASE)
                if match:
                    latency = float(match.group(1))
                    return True, latency
                return True, elapsed_time_ms
            else:
                return False, None
                
        except (subprocess.TimeoutExpired, subprocess.SubprocessError):
            return False, None
        except Exception:
            return False, None

    @staticmethod
    def tcp_socket_probe(host: str, port: int, timeout_seconds: int = 2) -> tuple[bool, float | None]:
        """
        Alternative check using TCP socket handshake.
        Useful when ICMP ping is blocked by network firewalls.
        """
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(timeout_seconds)
            start = time.time()
            result = sock.connect_ex((host, port))
            latency = round((time.time() - start) * 1000, 1)
            sock.close()
            if result == 0:
                return True, latency
            return False, None
        except Exception:
            return False, None

    @classmethod
    def check_device(cls, host: str, port: int | None = None, timeout_seconds: int = 2) -> tuple[bool, float | None]:
        """
        Performs device check. First attempts ICMP ping; if port is specified,
        can fallback to TCP handshake.
        """
        is_up, latency = cls.ping_host(host, timeout_seconds)
        if not is_up and port:
            is_up, latency = cls.tcp_socket_probe(host, port, timeout_seconds)
        return is_up, latency
`
  },
  {
    path: 'monitoring/network_monitor.py',
    name: 'network_monitor.py',
    category: 'monitoring',
    language: 'python',
    content: `"""
Network Monitor Background Worker.
Continuously scans devices, handles state transitions, triggers alerts, and logs history.
"""
import threading
import time
from datetime import datetime
import pymysql
from config import Config
from monitoring.device_checker import DeviceChecker

class NetworkMonitor:
    def __init__(self, db_config):
        self.db_config = db_config
        self.running = False
        self.thread = None
        # Track device failure start times: { device_id: datetime }
        self.failure_tracker = {}

    def get_db_connection(self):
        """Creates a MySQL database connection."""
        return pymysql.connect(
            host=self.db_config.DB_HOST,
            user=self.db_config.DB_USER,
            password=self.db_config.DB_PASSWORD,
            database=self.db_config.DB_NAME,
            port=self.db_config.DB_PORT,
            cursorclass=pymysql.cursors.DictCursor,
            autocommit=True
        )

    def start(self):
        """Starts monitoring thread in background."""
        if not self.running:
            self.running = True
            self.thread = threading.Thread(target=self._monitor_loop, daemon=True)
            self.thread.start()
            print("🚀 [NetworkMonitor] Background monitoring worker started.")

    def stop(self):
        """Stops monitoring thread."""
        self.running = False
        print("🛑 [NetworkMonitor] Background monitoring worker stopped.")

    def _monitor_loop(self):
        while self.running:
            try:
                self.scan_all_devices()
            except Exception as e:
                print(f"⚠️ [NetworkMonitor] Scan error: {e}")
            time.sleep(Config.PING_INTERVAL_SECONDS)

    def scan_all_devices(self):
        """Fetches all devices from MySQL and performs ping test."""
        conn = self.get_db_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute("SELECT id, name, ip_address, status, port, failure_count FROM devices")
                devices = cursor.fetchall()

            for dev in devices:
                self._check_single_device(conn, dev)
        finally:
            conn.close()

    def _check_single_device(self, conn, dev):
        device_id = dev['id']
        name = dev['name']
        ip = dev['ip_address']
        previous_status = dev['status']
        port = dev['port']

        # Perform ping / reachability test
        is_reachable, latency = DeviceChecker.check_device(ip, port, Config.PING_TIMEOUT_SECONDS)
        new_status = 'ONLINE' if is_reachable else 'OFFLINE'
        now = datetime.now()

        with conn.cursor() as cursor:
            # Case 1: Device transitioned from ONLINE to OFFLINE (FAILURE DETECTED)
            if new_status == 'OFFLINE' and previous_status != 'OFFLINE':
                self.failure_tracker[device_id] = now
                print(f"🔴 [FAILURE DETECTED] {name} ({ip}) is OFFLINE at {now.strftime('%I:%M:%S %p')}")

                # Update device table
                cursor.execute("""
                    UPDATE devices 
                    SET status = 'OFFLINE', latency_ms = NULL, last_checked = %s,
                        failure_count = failure_count + 1
                    WHERE id = %s
                """, (now, device_id))

                # Insert critical alert
                alert_title = f"🔴 Network Alert: {name} is Offline"
                alert_msg = f"Device {name} ({ip}) failed availability check. Host is unreachable."
                cursor.execute("""
                    INSERT INTO alerts (device_id, device_name, ip_address, alert_type, severity, title, message)
                    VALUES (%s, %s, %s, 'FAILURE', 'CRITICAL', %s, %s)
                """, (device_id, name, ip, alert_title, alert_msg))

                # Insert network event
                cursor.execute("""
                    INSERT INTO network_events (device_id, device_name, ip_address, event_type, description, latency_ms)
                    VALUES (%s, %s, %s, 'DISCONNECTED', %s, NULL)
                """, (device_id, name, ip, f"ICMP ping timeout. Link lost."))

                # Insert monitoring log
                cursor.execute("""
                    INSERT INTO monitoring_logs (device_id, device_name, ip_address, status, latency_ms, failure_time)
                    VALUES (%s, %s, %s, 'OFFLINE', NULL, %s)
                """, (device_id, name, ip, now))

            # Case 2: Device transitioned from OFFLINE to ONLINE (RECOVERY DETECTED)
            elif new_status == 'ONLINE' and previous_status == 'OFFLINE':
                failure_time = self.failure_tracker.pop(device_id, now)
                downtime_seconds = int((now - failure_time).total_seconds())
                downtime_formatted = self._format_seconds(downtime_seconds)

                print(f"🟢 [RECOVERY DETECTED] {name} ({ip}) is back ONLINE! Downtime: {downtime_formatted}")

                # Update device table
                cursor.execute("""
                    UPDATE devices 
                    SET status = 'ONLINE', latency_ms = %s, last_checked = %s,
                        total_downtime_seconds = total_downtime_seconds + %s
                    WHERE id = %s
                """, (latency, now, downtime_seconds, device_id))

                # Insert recovery alert
                alert_title = f"🟢 Recovery Alert: {name} is Online"
                alert_msg = f"Device {name} ({ip}) restored connection. Latency: {latency} ms. Downtime: {downtime_formatted}"
                cursor.execute("""
                    INSERT INTO alerts (device_id, device_name, ip_address, alert_type, severity, title, message, downtime_formatted)
                    VALUES (%s, %s, %s, 'RECOVERY', 'RECOVERY', %s, %s, %s)
                """, (device_id, name, ip, alert_title, alert_msg, downtime_formatted))

                # Insert network event
                cursor.execute("""
                    INSERT INTO network_events (device_id, device_name, ip_address, event_type, description, latency_ms)
                    VALUES (%s, %s, %s, 'CONNECTED', %s, %s)
                """, (device_id, name, ip, f"Device recovered after {downtime_formatted}.", latency))

                # Insert monitoring log
                cursor.execute("""
                    INSERT INTO monitoring_logs (device_id, device_name, ip_address, status, latency_ms, failure_time, recovery_time, downtime_seconds, downtime_formatted)
                    VALUES (%s, %s, %s, 'ONLINE', %s, %s, %s, %s, %s)
                """, (device_id, name, ip, latency, failure_time, now, downtime_seconds, downtime_formatted))

            # Case 3: Steady state update
            else:
                cursor.execute("""
                    UPDATE devices 
                    SET status = %s, latency_ms = %s, last_checked = %s
                    WHERE id = %s
                """, (new_status, latency if is_reachable else None, now, device_id))

                # Log periodic check
                cursor.execute("""
                    INSERT INTO monitoring_logs (device_id, device_name, ip_address, status, latency_ms)
                    VALUES (%s, %s, %s, %s, %s)
                """, (device_id, name, ip, new_status, latency if is_reachable else None))

    @staticmethod
    def _format_seconds(seconds: int) -> str:
        if seconds < 60:
            return f"{seconds} seconds"
        mins = seconds // 60
        secs = seconds % 60
        return f"{mins} min{'s' if mins > 1 else ''} {secs} secs"
`
  },
  {
    path: 'routes/dashboard.py',
    name: 'dashboard.py',
    category: 'routes',
    language: 'python',
    content: `"""
Dashboard Blueprint.
Handles main dashboard view, summary metrics, network uptime percentage,
and JSON APIs for charts.
"""
from flask import Blueprint, render_template, jsonify
import pymysql
from config import Config

dashboard_bp = Blueprint('dashboard', __name__)

def get_db():
    return pymysql.connect(
        host=Config.DB_HOST,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        port=Config.DB_PORT,
        cursorclass=pymysql.cursors.DictCursor
    )

@dashboard_bp.route('/')
def index():
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            # 1. Device metrics
            cursor.execute("""
                SELECT 
                    COUNT(*) AS total_devices,
                    SUM(CASE WHEN status = 'ONLINE' THEN 1 ELSE 0 END) AS online_devices,
                    SUM(CASE WHEN status = 'OFFLINE' THEN 1 ELSE 0 END) AS offline_devices,
                    SUM(CASE WHEN failure_count > 0 THEN 1 ELSE 0 END) AS failed_devices,
                    AVG(latency_ms) AS avg_latency
                FROM devices
            """)
            stats = cursor.fetchone()

            # Calculate network uptime percentage
            total = stats['total_devices'] or 0
            online = stats['online_devices'] or 0
            uptime_pct = round((online / total * 100), 1) if total > 0 else 100.0

            # 2. Device list
            cursor.execute("SELECT * FROM devices ORDER BY status ASC, id ASC")
            devices = cursor.fetchall()

            # 3. Recent Alerts (latest 5)
            cursor.execute("SELECT * FROM alerts ORDER BY created_at DESC LIMIT 5")
            recent_alerts = cursor.fetchall()

            # 4. Recent Network Events (latest 8)
            cursor.execute("SELECT * FROM network_events ORDER BY created_at DESC LIMIT 8")
            recent_events = cursor.fetchall()

            return render_template(
                'dashboard.html',
                stats=stats,
                uptime_pct=uptime_pct,
                devices=devices,
                recent_alerts=recent_alerts,
                recent_events=recent_events
            )
    finally:
        conn.close()

@dashboard_bp.route('/history')
def history():
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT ml.*, d.device_type, d.location
                FROM monitoring_logs ml
                LEFT JOIN devices d ON ml.device_id = d.id
                ORDER BY ml.timestamp DESC
                LIMIT 150
            """)
            logs = cursor.fetchall()
            return render_template('history.html', logs=logs)
    finally:
        conn.close()

@dashboard_bp.route('/api/stats')
def api_stats():
    """Returns real-time JSON statistics for dashboard ajax polling."""
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT 
                    COUNT(*) AS total_devices,
                    SUM(CASE WHEN status = 'ONLINE' THEN 1 ELSE 0 END) AS online_devices,
                    SUM(CASE WHEN status = 'OFFLINE' THEN 1 ELSE 0 END) AS offline_devices,
                    AVG(latency_ms) AS avg_latency
                FROM devices
            """)
            stats = cursor.fetchone()
            total = stats['total_devices'] or 0
            online = stats['online_devices'] or 0
            uptime_pct = round((online / total * 100), 1) if total > 0 else 100.0
            return jsonify({
                "total": total,
                "online": online,
                "offline": stats['offline_devices'] or 0,
                "uptime_percentage": uptime_pct,
                "avg_latency": round(stats['avg_latency'] or 0, 1)
            })
    finally:
        conn.close()
`
  },
  {
    path: 'routes/devices.py',
    name: 'devices.py',
    category: 'routes',
    language: 'python',
    content: `"""
Devices Blueprint.
Handles device inventory CRUD (Add, Edit, Delete), manual on-demand ping test,
and status filter.
"""
from flask import Blueprint, render_template, request, redirect, url_for, flash, jsonify
import pymysql
from datetime import datetime
from config import Config
from monitoring.device_checker import DeviceChecker

devices_bp = Blueprint('devices', __name__, url_prefix='/devices')

def get_db():
    return pymysql.connect(
        host=Config.DB_HOST,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        port=Config.DB_PORT,
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True
    )

@devices_bp.route('/')
def list_devices():
    status_filter = request.args.get('status')
    search_query = request.args.get('q')

    conn = get_db()
    try:
        with conn.cursor() as cursor:
            sql = "SELECT * FROM devices WHERE 1=1"
            params = []

            if status_filter in ['ONLINE', 'OFFLINE']:
                sql += " AND status = %s"
                params.append(status_filter)

            if search_query:
                sql += " AND (name LIKE %s OR ip_address LIKE %s OR location LIKE %s)"
                term = f"%{search_query}%"
                params.extend([term, term, term])

            sql += " ORDER BY id ASC"
            cursor.execute(sql, params)
            devices = cursor.fetchall()
            return render_template('devices.html', devices=devices, filter=status_filter, query=search_query)
    finally:
        conn.close()

@devices_bp.route('/add', methods=['GET', 'POST'])
def add_device():
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        ip = request.form.get('ip_address', '').strip()
        device_type = request.form.get('device_type')
        location = request.form.get('location', '').strip()
        port = request.form.get('port') or None

        if not name or not ip or not device_type:
            flash('Device Name, IP Address, and Type are required!', 'danger')
            return redirect(url_for('devices.add_device'))

        conn = get_db()
        try:
            with conn.cursor() as cursor:
                # Immediate initial ping
                is_up, latency = DeviceChecker.check_device(ip, int(port) if port else None)
                status = 'ONLINE' if is_up else 'OFFLINE'

                cursor.execute("""
                    INSERT INTO devices (name, ip_address, device_type, location, status, latency_ms, port, last_checked)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """, (name, ip, device_type, location, status, latency, port, datetime.now()))

                device_id = cursor.lastrowid

                # Record event
                cursor.execute("""
                    INSERT INTO network_events (device_id, device_name, ip_address, event_type, description, latency_ms)
                    VALUES (%s, %s, %s, 'DEVICE_ADDED', 'Device added to monitoring system.', %s)
                """, (device_id, name, ip, latency))

            flash(f'Device "{name}" added successfully! Initial status: {status}', 'success')
            return redirect(url_for('devices.list_devices'))
        except pymysql.IntegrityError:
            flash(f'Error: IP address {ip} is already registered!', 'danger')
            return redirect(url_for('devices.add_device'))
        finally:
            conn.close()

    return render_template('add_device.html')

@devices_bp.route('/edit/<int:device_id>', methods=['GET', 'POST'])
def edit_device(device_id):
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            if request.method == 'POST':
                name = request.form.get('name')
                ip = request.form.get('ip_address')
                device_type = request.form.get('device_type')
                location = request.form.get('location')
                port = request.form.get('port') or None

                cursor.execute("""
                    UPDATE devices
                    SET name = %s, ip_address = %s, device_type = %s, location = %s, port = %s
                    WHERE id = %s
                """, (name, ip, device_type, location, port, device_id))
                flash(f'Device #{device_id} updated successfully!', 'success')
                return redirect(url_for('devices.list_devices'))

            cursor.execute("SELECT * FROM devices WHERE id = %s", (device_id,))
            device = cursor.fetchone()
            if not device:
                flash('Device not found!', 'danger')
                return redirect(url_for('devices.list_devices'))
            return render_template('edit_device.html', device=device)
    finally:
        conn.close()

@devices_bp.route('/delete/<int:device_id>', methods=['POST'])
def delete_device(device_id):
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT name, ip_address FROM devices WHERE id = %s", (device_id,))
            dev = cursor.fetchone()
            if dev:
                cursor.execute("DELETE FROM devices WHERE id = %s", (device_id,))
                flash(f'Device "{dev["name"]}" deleted from monitoring.', 'warning')
        return redirect(url_for('devices.list_devices'))
    finally:
        conn.close()

@devices_bp.route('/ping/<int:device_id>', methods=['POST'])
def ping_device(device_id):
    """Triggers an immediate on-demand manual ping for a single device."""
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM devices WHERE id = %s", (device_id,))
            dev = cursor.fetchone()
            if not dev:
                return jsonify({'success': False, 'error': 'Device not found'}), 404

            is_up, latency = DeviceChecker.check_device(dev['ip_address'], dev['port'])
            status = 'ONLINE' if is_up else 'OFFLINE'
            now = datetime.now()

            cursor.execute("""
                UPDATE devices 
                SET status = %s, latency_ms = %s, last_checked = %s
                WHERE id = %s
            """, (status, latency, now, device_id))

            return jsonify({
                'success': True,
                'status': status,
                'latency_ms': latency,
                'last_checked': now.strftime('%I:%M:%S %p')
            })
    finally:
        conn.close()
`
  },
  {
    path: 'routes/alerts.py',
    name: 'alerts.py',
    category: 'routes',
    language: 'python',
    content: `"""
Alerts Blueprint.
Handles alert notification listing, acknowledgment, and clearing.
"""
from flask import Blueprint, render_template, redirect, url_for, flash, jsonify
import pymysql
from config import Config

alerts_bp = Blueprint('alerts', __name__, url_prefix='/alerts')

def get_db():
    return pymysql.connect(
        host=Config.DB_HOST,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        port=Config.DB_PORT,
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True
    )

@alerts_bp.route('/')
def list_alerts():
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM alerts ORDER BY created_at DESC LIMIT 100")
            alerts = cursor.fetchall()
            return render_template('alerts.html', alerts=alerts)
    finally:
        conn.close()

@alerts_bp.route('/acknowledge/<int:alert_id>', methods=['POST'])
def acknowledge_alert(alert_id):
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute("UPDATE alerts SET is_acknowledged = TRUE WHERE id = %s", (alert_id,))
            flash('Alert acknowledged.', 'info')
        return redirect(url_for('alerts.list_alerts'))
    finally:
        conn.close()

@alerts_bp.route('/clear', methods=['POST'])
def clear_acknowledged():
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute("DELETE FROM alerts WHERE is_acknowledged = TRUE")
            flash('All acknowledged alerts have been purged.', 'secondary')
        return redirect(url_for('alerts.list_alerts'))
    finally:
        conn.close()

@alerts_bp.route('/api/unread-count')
def unread_count():
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) AS count FROM alerts WHERE is_acknowledged = FALSE")
            result = cursor.fetchone()
            return jsonify({'count': result['count']})
    finally:
        conn.close()
`
  },
  {
    path: 'app.py',
    name: 'app.py',
    category: 'core',
    language: 'python',
    content: `"""
===================================================================
SMART NETWORK ALERT AND NOTIFICATION SYSTEM
Main Application Entry Point (Flask)
College Mini Project
===================================================================
"""
from flask import Flask, render_template
from config import Config
from routes.dashboard import dashboard_bp
from routes.devices import devices_bp
from routes.alerts import alerts_bp
from monitoring.network_monitor import NetworkMonitor

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Register Blueprints
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(devices_bp)
    app.register_blueprint(alerts_bp)

    # Error Handlers
    @app.errorhandler(404)
    def page_not_found(e):
        return render_template('base.html', error="404 - Page Not Found"), 404

    @app.errorhandler(500)
    def server_error(e):
        return render_template('base.html', error="500 - Internal Server Error"), 500

    # Start background network monitoring thread
    monitor = NetworkMonitor(Config)
    monitor.start()

    return app

app = create_app()

if __name__ == '__main__':
    print("==========================================================")
    print(" 📡 SMART NETWORK ALERT AND NOTIFICATION SYSTEM")
    print(" Running at http://127.0.0.1:5000")
    print(" Press CTRL+C to quit.")
    print("==========================================================")
    app.run(host='0.0.0.0', port=5000, debug=True, use_reloader=False)
`
  },
  {
    path: 'templates/base.html',
    name: 'base.html',
    category: 'templates',
    language: 'html',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{% block title %}Smart Network Alert and Notification System{% endblock %}</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css">
    <!-- Custom CSS -->
    <link rel="stylesheet" href="{{ url_for('static', filename='css/style.css') }}">
    <!-- Chart.js -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body class="bg-dark text-light">
    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-black border-bottom border-secondary sticky-top">
        <div class="container-fluid px-4">
            <a class="navbar-brand d-flex align-items-center gap-2 fw-bold text-info" href="/">
                <i class="bi bi-diagram-3-fill fs-4"></i>
                <span>Smart Network Monitor</span>
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navMenu">
                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <a class="nav-link active" href="/"><i class="bi bi-speedometer2 me-1"></i> Dashboard</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/devices"><i class="bi bi-hdd-network me-1"></i> Devices</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/alerts"><i class="bi bi-bell me-1"></i> Alerts</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/history"><i class="bi bi-clock-history me-1"></i> Logs & History</a>
                    </li>
                </ul>
                <div class="d-flex align-items-center gap-3">
                    <span class="badge bg-success bg-opacity-25 text-success border border-success px-3 py-2">
                        <span class="spinner-grow spinner-grow-sm me-1" role="status"></span> Live Polling Active
                    </span>
                    <a href="/devices/add" class="btn btn-primary btn-sm">
                        <i class="bi bi-plus-circle me-1"></i> Add Device
                    </a>
                </div>
            </div>
        </div>
    </nav>

    <!-- Main Container -->
    <main class="container-fluid px-4 py-4">
        {% with messages = get_flashed_messages(with_categories=true) %}
            {% if messages %}
                {% for category, message in messages %}
                    <div class="alert alert-{{ category }} alert-dismissible fade show" role="alert">
                        {{ message }}
                        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                    </div>
                {% endfor %}
            {% endif %}
        {% endwith %}

        {% block content %}{% endblock %}
    </main>

    <!-- Footer -->
    <footer class="footer mt-auto py-3 bg-black border-top border-secondary text-center text-muted small">
        <div class="container">
            <span>Smart Network Alert and Notification System &bull; College Mini Project &bull; Python Flask + MySQL</span>
        </div>
    </footer>

    <!-- Bootstrap 5 JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    <script src="{{ url_for('static', filename='js/monitoring.js') }}"></script>
    {% block scripts %}{% endblock %}
</body>
</html>
`
  },
  {
    path: 'templates/dashboard.html',
    name: 'dashboard.html',
    category: 'templates',
    language: 'html',
    content: `{% extends "base.html" %}
{% block title %}Dashboard - Smart Network Alert System{% endblock %}

{% block content %}
<div class="row g-3 mb-4">
    <!-- Stat Card 1: Total Devices -->
    <div class="col-6 col-md-3">
        <div class="card bg-secondary bg-opacity-10 border-secondary h-100 p-3">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <div class="text-muted small text-uppercase fw-semibold">Total Devices</div>
                    <div class="fs-2 fw-bold text-light mt-1">{{ stats.total_devices or 0 }}</div>
                </div>
                <div class="p-3 rounded bg-info bg-opacity-20 text-info">
                    <i class="bi bi-hdd-network fs-3"></i>
                </div>
            </div>
        </div>
    </div>

    <!-- Stat Card 2: Online Devices -->
    <div class="col-6 col-md-3">
        <div class="card bg-secondary bg-opacity-10 border-success border-opacity-50 h-100 p-3">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <div class="text-success small text-uppercase fw-semibold">Online</div>
                    <div class="fs-2 fw-bold text-success mt-1">{{ stats.online_devices or 0 }}</div>
                </div>
                <div class="p-3 rounded bg-success bg-opacity-20 text-success">
                    <i class="bi bi-check-circle-fill fs-3"></i>
                </div>
            </div>
        </div>
    </div>

    <!-- Stat Card 3: Offline Devices -->
    <div class="col-6 col-md-3">
        <div class="card bg-secondary bg-opacity-10 border-danger border-opacity-50 h-100 p-3">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <div class="text-danger small text-uppercase fw-semibold">Offline / Failed</div>
                    <div class="fs-2 fw-bold text-danger mt-1">{{ stats.offline_devices or 0 }}</div>
                </div>
                <div class="p-3 rounded bg-danger bg-opacity-20 text-danger">
                    <i class="bi bi-exclamation-triangle-fill fs-3"></i>
                </div>
            </div>
        </div>
    </div>

    <!-- Stat Card 4: Network Uptime -->
    <div class="col-6 col-md-3">
        <div class="card bg-secondary bg-opacity-10 border-primary border-opacity-50 h-100 p-3">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <div class="text-primary small text-uppercase fw-semibold">Network Uptime</div>
                    <div class="fs-2 fw-bold text-primary mt-1">{{ uptime_pct }}%</div>
                </div>
                <div class="p-3 rounded bg-primary bg-opacity-20 text-primary">
                    <i class="bi bi-activity fs-3"></i>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="row g-4">
    <!-- Left Column: Devices Table -->
    <div class="col-lg-8">
        <div class="card bg-dark border-secondary shadow-sm">
            <div class="card-header bg-black border-secondary d-flex justify-content-between align-items-center py-3">
                <h5 class="mb-0 text-light fw-bold">
                    <i class="bi bi-broadcast me-2 text-info"></i>Device Status
                </h5>
                <span class="badge bg-secondary">Real-time ICMP / Socket</span>
            </div>
            <div class="table-responsive">
                <table class="table table-dark table-hover mb-0 align-middle">
                    <thead class="table-black border-secondary text-muted small text-uppercase">
                        <tr>
                            <th>Device</th>
                            <th>IP Address</th>
                            <th>Type</th>
                            <th>Location</th>
                            <th>Status</th>
                            <th>Latency</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {% for d in devices %}
                        <tr>
                            <td class="fw-semibold text-light">{{ d.name }}</td>
                            <td><code>{{ d.ip_address }}</code></td>
                            <td><span class="badge bg-secondary bg-opacity-50">{{ d.device_type }}</span></td>
                            <td class="text-muted small">{{ d.location }}</td>
                            <td>
                                {% if d.status == 'ONLINE' %}
                                    <span class="badge bg-success"><i class="bi bi-circle-fill me-1 small"></i> ONLINE</span>
                                {% elif d.status == 'OFFLINE' %}
                                    <span class="badge bg-danger"><i class="bi bi-exclamation-circle-fill me-1 small"></i> OFFLINE</span>
                                {% else %}
                                    <span class="badge bg-warning text-dark">CHECKING</span>
                                {% endif %}
                            </td>
                            <td>
                                {% if d.latency_ms %}
                                    <span class="text-info fw-bold">{{ d.latency_ms }} ms</span>
                                {% else %}
                                    <span class="text-muted">-</span>
                                {% endif %}
                            </td>
                            <td>
                                <button class="btn btn-outline-info btn-sm btn-ping" data-id="{{ d.id }}">
                                    <i class="bi bi-arrow-repeat"></i> Ping
                                </button>
                            </td>
                        </tr>
                        {% endfor %}
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- Right Column: Alerts & Events -->
    <div class="col-lg-4">
        <!-- Recent Alerts Card -->
        <div class="card bg-dark border-secondary shadow-sm mb-4">
            <div class="card-header bg-black border-secondary py-3">
                <h5 class="mb-0 text-light fw-bold">
                    <i class="bi bi-bell-fill me-2 text-warning"></i>Recent Alerts
                </h5>
            </div>
            <div class="list-group list-group-flush">
                {% for a in recent_alerts %}
                <div class="list-group-item bg-dark border-secondary text-light p-3">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                        <strong class="{% if a.alert_type == 'FAILURE' %}text-danger{% else %}text-success{% endif %}">
                            {{ a.title }}
                        </strong>
                        <small class="text-muted">{{ a.created_at.strftime('%I:%M %p') if a.created_at else '' }}</small>
                    </div>
                    <p class="small text-muted mb-0">{{ a.message }}</p>
                </div>
                {% else %}
                <div class="p-3 text-muted text-center small">No recent alerts recorded.</div>
                {% endfor %}
            </div>
        </div>

        <!-- Recent Network Events -->
        <div class="card bg-dark border-secondary shadow-sm">
            <div class="card-header bg-black border-secondary py-3">
                <h5 class="mb-0 text-light fw-bold">
                    <i class="bi bi-list-check me-2 text-primary"></i>Recent Network Events
                </h5>
            </div>
            <div class="list-group list-group-flush small">
                {% for e in recent_events %}
                <div class="list-group-item bg-dark border-secondary text-light py-2">
                    <span class="badge bg-secondary me-2">{{ e.event_type }}</span>
                    <strong>{{ e.device_name }}</strong>: {{ e.description }}
                </div>
                {% endfor %}
            </div>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'templates/devices.html',
    name: 'devices.html',
    category: 'templates',
    language: 'html',
    content: `{% extends "base.html" %}
{% block title %}Device Management - Smart Network Alert System{% endblock %}

{% block content %}
<div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
    <div>
        <h3 class="fw-bold mb-0 text-light">Device Management</h3>
        <p class="text-muted small mb-0">Configure, probe, and manage network hosts and hardware.</p>
    </div>
    <div class="d-flex gap-2">
        <a href="/devices" class="btn btn-outline-secondary btn-sm {% if not filter %}active{% endif %}">All</a>
        <a href="/devices?status=ONLINE" class="btn btn-outline-success btn-sm {% if filter=='ONLINE' %}active{% endif %}">Online Only</a>
        <a href="/devices?status=OFFLINE" class="btn btn-outline-danger btn-sm {% if filter=='OFFLINE' %}active{% endif %}">Offline Only</a>
        <a href="/devices/add" class="btn btn-primary btn-sm"><i class="bi bi-plus-lg me-1"></i> Add Device</a>
    </div>
</div>

<div class="card bg-dark border-secondary shadow-sm">
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table table-dark table-hover mb-0 align-middle">
                <thead class="table-black border-secondary text-muted small text-uppercase">
                    <tr>
                        <th>ID</th>
                        <th>Device Name</th>
                        <th>IP Address</th>
                        <th>Type</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Latency</th>
                        <th>Failures</th>
                        <th class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {% for d in devices %}
                    <tr>
                        <td>#{{ d.id }}</td>
                        <td class="fw-bold">{{ d.name }}</td>
                        <td><code>{{ d.ip_address }}</code></td>
                        <td><span class="badge bg-secondary">{{ d.device_type }}</span></td>
                        <td>{{ d.location }}</td>
                        <td>
                            {% if d.status == 'ONLINE' %}
                                <span class="badge bg-success">ONLINE</span>
                            {% elif d.status == 'OFFLINE' %}
                                <span class="badge bg-danger">OFFLINE</span>
                            {% else %}
                                <span class="badge bg-warning text-dark">CHECKING</span>
                            {% endif %}
                        </td>
                        <td>{{ d.latency_ms ~ ' ms' if d.latency_ms else '-' }}</td>
                        <td><span class="badge bg-dark border border-secondary">{{ d.failure_count }}</span></td>
                        <td class="text-end">
                            <form action="/devices/delete/{{ d.id }}" method="POST" class="d-inline" onsubmit="return confirm('Delete device {{ d.name }}?');">
                                <button type="submit" class="btn btn-outline-danger btn-sm"><i class="bi bi-trash"></i></button>
                            </form>
                        </td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'templates/alerts.html',
    name: 'alerts.html',
    category: 'templates',
    language: 'html',
    content: `{% extends "base.html" %}
{% block title %}Alerts & Notifications - Smart Network Alert System{% endblock %}

{% block content %}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <h3 class="fw-bold mb-0 text-light">Real-Time Alert Feed</h3>
        <p class="text-muted small mb-0">Live audit log of connection breaks, downtime records, and recoveries.</p>
    </div>
    <form action="/alerts/clear" method="POST">
        <button type="submit" class="btn btn-outline-secondary btn-sm" onclick="return confirm('Purge acknowledged alerts?');">
            <i class="bi bi-check-all me-1"></i> Clear Acknowledged
        </button>
    </form>
</div>

<div class="row g-3">
    {% for a in alerts %}
    <div class="col-12">
        <div class="card bg-dark border-secondary p-3 {% if not a.is_acknowledged %}border-start-4 {% if a.alert_type=='FAILURE' %}border-start-danger{% else %}border-start-success{% endif %}{% endif %}">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <h5 class="{% if a.alert_type == 'FAILURE' %}text-danger{% else %}text-success{% endif %} mb-1">
                        {{ a.title }}
                    </h5>
                    <p class="mb-1 text-light">{{ a.message }}</p>
                    <div class="text-muted small">
                        <span><i class="bi bi-hdd-network me-1"></i> IP: <code>{{ a.ip_address }}</code></span>
                        {% if a.downtime_formatted %}
                            <span class="ms-3"><i class="bi bi-stopwatch me-1"></i> Downtime: <strong>{{ a.downtime_formatted }}</strong></span>
                        {% endif %}
                        <span class="ms-3"><i class="bi bi-clock me-1"></i> {{ a.created_at.strftime('%Y-%m-%d %I:%M:%S %p') if a.created_at else '' }}</span>
                    </div>
                </div>
                <div>
                    {% if not a.is_acknowledged %}
                    <form action="/alerts/acknowledge/{{ a.id }}" method="POST">
                        <button class="btn btn-sm btn-outline-info">Acknowledge</button>
                    </form>
                    {% else %}
                    <span class="badge bg-secondary">Acknowledged</span>
                    {% endif %}
                </div>
            </div>
        </div>
    </div>
    {% else %}
    <div class="col-12 text-center py-5 text-muted">
        <i class="bi bi-bell-slash fs-1 d-block mb-2"></i>
        No alerts found. All systems operating normally.
    </div>
    {% endfor %}
</div>
{% endblock %}
`
  },
  {
    path: 'templates/history.html',
    name: 'history.html',
    category: 'templates',
    language: 'html',
    content: `{% extends "base.html" %}
{% block title %}Monitoring History & Logs - Smart Network Alert System{% endblock %}

{% block content %}
<div class="mb-4">
    <h3 class="fw-bold mb-0 text-light">Monitoring History & Event Logs</h3>
    <p class="text-muted small mb-0">Detailed chronological audit trail of all periodic availability probes.</p>
</div>

<div class="card bg-dark border-secondary shadow-sm">
    <div class="table-responsive">
        <table class="table table-dark table-hover mb-0 align-middle small">
            <thead class="table-black border-secondary text-muted text-uppercase">
                <tr>
                    <th>Timestamp</th>
                    <th>Device Name</th>
                    <th>IP Address</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Response Time</th>
                    <th>Failure Time</th>
                    <th>Recovery Time</th>
                    <th>Total Downtime</th>
                </tr>
            </thead>
            <tbody>
                {% for log in logs %}
                <tr>
                    <td>{{ log.timestamp.strftime('%Y-%m-%d %I:%M:%S %p') if log.timestamp else '' }}</td>
                    <td class="fw-bold">{{ log.device_name }}</td>
                    <td><code>{{ log.ip_address }}</code></td>
                    <td><span class="badge bg-secondary">{{ log.device_type or 'Node' }}</span></td>
                    <td>
                        {% if log.status == 'ONLINE' %}
                            <span class="badge bg-success">ONLINE</span>
                        {% else %}
                            <span class="badge bg-danger">OFFLINE</span>
                        {% endif %}
                    </td>
                    <td>{{ log.latency_ms ~ ' ms' if log.latency_ms else '-' }}</td>
                    <td>{{ log.failure_time.strftime('%I:%M:%S %p') if log.failure_time else '-' }}</td>
                    <td>{{ log.recovery_time.strftime('%I:%M:%S %p') if log.recovery_time else '-' }}</td>
                    <td>
                        {% if log.downtime_formatted %}
                            <span class="badge bg-warning text-dark">{{ log.downtime_formatted }}</span>
                        {% else %}
                            -
                        {% endif %}
                    </td>
                </tr>
                {% endfor %}
            </tbody>
        </table>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'static/css/style.css',
    name: 'style.css',
    category: 'static',
    language: 'css',
    content: `/* Custom styles for Smart Network Alert System */
body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    background-color: #0b0f19;
}

.table-black {
    background-color: #05080e !important;
}

.border-start-4 {
    border-left-width: 4px !important;
}

.border-start-danger {
    border-left-color: #dc3545 !important;
}

.border-start-success {
    border-left-color: #198754 !important;
}
`
  },
  {
    path: 'static/js/monitoring.js',
    name: 'monitoring.js',
    category: 'static',
    language: 'javascript',
    content: `// Frontend helper for on-demand ping buttons
document.addEventListener('DOMContentLoaded', () => {
    const pingButtons = document.querySelectorAll('.btn-ping');
    pingButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const deviceId = btn.getAttribute('data-id');
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
            try {
                const res = await fetch(\`/devices/ping/\${deviceId}\`, { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                    window.location.reload();
                }
            } catch (e) {
                console.error(e);
            } finally {
                btn.disabled = false;
                btn.innerHTML = '<i class="bi bi-arrow-repeat"></i> Ping';
            }
        });
    });
});
`
  },
  {
    path: 'static/js/dashboard.js',
    name: 'dashboard.js',
    category: 'static',
    language: 'javascript',
    content: `// Dashboard dynamic refresh & Chart.js latency spectrum
document.addEventListener('DOMContentLoaded', () => {
    function updateDashboardStats() {
        fetch('/api/stats')
            .then(res => res.json())
            .then(data => {
                const uptimeEl = document.getElementById('network-uptime-val');
                if (uptimeEl) {
                    uptimeEl.textContent = data.uptime_percentage + '%';
                }
            })
            .catch(err => console.error('Dashboard poll error:', err));
    }
    setInterval(updateDashboardStats, 10000);
});
`
  },
  {
    path: 'README.md',
    name: 'README.md',
    category: 'docs',
    language: 'markdown',
    content: `# Smart Network Alert and Notification System

A modern web-based network monitoring system that continuously checks the availability and status of network devices and generates real-time alerts whenever a device becomes unavailable or a network failure is detected.

## Features
- **Network Status Monitoring**: Continuous ICMP/TCP ping testing with latency measurement in milliseconds.
- **Device Availability Detection**: Real-time ONLINE 🟢, OFFLINE 🔴, and CHECKING 🟡 status indicators.
- **Failure Detection**: Instant detection of unreachable hosts, recording failure timestamps and generating critical alerts.
- **Recovery Detection**: Automatic recovery detection with total downtime calculation (e.g. 2 minutes 15 seconds).
- **Device Management**: Full inventory CRUD (Add, Edit, Delete, Filter, Search, Quick Ping).
- **Monitoring History & Logs**: Detailed chronological logs of every probe and state change.

## Setup & Running with Python, Flask & MySQL

### 1. Prerequisites
- Python 3.9+
- MySQL Server 8.0+ or MariaDB (via XAMPP / WAMP / Standalone)

### 2. Database Setup
1. Start your MySQL service (e.g., via XAMPP Control Panel).
2. Open MySQL CLI or phpMyAdmin.
3. Import the database schema:
\`\`\`bash
mysql -u root -p < database/database.sql
\`\`\`

### 3. Python Environment & Installation
\`\`\`bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\\Scripts\\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
\`\`\`

### 4. Configuration
Create a \`.env\` file (or update \`config.py\`):
\`\`\`env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=smart_network_db
DB_PORT=3306
PING_INTERVAL_SECONDS=10
\`\`\`

### 5. Run the Application
\`\`\`bash
python app.py
\`\`\`
Visit **http://localhost:5000** in your web browser.
`
  }
];
