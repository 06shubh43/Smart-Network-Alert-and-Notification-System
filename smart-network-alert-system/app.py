"""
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
