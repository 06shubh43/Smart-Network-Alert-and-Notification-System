"""
Network Monitor Background Worker.
Continuously scans devices, handles state transitions, triggers alerts, and logs history.
"""
import threading
import time
from datetime import datetime
import pymysql
from config import Config
from monitoring.device_checker import DeviceChecker

from database.db_manager import get_db

class NetworkMonitor:
    def __init__(self, db_config):
        self.db_config = db_config
        self.running = False
        self.thread = None
        self.failure_tracker = {}

    def get_db_connection(self):
        return get_db()

    def start(self):
        if not self.running:
            self.running = True
            self.thread = threading.Thread(target=self._monitor_loop, daemon=True)
            self.thread.start()
            print("🚀 [NetworkMonitor] Background monitoring worker started.")

    def stop(self):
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

        is_reachable, latency = DeviceChecker.check_device(ip, port, Config.PING_TIMEOUT_SECONDS)
        new_status = 'ONLINE' if is_reachable else 'OFFLINE'
        now = datetime.now()

        with conn.cursor() as cursor:
            if new_status == 'OFFLINE' and previous_status != 'OFFLINE':
                self.failure_tracker[device_id] = now
                print(f"🔴 [FAILURE DETECTED] {name} ({ip}) is OFFLINE at {now.strftime('%I:%M:%S %p')}")

                cursor.execute("""
                    UPDATE devices 
                    SET status = 'OFFLINE', latency_ms = NULL, last_checked = %s,
                        failure_count = failure_count + 1
                    WHERE id = %s
                """, (now, device_id))

                alert_title = f"🔴 Network Alert: {name} is Offline"
                alert_msg = f"Device {name} ({ip}) failed availability check. Host is unreachable."
                cursor.execute("""
                    INSERT INTO alerts (device_id, device_name, ip_address, alert_type, severity, title, message)
                    VALUES (%s, %s, %s, 'FAILURE', 'CRITICAL', %s, %s)
                """, (device_id, name, ip, alert_title, alert_msg))

                cursor.execute("""
                    INSERT INTO network_events (device_id, device_name, ip_address, event_type, description, latency_ms)
                    VALUES (%s, %s, %s, 'DISCONNECTED', %s, NULL)
                """, (device_id, name, ip, "ICMP ping timeout. Link lost."))

                cursor.execute("""
                    INSERT INTO monitoring_logs (device_id, device_name, ip_address, status, latency_ms, failure_time)
                    VALUES (%s, %s, %s, 'OFFLINE', NULL, %s)
                """, (device_id, name, ip, now))

            elif new_status == 'ONLINE' and previous_status == 'OFFLINE':
                failure_time = self.failure_tracker.pop(device_id, now)
                downtime_seconds = int((now - failure_time).total_seconds())
                downtime_formatted = self._format_seconds(downtime_seconds)

                print(f"🟢 [RECOVERY DETECTED] {name} ({ip}) is back ONLINE! Downtime: {downtime_formatted}")

                cursor.execute("""
                    UPDATE devices 
                    SET status = 'ONLINE', latency_ms = %s, last_checked = %s,
                        total_downtime_seconds = total_downtime_seconds + %s
                    WHERE id = %s
                """, (latency, now, downtime_seconds, device_id))

                alert_title = f"🟢 Recovery Alert: {name} is Online"
                alert_msg = f"Device {name} ({ip}) restored connection. Latency: {latency} ms. Downtime: {downtime_formatted}"
                cursor.execute("""
                    INSERT INTO alerts (device_id, device_name, ip_address, alert_type, severity, title, message, downtime_formatted)
                    VALUES (%s, %s, %s, 'RECOVERY', 'RECOVERY', %s, %s, %s)
                """, (device_id, name, ip, alert_title, alert_msg, downtime_formatted))

                cursor.execute("""
                    INSERT INTO network_events (device_id, device_name, ip_address, event_type, description, latency_ms)
                    VALUES (%s, %s, %s, 'CONNECTED', %s, %s)
                """, (device_id, name, ip, f"Device recovered after {downtime_formatted}.", latency))

                cursor.execute("""
                    INSERT INTO monitoring_logs (device_id, device_name, ip_address, status, latency_ms, failure_time, recovery_time, downtime_seconds, downtime_formatted)
                    VALUES (%s, %s, %s, 'ONLINE', %s, %s, %s, %s, %s)
                """, (device_id, name, ip, latency, failure_time, now, downtime_seconds, downtime_formatted))

            else:
                cursor.execute("""
                    UPDATE devices 
                    SET status = %s, latency_ms = %s, last_checked = %s
                    WHERE id = %s
                """, (new_status, latency if is_reachable else None, now, device_id))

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
