"""
Alerts Blueprint.
Handles alert notification listing, acknowledgment, and clearing.
"""
from flask import Blueprint, render_template, redirect, url_for, flash, jsonify
import pymysql
from config import Config

from database.db_manager import get_db

alerts_bp = Blueprint('alerts', __name__, url_prefix='/alerts')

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
