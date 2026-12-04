import React, { useState } from 'react';
import { PYTHON_PROJECT_FILES, ProjectFile } from '../data/pythonProjectFiles';
import JSZip from 'jszip';
import { 
  GraduationCap, 
  Download, 
  Copy, 
  Check, 
  FileCode, 
  Database, 
  BookOpen, 
  HelpCircle, 
  Terminal, 
  Layers, 
  Cpu, 
  Server, 
  CheckCircle2, 
  ExternalLink,
  ChevronRight,
  FolderTree
} from 'lucide-react';

export const CollegeKitView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'report' | 'code' | 'database' | 'guide' | 'viva'>('report');
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const [copiedFile, setCopiedFile] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [zipSuccess, setZipSuccess] = useState<boolean>(false);

  const selectedFile = PYTHON_PROJECT_FILES[selectedFileIndex] || PYTHON_PROJECT_FILES[0];

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFile(true);
    setTimeout(() => setCopiedFile(false), 2000);
  };

  const handleDownloadZip = async () => {
    try {
      setIsZipping(true);
      const zip = new JSZip();

      // Root folder inside ZIP
      const rootFolder = zip.folder('smart-network-alert-system');

      PYTHON_PROJECT_FILES.forEach((file) => {
        rootFolder?.file(file.path, file.content);
      });

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'smart-network-alert-system-python-flask.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setZipSuccess(true);
      setTimeout(() => setZipSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to generate zip', err);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
                  Academic Submission & Viva Preparation Kit
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                  100% Complete
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
                Smart Network Alert and Notification System
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
                Complete Python + Flask + MySQL source code package, viva voce Q&A, system architecture, SQL scripts, and project synopsis.
              </p>
            </div>
          </div>

          {/* 1-Click ZIP Download Button */}
          <button
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="px-5 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-xl shadow-amber-500/20 transition flex items-center gap-2 disabled:opacity-50 shrink-0 self-start md:self-center"
          >
            {isZipping ? (
              <>
                <span className="h-4 w-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                <span>Generating ZIP...</span>
              </>
            ) : zipSuccess ? (
              <>
                <Check className="h-4 w-4" />
                <span>Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Download Python Mini-Project (.ZIP)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs sm:text-sm">
        <button
          onClick={() => setActiveSubTab('report')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition ${
            activeSubTab === 'report'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Project Synopsis & Report</span>
        </button>

        <button
          onClick={() => setActiveSubTab('code')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition ${
            activeSubTab === 'code'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <FileCode className="h-4 w-4" />
          <span>Source Code Inspector ({PYTHON_PROJECT_FILES.length} Files)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('database')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition ${
            activeSubTab === 'database'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <Database className="h-4 w-4" />
          <span>MySQL Schema & SQL</span>
        </button>

        <button
          onClick={() => setActiveSubTab('guide')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition ${
            activeSubTab === 'guide'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <Terminal className="h-4 w-4" />
          <span>Setup & Testing Guide</span>
        </button>

        <button
          onClick={() => setActiveSubTab('viva')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition ${
            activeSubTab === 'viva'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>Viva Voce Q&A (20 Questions)</span>
        </button>
      </div>

      {/* TAB 1: Complete Project Synopsis & Report */}
      {activeSubTab === 'report' && (
        <div className="space-y-6">
          
          {/* Abstract */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-3">
            <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              1. Project Abstract
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              The <strong>Smart Network Alert and Notification System</strong> is a lightweight, scalable network health monitoring application engineered to detect hardware failures, device disconnects, and performance anomalies across enterprise or campus subnets. Built using a modern full-stack web paradigm, the system deploys background asynchronous probing mechanisms (utilizing ICMP Echo request packets and TCP socket handshakes) to continuously evaluate the availability, reachability, and round-trip latency of critical infrastructure components including Routers, Switches, Database Servers, Workstations, Access Points, and IoT/CCTV nodes.
            </p>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Upon detecting host unreachability, the engine triggers immediate visual and audible failure notifications, logs failure start timestamps, increments outage metrics, and isolates affected devices on a centralized dashboard. When connectivity is restored, the system computes total downtime duration, logs recovery timestamps, and issues recovery alerts. Historical telemetry is persisted in a relational database, providing network administrators with uptime SLAs, MTTR (Mean Time to Repair), and forensic audit logs.
            </p>
          </div>

          {/* Problem Statement & Objectives */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-rose-400"></span>
                2. Problem Statement
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                In educational campuses and enterprise office environments, undetected network failures lead to prolonged server downtime, administrative disruptions, and productivity loss. Existing enterprise Network Management Systems (NMS) such as SolarWinds or Cisco Prime are prohibitively complex, resource-heavy, and expensive. There is a compelling need for a clean, automated, lightweight monitoring tool that provides proactive availability detection, precise downtime calculations, and immediate incident alerts without requiring dedicated proprietary hardware.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                3. Project Objectives
              </h3>
              <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside leading-relaxed">
                <li>Automate continuous network status polling without manual ping commands.</li>
                <li>Implement instant failure detection with transition logging to MySQL.</li>
                <li>Calculate exact outage downtime when devices restore connection.</li>
                <li>Present real-time visual statuses: 🟢 Online, 🔴 Offline, 🟡 Checking.</li>
                <li>Provide full Device Management (CRUD) and filterable audit trails.</li>
                <li>Generate multi-channel alerts (dashboard feed, toast notifications, audio chimes).</li>
              </ul>
            </div>

          </div>

          {/* System Architecture */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-cyan-400 flex items-center gap-2">
              <Layers className="h-5 w-5" />
              4. System Architecture
            </h3>
            
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 leading-relaxed overflow-x-auto">
              <pre>{`+-----------------------------------------------------------------------------------+
|                           PRESENTATION LAYER (FRONTEND)                          |
|  Bootstrap 5 / Tailwind  |  Chart.js Latency Spectrum  |  Real-Time Audio Chimes  |
+------------------------------------------+----------------------------------------+
                                           | HTTP REST / JSON Polling
+------------------------------------------v----------------------------------------+
|                            APPLICATION LAYER (FLASK / NODE)                       |
|  - routes/dashboard.py (Metrics API)                                              |
|  - routes/devices.py (Inventory CRUD & On-demand Ping)                             |
|  - routes/alerts.py (Acknowledgment & Severity Filtering)                         |
+------------------------------------------+----------------------------------------+
                                           |
                    +----------------------+----------------------+
                    |                                             |
+-------------------v-------------------+ +-----------------------v-----------------+
|     MONITORING ENGINE (WORKER)        | |          DATABASE LAYER (MYSQL)         |
|  - NetworkMonitor (Daemon Thread)     | |  - devices (IP, MAC, State, SLA)        |
|  - DeviceChecker (ICMP & TCP Handshake)| |  - monitoring_logs (Telemetry history)  |
|  - State Transition:                  | |  - alerts (Active & Acknowledged)       |
|    * Online -> Offline (Alert & Log)  | |  - network_events (Lifecycle audit)     |
|    * Offline -> Online (Downtime calc)| +-----------------------------------------+
+-------------------+-------------------+
                    |
+-------------------v---------------------------------------------------------------+
|                        PHYSICAL TARGET NETWORK SUBNET                             |
|  Router (192.168.1.1) | Switch (192.168.1.2) | Server (192.168.1.10) | PC-01 ...   |
+-----------------------------------------------------------------------------------+`}</pre>
            </div>
          </div>

          {/* Hardware & Software Requirements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu className="h-4 w-4 text-cyan-400" />
                Hardware Requirements
              </h3>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li><strong>Processor:</strong> Intel Core i3 / AMD Ryzen 3 or higher</li>
                <li><strong>RAM:</strong> 4 GB minimum (8 GB recommended)</li>
                <li><strong>Storage:</strong> 250 MB free disk space for database logs</li>
                <li><strong>Network:</strong> 10/100/1000 Mbps Ethernet NIC or 802.11ac Wi-Fi</li>
                <li><strong>Target Hardware:</strong> Any IP-enabled device (Routers, PCs, Printers)</li>
              </ul>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Server className="h-4 w-4 text-indigo-400" />
                Software Requirements
              </h3>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li><strong>Operating System:</strong> Windows 10/11, Ubuntu Linux, or macOS</li>
                <li><strong>Backend:</strong> Python 3.9+ with Flask 3.0+ (or Node.js 18+)</li>
                <li><strong>Database:</strong> MySQL 8.0+ / MariaDB (or XAMPP/WAMP Stack)</li>
                <li><strong>Frontend:</strong> HTML5, CSS3, JavaScript ES6+, Bootstrap 5 / Tailwind</li>
                <li><strong>Driver:</strong> PyMySQL connector</li>
              </ul>
            </div>
          </div>

          {/* Advantages, Limitations & Future Scope */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white">
              Advantages, Limitations & Future Scope
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-emerald-400">Advantages</h4>
                <ul className="text-slate-300 space-y-1.5 list-disc list-inside">
                  <li>Zero agent installation needed on target endpoints (agentless).</li>
                  <li>Instant failure notification with audible siren chimes.</li>
                  <li>Accurate downtime calculation in seconds/minutes.</li>
                  <li>Clean, beginner-friendly codebase suitable for viva defense.</li>
                  <li>Lightweight footprint consuming minimal CPU/RAM.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-rose-400">Limitations</h4>
                <ul className="text-slate-300 space-y-1.5 list-disc list-inside">
                  <li>Firewalls configured to block ICMP echo may cause false offline alerts (mitigated by TCP port check).</li>
                  <li>Scalability threshold is ~500 devices on a single threaded loop.</li>
                  <li>Does not inspect OS-level application logs (focused on layer 3/4 reachability).</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-cyan-400">Future Scope</h4>
                <ul className="text-slate-300 space-y-1.5 list-disc list-inside">
                  <li>Integration with SMS / Telegram / WhatsApp Bot notifications.</li>
                  <li>SNMP v3 traps for CPU, memory, and bandwidth utilization.</li>
                  <li>Machine Learning predictive outage forecasting using ARIMA or LSTM models.</li>
                  <li>Automated webhook trigger for router reboot or failover.</li>
                </ul>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: Source Code Inspector */}
      {activeSubTab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* File Tree (Left 4 cols) */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FolderTree className="h-4 w-4 text-cyan-400" />
                Project Files
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                {PYTHON_PROJECT_FILES.length} files
              </span>
            </div>

            <div className="space-y-1 max-h-[550px] overflow-y-auto pr-1">
              {PYTHON_PROJECT_FILES.map((file, idx) => (
                <button
                  key={file.path}
                  onClick={() => setSelectedFileIndex(idx)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono transition flex items-center justify-between ${
                    selectedFileIndex === idx
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <span className="truncate">{file.path}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-500 shrink-0 ml-2">
                    {file.language}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* File Viewer (Right 8 cols) */}
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="h-4 w-4 text-cyan-400" />
                <span className="font-mono text-xs font-bold text-white">{selectedFile.path}</span>
              </div>
              <button
                onClick={() => handleCopyCode(selectedFile.content)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition flex items-center gap-1.5"
              >
                {copiedFile ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy File</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 bg-slate-950/90 overflow-x-auto max-h-[550px] overflow-y-auto font-mono text-xs text-slate-300 leading-relaxed">
              <pre>{selectedFile.content}</pre>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: MySQL Schema & SQL */}
      {activeSubTab === 'database' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Database className="h-5 w-5 text-indigo-400" />
                  MySQL Relational Database Schema (`database/database.sql`)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Includes 4 tables with primary keys, foreign key constraints, indexes, and sample seed devices.
                </p>
              </div>

              <button
                onClick={() => handleCopyCode(PYTHON_PROJECT_FILES.find(f => f.path.includes('database.sql'))?.content || '')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy SQL Script</span>
              </button>
            </div>

            {/* Table Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="font-mono text-xs font-bold text-cyan-400">1. devices</span>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Stores IP, device name, type, location, current status (ONLINE/OFFLINE/CHECKING), latency, uptime %, and total failure count.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="font-mono text-xs font-bold text-emerald-400">2. monitoring_logs</span>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Stores high-frequency historical ping telemetry, response time in ms, failure timestamps, and formatted downtime strings.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="font-mono text-xs font-bold text-rose-400">3. alerts</span>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Records critical failure events, recovery notices, severity level, unread/acknowledged flags, and incident messages.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="font-mono text-xs font-bold text-amber-400">4. network_events</span>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Lifecycle transitions (DEVICE_ADDED, DISCONNECTED, CONNECTED, LATENCY_SPIKE) for chronological forensic audit.
                </p>
              </div>
            </div>

            {/* SQL Content */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 overflow-x-auto max-h-[450px] overflow-y-auto font-mono text-xs text-slate-300">
              <pre>{PYTHON_PROJECT_FILES.find(f => f.path.includes('database.sql'))?.content}</pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Installation & Testing Guide */}
      {activeSubTab === 'guide' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Terminal className="h-5 w-5 text-emerald-400" />
              Step-by-Step Setup, Execution, and Testing Instructions
            </h3>

            {/* Step 1 */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-cyan-400">Step 1: Install Prerequisites</h4>
              <p className="text-xs text-slate-300">
                Ensure you have <strong>Python 3.9+</strong> and <strong>MySQL Server</strong> installed (such as via XAMPP or MySQL Community Server).
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-cyan-400">Step 2: Setup MySQL Database</h4>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300">
                # In terminal or MySQL Command Line Client:<br />
                mysql -u root -p &lt; database/database.sql
              </div>
              <p className="text-xs text-slate-400">
                Alternatively, open phpMyAdmin (http://localhost/phpmyadmin), create database <code>smart_network_db</code>, and click <strong>Import</strong> &rarr; select <code>database.sql</code>.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-cyan-400">Step 3: Create Python Virtual Environment & Install Packages</h4>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300">
                # Create virtual environment<br />
                python -m venv venv<br /><br />
                # Activate virtual environment:<br />
                # On Windows:<br />
                venv\Scripts\activate<br /><br />
                # On Linux / macOS:<br />
                source venv/bin/activate<br /><br />
                # Install requirements:<br />
                pip install -r requirements.txt
              </div>
            </div>

            {/* Step 4 */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-cyan-400">Step 4: Configure Database Password</h4>
              <p className="text-xs text-slate-300">
                Open <code>config.py</code> (or create a <code>.env</code> file) and ensure the password matches your MySQL root credentials:
              </p>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300">
                DB_HOST = 'localhost'<br />
                DB_USER = 'root'<br />
                DB_PASSWORD = ''  # or your password e.g. 'root' or 'admin123'<br />
                DB_NAME = 'smart_network_db'
              </div>
            </div>

            {/* Step 5 */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-cyan-400">Step 5: Run the Application</h4>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300">
                python app.py
              </div>
              <p className="text-xs text-emerald-400 font-medium">
                Open your browser at <strong>http://127.0.0.1:5000</strong>.
              </p>
            </div>

            {/* Testing Procedure */}
            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                How to Test During Viva / College Demonstration
              </h4>
              <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li><strong>Local Host Ping:</strong> Add a device with IP <code>127.0.0.1</code> (Localhost) &rarr; Status should instantly turn 🟢 ONLINE with ~1ms latency.</li>
                <li><strong>Gateway Ping:</strong> Add your local router gateway (e.g. <code>192.168.1.1</code> or <code>192.168.0.1</code>) &rarr; Status will show 🟢 ONLINE with ~2-15ms latency.</li>
                <li><strong>Public WAN Ping:</strong> Add <code>8.8.8.8</code> (Google DNS) or <code>1.1.1.1</code> (Cloudflare) &rarr; Status will turn 🟢 ONLINE.</li>
                <li><strong>Simulate Failure:</strong> Add an unreachable test IP (e.g. <code>192.168.1.249</code>) or toggle "Break Link" &rarr; Within 10 seconds, status will transition to 🔴 OFFLINE, audio alert siren will sound, and a Critical Alert card will appear!</li>
                <li><strong>Simulate Recovery:</strong> Change IP or toggle "Restore Link" &rarr; Status turns 🟢 ONLINE, recovery chime plays, and exact downtime duration (e.g. "1 min 12s") is calculated and stored.</li>
              </ol>
            </div>

          </div>
        </div>
      )}

      {/* TAB 5: Viva Voce Q&A */}
      {activeSubTab === 'viva' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl">
            <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              Comprehensive Viva Voce Questions and Model Answers (20 Q&As)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Top questions frequently asked by external project examiners for network monitoring mini-projects.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "1. What is the core objective of the Smart Network Alert and Notification System?",
                a: "The core objective is to automate real-time availability and latency monitoring of IP-enabled network devices (routers, switches, servers, workstations) and promptly alert administrators of connection failures and downtime durations without manual intervention."
              },
              {
                q: "2. How does the system determine whether a network device is Online or Offline?",
                a: "It utilizes the DeviceChecker module which executes ICMP Echo Request packets (native OS ping command) and TCP socket three-way handshakes (connect_ex on specified service ports). If the packet receives an ICMP Echo Reply within the timeout window, the host is marked ONLINE with latency in ms; otherwise, it is classified as OFFLINE."
              },
              {
                q: "3. Why do we support both ICMP Ping and TCP Socket checks?",
                a: "Many enterprise firewalls and cloud servers (like Windows Firewall or AWS Security Groups) deliberately block ICMP echo requests for security hardening. A TCP socket probe to a designated open port (e.g., port 80/443 for web servers, port 22 for SSH, port 3306 for MySQL) ensures availability can still be verified accurately."
              },
              {
                q: "4. How is downtime calculated when an offline device recovers?",
                a: "When a device transitions from ONLINE to OFFLINE, the system captures the failure start timestamp in self.failure_tracker[device_id]. When the device subsequently responds again, the recovery timestamp is subtracted from the failure start timestamp, producing total downtime in seconds, which is then formatted into human-readable text (e.g., '2 minutes 15 seconds')."
              },
              {
                q: "5. What role does Python's threading library play in this project?",
                a: "The network scanner runs in a background daemon thread (NetworkMonitor) parallel to the main Flask HTTP request handling thread. This prevents the web interface from freezing or lagging while network ping calls are waiting for timeouts."
              },
              {
                q: "6. Explain the database schema design and the tables used.",
                a: "The MySQL schema consists of 4 relational tables: 'devices' (stores host attributes and current status), 'monitoring_logs' (high-frequency audit log with foreign key to devices.id), 'alerts' (records failure and recovery alerts), and 'network_events' (logs lifecycle transitions like disconnects and connects)."
              },
              {
                q: "7. What is Network Uptime Percentage and how is it calculated?",
                a: "Uptime percentage measures network availability. On the dashboard it is calculated as: (Total Online Devices / Total Registered Devices) * 100. Over long periods, it is calculated as (Total Uptime Seconds / (Total Uptime Seconds + Total Downtime Seconds)) * 100."
              },
              {
                q: "8. What is Latency or Response Time, and why is it important?",
                a: "Latency is the round-trip time (RTT) in milliseconds for a data packet to travel from the monitoring server to the target device and back. High latency (>100ms on a LAN) signifies network congestion, degraded cabling, or CPU bottleneck on the host."
              },
              {
                q: "9. How does the system prevent alert spamming during an outage?",
                a: "The monitor checks the previous status stored in the database. A critical failure alert is ONLY inserted when a state change occurs (previous_status == 'ONLINE' and new_status == 'OFFLINE'). Subsequent checks while the host remains offline update telemetry without duplicate alert records."
              },
              {
                q: "10. What is an ICMP packet?",
                a: "ICMP stands for Internet Control Message Protocol. It operates at the Network Layer (Layer 3) of the OSI model and is used for network diagnostics and error reporting. Ping utilizes ICMP Type 8 (Echo Request) and Type 0 (Echo Reply)."
              },
              {
                q: "11. How does the frontend update status without refreshing the entire web page?",
                a: "The client frontend uses asynchronous polling (fetch / AJAX) calling endpoints like /api/stats and /devices/ping/<id>, dynamically updating HTML elements, badges, and Chart.js graphs via JavaScript."
              },
              {
                q: "12. What happens if the MySQL database connection drops?",
                a: "Database operations are wrapped in try...finally blocks with connection cleanup. If the database is temporarily unreachable, the monitor logs the exception to stdout and retries in the next polling cycle without crashing the daemon thread."
              },
              {
                q: "13. What is the difference between active monitoring and passive monitoring?",
                a: "Active monitoring (used here) actively injects test traffic (ping/socket packets) into the network to assess reachability. Passive monitoring observes existing traffic flows (e.g. packet sniffing with Wireshark or NetFlow) without generating probe packets."
              },
              {
                q: "14. What are the key advantages of Flask for this project over Django?",
                a: "Flask is a lightweight micro-framework with minimal overhead, making it ideal for mini-projects where custom background threads and simple REST API routes need to run alongside database operations without heavy boilerplate."
              },
              {
                q: "15. How can this project be extended for enterprise production use?",
                a: "By adding Celery/Redis for distributed asynchronous task queues, integrating SNMP v3 for hardware stats (temperature, bandwidth, CPU), sending SMS/email via Twilio/SendGrid, and implementing role-based access control (RBAC)."
              },
              {
                q: "16. What is MTBF and MTTR?",
                a: "MTBF (Mean Time Between Failures) is the average operational time elapsed between consecutive system failures. MTTR (Mean Time to Repair) is the average time required to troubleshoot and restore an offline component back to service."
              },
              {
                q: "17. Can this monitor devices outside the local network (WAN / Internet)?",
                a: "Yes. By entering public IPv4 addresses (such as 8.8.8.8 or 1.1.1.1) or Fully Qualified Domain Names (FQDNs), the system can monitor WAN gateways, cloud servers, and website hosts as long as internet routing is active."
              },
              {
                q: "18. What is the purpose of the ON DELETE CASCADE constraint in our SQL tables?",
                a: "It guarantees database referential integrity. When a device is removed from the 'devices' table, all corresponding child records in 'monitoring_logs', 'alerts', and 'network_events' are automatically deleted by the database engine."
              },
              {
                q: "19. How did you simulate network failure for testing?",
                a: "We implemented simulated link toggles (isSimulatedFailure / Break Link) and tested using unreachable IP addresses on the local subnet to verify that the failure detection, timestamp logging, audio warning, and recovery routines execute correctly."
              },
              {
                q: "20. How does the audio alert mechanism function?",
                a: "The frontend employs the HTML5 Web Audio API to synthesize real-time frequency waveforms (e.g., dual-tone sawtooth wave for critical failure siren, ascending sine wave chime for recovery) natively in the browser without requiring external audio MP3 files."
              }
            ].map((item, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-2">
                <h4 className="font-bold text-xs sm:text-sm text-cyan-300">
                  {item.q}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed pl-3 border-l-2 border-amber-500/50">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
