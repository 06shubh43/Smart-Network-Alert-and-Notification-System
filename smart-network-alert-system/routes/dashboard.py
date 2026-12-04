"""
Dashboard Blueprint.
Handles main dashboard view, summary metrics, network uptime percentage,
and JSON APIs for charts.
"""
from flask import Blueprint, render_template, jsonify
import pymysql
from config import Config

from database.db_manager import get_db

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/')
def index():
    conn = get_db()
    try:
        with conn.cursor() as cursor:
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

            total = stats['total_devices'] or 0
            online = stats['online_devices'] or 0
            uptime_pct = round((online / total * 100), 1) if total > 0 else 100.0

            cursor.execute("SELECT * FROM devices ORDER BY status ASC, id ASC")
            devices = cursor.fetchall()

            cursor.execute("SELECT * FROM alerts ORDER BY created_at DESC LIMIT 5")
            recent_alerts = cursor.fetchall()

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

@dashboard_bp.route('/api/events')
def api_events():
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM network_events ORDER BY created_at DESC LIMIT 10")
            events = cursor.fetchall()
            return jsonify(events)
    finally:
        conn.close()

