"""
Devices Blueprint.
Handles device inventory CRUD (Add, Edit, Delete), manual on-demand ping test,
and status filter.
"""
from flask import Blueprint, render_template, request, redirect, url_for, flash, jsonify
import pymysql
from datetime import datetime
from config import Config
from monitoring.device_checker import DeviceChecker

from database.db_manager import get_db

devices_bp = Blueprint('devices', __name__, url_prefix='/devices')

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
                is_up, latency = DeviceChecker.check_device(ip, int(port) if port else None)
                status = 'ONLINE' if is_up else 'OFFLINE'

                cursor.execute("""
                    INSERT INTO devices (name, ip_address, device_type, location, status, latency_ms, port, last_checked)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """, (name, ip, device_type, location, status, latency, port, datetime.now()))

                device_id = cursor.lastrowid

                cursor.execute("""
                    INSERT INTO network_events (device_id, device_name, ip_address, event_type, description, latency_ms)
                    VALUES (%s, %s, %s, 'DEVICE_ADDED', 'Device added to monitoring system.', %s)
                """, (device_id, name, ip, latency))

            flash(f'Device "{name}" added successfully! Initial status: {status}', 'success')
            return redirect(url_for('devices.list_devices'))
        except Exception as e:
            if 'duplicate' in str(e).lower() or 'unique' in str(e).lower():
                flash(f'Error: IP address {ip} is already registered!', 'danger')
            else:
                flash(f'Error adding device: {e}', 'danger')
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
