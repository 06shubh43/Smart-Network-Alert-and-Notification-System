# Smart Network Alert and Notification System

A modern web-based network monitoring system that continuously checks the availability and status of network devices and generates real-time alerts whenever a device becomes unavailable or a network failure is detected.

## Project Structure
```
smart-network-alert-system/
│
├── app.py
├── requirements.txt
├── config.py
│
├── database/
│   └── database.sql
│
├── monitoring/
│   ├── network_monitor.py
│   └── device_checker.py
│
├── routes/
│   ├── dashboard.py
│   ├── devices.py
│   └── alerts.py
│
├── templates/
│   ├── base.html
│   ├── dashboard.html
│   ├── devices.html
│   ├── alerts.html
│   └── history.html
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── dashboard.js
│       └── monitoring.js
│
└── README.md
```

## Features
- Network Status Monitoring: Continuous ICMP/TCP ping testing with latency measurement in milliseconds.
- Device Availability Detection: Real-time ONLINE 🟢, OFFLINE 🔴, and CHECKING 🟡 status indicators.
- Failure Detection: Instant detection of unreachable hosts, recording failure timestamps and generating critical alerts.
- Recovery Detection: Automatic recovery detection with total downtime calculation (e.g. 2 minutes 15 seconds).
- Device Management: Full inventory CRUD (Add, Edit, Delete, Filter, Search, Quick Ping).
- Monitoring History & Logs: Detailed chronological logs of every probe and state change.

## Setup Instructions
1. Install Python 3.9+ and MySQL Server (e.g., XAMPP).
2. Create database and import tables:
   ```bash
   mysql -u root -p < database/database.sql
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run application:
   ```bash
   python app.py
   ```
5. Open http://localhost:5000 in your browser.
