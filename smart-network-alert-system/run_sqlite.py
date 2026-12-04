"""
Self-contained Zero-Configuration Runner for Smart Network Alert System.
Requires NO MySQL password, NO external database server, and zero setup.
Uses built-in SQLite with all seed devices, alerts, and live monitoring.
"""
import os
import sqlite3
import threading
import time
from datetime import datetime
from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from monitoring.device_checker import DeviceChecker

DB_PATH = os.path.join(os.path.dirname(__file__), 'database', 'smart_network.db')
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

def get_db():
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()
    c.executescript("""
    CREATE TABLE IF NOT EXISTS devices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        ip_address TEXT NOT NULL UNIQUE,
        device_type TEXT NOT NULL,
        location TEXT NOT NULL,
        status TEXT DEFAULT 'ONLINE',
        latency_ms INTEGER DEFAULT 12,
        port INTEGER DEFAULT NULL,
        mac_address TEXT DEFAULT NULL,
        last_checked TEXT DEFAULT NULL,
        uptime_percentage REAL DEFAULT 99.5,
        total_uptime_seconds INTEGER DEFAULT 86000,
        total_downtime_seconds INTEGER DEFAULT 200,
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
        timestamp TEXT DEFAULT (datetime('now','localtime'))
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
        created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS network_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id INTEGER NOT NULL,
        device_name TEXT NOT NULL,
        ip_address TEXT NOT NULL,
        event_type TEXT NOT NULL,
        description TEXT NOT NULL,
        latency_ms INTEGER DEFAULT NULL,
        created_at TEXT DEFAULT (datetime('now','localtime'))
    );
    """)

    c.execute("SELECT COUNT(*) FROM devices")
    if c.fetchone()[0] == 0:
        c.executescript("""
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
    conn.close()

# Background monitoring loop
def monitor_thread():
    while True:
        try:
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT id, name, ip_address, status, port FROM devices")
            devices = c.fetchall()

            for dev in devices:
                is_up, latency = DeviceChecker.check_device(dev['ip_address'], dev['port'], timeout_seconds=1)
                new_status = 'ONLINE' if is_up else 'OFFLINE'
                now_str = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

                c.execute("""
                    UPDATE devices 
                    SET status = ?, latency_ms = ?, last_checked = ?
                    WHERE id = ?
                """, (new_status, latency if is_up else None, now_str, dev['id']))

            conn.commit()
            conn.close()
        except Exception as e:
            pass
        time.sleep(10)

app = Flask(__name__)
app.secret_key = 'smart-network-standalone-key'

@app.route('/')
def index():
    conn = get_db()
    c = conn.cursor()
    c.execute("""
        SELECT 
            COUNT(*) AS total_devices,
            SUM(CASE WHEN status = 'ONLINE' THEN 1 ELSE 0 END) AS online_devices,
            SUM(CASE WHEN status = 'OFFLINE' THEN 1 ELSE 0 END) AS offline_devices,
            SUM(CASE WHEN failure_count > 0 THEN 1 ELSE 0 END) AS failed_devices,
            AVG(latency_ms) AS avg_latency
        FROM devices
    """)
    stats = dict(c.fetchone())
    total = stats['total_devices'] or 0
    online = stats['online_devices'] or 0
    uptime_pct = round((online / total * 100), 1) if total > 0 else 100.0

    c.execute("SELECT * FROM devices ORDER BY status ASC, id ASC")
    devices = [dict(r) for r in c.fetchall()]

    c.execute("SELECT * FROM alerts ORDER BY created_at DESC LIMIT 5")
    recent_alerts = [dict(r) for r in c.fetchall()]

    c.execute("SELECT * FROM network_events ORDER BY created_at DESC LIMIT 8")
    recent_events = [dict(r) for r in c.fetchall()]
    conn.close()

    return render_template('dashboard.html', stats=stats, uptime_pct=uptime_pct, devices=devices, recent_alerts=recent_alerts, recent_events=recent_events)

@app.route('/devices')
def list_devices():
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM devices ORDER BY id ASC")
    devices = [dict(r) for r in c.fetchall()]
    conn.close()
    return render_template('devices.html', devices=devices, filter=None, query=None)

@app.route('/devices/delete/<int:device_id>', methods=['POST'])
def delete_device(device_id):
    conn = get_db()
    c = conn.cursor()
    c.execute("DELETE FROM devices WHERE id = ?", (device_id,))
    conn.commit()
    conn.close()
    flash('Device deleted successfully.', 'warning')
    return redirect(url_for('list_devices'))

@app.route('/devices/ping/<int:device_id>', methods=['POST'])
def ping_device(device_id):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM devices WHERE id = ?", (device_id,))
    dev = c.fetchone()
    if not dev:
        conn.close()
        return jsonify({'success': False}), 404
    is_up, latency = DeviceChecker.check_device(dev['ip_address'], dev['port'])
    status = 'ONLINE' if is_up else 'OFFLINE'
    now_str = datetime.now().strftime('%I:%M:%S %p')
    c.execute("UPDATE devices SET status = ?, latency_ms = ?, last_checked = ? WHERE id = ?", (status, latency, now_str, device_id))
    conn.commit()
    conn.close()
    return jsonify({'success': True, 'status': status, 'latency_ms': latency, 'last_checked': now_str})

@app.route('/alerts')
def list_alerts():
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM alerts ORDER BY created_at DESC LIMIT 100")
    alerts = [dict(r) for r in c.fetchall()]
    conn.close()
    return render_template('alerts.html', alerts=alerts)

@app.route('/alerts/clear', methods=['POST'])
def clear_alerts():
    conn = get_db()
    c = conn.cursor()
    c.execute("DELETE FROM alerts")
    conn.commit()
    conn.close()
    flash('Alerts cleared.', 'info')
    return redirect(url_for('list_alerts'))

@app.route('/history')
def history():
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT ml.*, d.device_type, d.location FROM monitoring_logs ml LEFT JOIN devices d ON ml.device_id = d.id ORDER BY ml.timestamp DESC LIMIT 150")
    logs = [dict(r) for r in c.fetchall()]
    conn.close()
    return render_template('history.html', logs=logs)

@app.route('/api/stats')
def api_stats():
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT COUNT(*) AS total, SUM(CASE WHEN status='ONLINE' THEN 1 ELSE 0 END) AS online, SUM(CASE WHEN status='OFFLINE' THEN 1 ELSE 0 END) AS offline, AVG(latency_ms) AS avg_lat FROM devices")
    r = dict(c.fetchone())
    conn.close()
    total = r['total'] or 0
    online = r['online'] or 0
    return jsonify({'total': total, 'online': online, 'offline': r['offline'] or 0, 'uptime_percentage': round(online/total*100, 1) if total>0 else 100.0, 'avg_latency': round(r['avg_lat'] or 0, 1)})

@app.route('/api/events')
def api_events():
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM network_events ORDER BY created_at DESC LIMIT 10")
    events = [dict(r) for r in c.fetchall()]
    conn.close()
    return jsonify(events)

if __name__ == '__main__':
    init_db()
    t = threading.Thread(target=monitor_thread, daemon=True)
    t.start()
    print("==========================================================")
    print(" 📡 SMART NETWORK ALERT SYSTEM (ZERO-CONFIG SQLITE)")
    print(" Running at http://127.0.0.1:5000")
    print(" Press CTRL+C to quit.")
    print("==========================================================")
    app.run(host='0.0.0.0', port=5000, debug=False)
