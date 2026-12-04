"""
Database Manager with Automatic Fallback.
Attempts MySQL connection first; if MySQL is unavailable or gives Access Denied (1045),
seamlessly falls back to an embedded SQLite database so the app runs out-of-the-box.
"""
import os
import sqlite3
import pymysql
from datetime import datetime
from config import Config

_DB_MODE = None # 'mysql' or 'sqlite'
_SQLITE_PATH = os.path.join(os.path.dirname(__file__), 'smart_network.db')

def init_sqlite_schema(conn):
    """Initializes SQLite schema and seeds demonstration devices if needed."""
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

    # Check if seed devices exist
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
        # Convert %s placeholders to ? for SQLite compatibility
        formatted_sql = sql.replace('%s', '?')
        # Adapt MySQL specific functions if needed
        formatted_sql = formatted_sql.replace('NOW()', "datetime('now','localtime')")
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
    """
    Returns an active database connection.
    Tests MySQL first; if unavailable, falls back to SQLite seamlessly.
    """
    global _DB_MODE

    # Try MySQL if not permanently failed or not yet tested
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
                print("✅ [Database] Connected to MySQL successfully.")
            return conn
        except Exception as e:
            if _DB_MODE != 'sqlite':
                print(f"ℹ️ [Database] MySQL not available ({e}).")
                print("🔄 [Database] Seamlessly switching to embedded SQLite database (zero configuration required)!")
                _DB_MODE = 'sqlite'

    # Fallback SQLite
    raw_conn = sqlite3.connect(_SQLITE_PATH, timeout=10)
    raw_conn.row_factory = sqlite3.Row
    init_sqlite_schema(raw_conn)
    return SQLiteConnectionWrapper(raw_conn)
