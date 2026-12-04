"""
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
    MAX_CONSECUTIVE_FAILURES = 1
