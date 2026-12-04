import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  NetworkDevice, 
  NetworkAlert, 
  NetworkEvent, 
  MonitoringLog, 
  NetworkStats 
} from './types/network';
import { 
  NetworkStorageService, 
  formatDuration 
} from './services/networkService';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { DeviceManagementView } from './components/DeviceManagementView';
import { AlertsView } from './components/AlertsView';
import { HistoryLogsView } from './components/HistoryLogsView';
import { TopologyView } from './components/TopologyView';
import { CollegeKitView } from './components/CollegeKitView';
import { DeviceModal } from './components/DeviceModal';
import { ToastNotification } from './components/ToastNotification';
import { playAlertSound } from './utils/audioAlerts';

export default function App() {
  const [devices, setDevices] = useState<NetworkDevice[]>(() => NetworkStorageService.getDevices());
  const [alerts, setAlerts] = useState<NetworkAlert[]>(() => NetworkStorageService.getAlerts());
  const [events, setEvents] = useState<NetworkEvent[]>(() => NetworkStorageService.getEvents());
  const [logs, setLogs] = useState<MonitoringLog[]>(() => NetworkStorageService.getLogs());

  const [activeTab, setActiveTab] = useState<'dashboard' | 'devices' | 'alerts' | 'history' | 'topology' | 'college-kit'>('dashboard');
  const [isMonitoring, setIsMonitoring] = useState<boolean>(true);
  const [intervalSec, setIntervalSec] = useState<number>(5);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  
  const [pingingDeviceId, setPingingDeviceId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingDevice, setEditingDevice] = useState<NetworkDevice | null>(null);
  const [toastAlert, setToastAlert] = useState<NetworkAlert | null>(null);

  // Sync to local storage
  useEffect(() => {
    NetworkStorageService.saveDevices(devices);
  }, [devices]);

  useEffect(() => {
    NetworkStorageService.saveAlerts(alerts);
  }, [alerts]);

  useEffect(() => {
    NetworkStorageService.saveEvents(events);
  }, [events]);

  useEffect(() => {
    NetworkStorageService.saveLogs(logs);
  }, [logs]);

  // Compute live Network Stats
  const stats: NetworkStats = useMemo(() => {
    const total = devices.length;
    const online = devices.filter(d => d.status === 'ONLINE').length;
    const offline = devices.filter(d => d.status === 'OFFLINE').length;
    const checking = devices.filter(d => d.status === 'CHECKING').length;
    const failed = devices.filter(d => d.failureCount > 0).length;
    const uptimePct = total > 0 ? Number(((online / total) * 100).toFixed(1)) : 100;

    const latencies = devices
      .filter(d => d.status === 'ONLINE' && d.latencyMs !== null)
      .map(d => d.latencyMs as number);
    
    const avgLatency = latencies.length > 0
      ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      : 0;

    const activeAlerts = alerts.filter(a => !a.acknowledged).length;

    return {
      totalDevices: total,
      onlineDevices: online,
      offlineDevices: offline,
      checkingDevices: checking,
      failedDevices: failed,
      networkUptimePercentage: uptimePct,
      avgLatencyMs: avgLatency,
      activeAlertsCount: activeAlerts,
      lastScanTimestamp: new Date().toISOString(),
    };
  }, [devices, alerts]);

  // Helper to trigger alert sound safely
  const triggerAudio = useCallback((type: 'FAILURE' | 'RECOVERY') => {
    if (soundEnabled) {
      playAlertSound(type);
    }
  }, [soundEnabled]);

  // Core monitoring scan tick function
  const executeScan = useCallback(() => {
    const now = new Date();
    const nowIso = now.toISOString();

    setDevices(prevDevices => {
      const newAlerts: NetworkAlert[] = [];
      const newEvents: NetworkEvent[] = [];
      const newLogs: MonitoringLog[] = [];

      const updated = prevDevices.map(dev => {
        // If device has simulated failure active, it fails
        const shouldBeOffline = dev.isSimulatedFailure === true;
        const previousStatus = dev.status;

        if (shouldBeOffline) {
          // It's offline
          if (previousStatus !== 'OFFLINE') {
            // TRANSITION TO OFFLINE (FAILURE DETECTED)
            const failureTime = nowIso;
            const alertId = `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            const alert: NetworkAlert = {
              id: alertId,
              deviceId: dev.id,
              deviceName: dev.name,
              ipAddress: dev.ipAddress,
              severity: 'CRITICAL',
              type: 'FAILURE',
              title: `🔴 Network Alert: ${dev.name} is Offline`,
              message: `Device ${dev.name} (${dev.ipAddress}) failed availability probe. Host unreachable.`,
              timestamp: nowIso,
              acknowledged: false,
            };
            newAlerts.push(alert);

            newEvents.push({
              id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              deviceId: dev.id,
              deviceName: dev.name,
              ipAddress: dev.ipAddress,
              eventType: 'DISCONNECTED',
              description: 'ICMP Echo request timeout (Request timed out).',
              timestamp: nowIso,
              latencyMs: null,
            });

            newLogs.push({
              id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              deviceId: dev.id,
              deviceName: dev.name,
              ipAddress: dev.ipAddress,
              status: 'OFFLINE',
              latencyMs: null,
              failureTime: failureTime,
              recoveryTime: null,
              timestamp: nowIso,
            });

            triggerAudio('FAILURE');
            setToastAlert(alert);

            return {
              ...dev,
              status: 'OFFLINE' as const,
              latencyMs: null,
              lastChecked: nowIso,
              currentDowntimeStartedAt: failureTime,
              failureCount: dev.failureCount + 1,
              consecutiveFailures: dev.consecutiveFailures + 1,
            };
          } else {
            // Already offline, update last checked
            return {
              ...dev,
              lastChecked: nowIso,
              totalDowntimeSeconds: dev.totalDowntimeSeconds + intervalSec,
            };
          }
        } else {
          // Device should be ONLINE
          // Generate natural latency jitter between 4ms and 35ms
          const baseLatency = dev.type === 'Switch' ? 4 : dev.type === 'Router' ? 10 : 18;
          const jitter = Math.floor(Math.random() * 8) - 4;
          const currentLatency = Math.max(2, baseLatency + jitter);

          if (previousStatus === 'OFFLINE') {
            // TRANSITION TO ONLINE (RECOVERY DETECTED)
            const downtimeStart = dev.currentDowntimeStartedAt ? new Date(dev.currentDowntimeStartedAt).getTime() : now.getTime() - 60000;
            const downtimeSeconds = Math.max(1, Math.round((now.getTime() - downtimeStart) / 1000));
            const formattedDowntime = formatDuration(downtimeSeconds);

            const alertId = `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            const alert: NetworkAlert = {
              id: alertId,
              deviceId: dev.id,
              deviceName: dev.name,
              ipAddress: dev.ipAddress,
              severity: 'RECOVERY',
              type: 'RECOVERY',
              title: `🟢 Recovery Alert: ${dev.name} is Online`,
              message: `Device ${dev.name} (${dev.ipAddress}) restored connection. Latency: ${currentLatency} ms.`,
              downtimeFormatted: formattedDowntime,
              timestamp: nowIso,
              acknowledged: false,
            };
            newAlerts.push(alert);

            newEvents.push({
              id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              deviceId: dev.id,
              deviceName: dev.name,
              ipAddress: dev.ipAddress,
              eventType: 'CONNECTED',
              description: `Connection re-established after ${formattedDowntime}. Handshake successful.`,
              timestamp: nowIso,
              latencyMs: currentLatency,
            });

            newLogs.push({
              id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              deviceId: dev.id,
              deviceName: dev.name,
              ipAddress: dev.ipAddress,
              status: 'ONLINE',
              latencyMs: currentLatency,
              failureTime: dev.currentDowntimeStartedAt,
              recoveryTime: nowIso,
              downtimeSeconds: downtimeSeconds,
              downtimeFormatted: formattedDowntime,
              timestamp: nowIso,
            });

            triggerAudio('RECOVERY');
            setToastAlert(alert);

            return {
              ...dev,
              status: 'ONLINE' as const,
              latencyMs: currentLatency,
              lastChecked: nowIso,
              currentDowntimeStartedAt: null,
              totalDowntimeSeconds: dev.totalDowntimeSeconds + downtimeSeconds,
              consecutiveFailures: 0,
            };
          } else {
            // Steady Online state
            return {
              ...dev,
              status: 'ONLINE' as const,
              latencyMs: currentLatency,
              lastChecked: nowIso,
              totalUptimeSeconds: dev.totalUptimeSeconds + intervalSec,
            };
          }
        }
      });

      // Update alerts, events, and logs if any transitions occurred
      if (newAlerts.length > 0) {
        setAlerts(prev => [...newAlerts, ...prev].slice(0, 100));
      }
      if (newEvents.length > 0) {
        setEvents(prev => [...newEvents, ...prev].slice(0, 100));
      }
      if (newLogs.length > 0) {
        setLogs(prev => [...newLogs, ...prev].slice(0, 300));
      }

      return updated;
    });
  }, [intervalSec, triggerAudio]);

  // Periodic Monitoring Interval
  useEffect(() => {
    if (!isMonitoring) return;

    const timer = setInterval(() => {
      executeScan();
    }, intervalSec * 1000);

    return () => clearInterval(timer);
  }, [isMonitoring, intervalSec, executeScan]);

  // On-demand Ping for a single device
  const handlePingDevice = useCallback((deviceId: string) => {
    setPingingDeviceId(deviceId);

    // Set status to CHECKING briefly
    setDevices(prev => prev.map(d => d.id === deviceId ? { ...d, status: 'CHECKING' } : d));

    setTimeout(() => {
      setDevices(prev => prev.map(d => {
        if (d.id !== deviceId) return d;

        const isDown = d.isSimulatedFailure === true;
        const latency = isDown ? null : Math.floor(Math.random() * 16) + 8;
        return {
          ...d,
          status: isDown ? 'OFFLINE' : 'ONLINE',
          latencyMs: latency,
          lastChecked: new Date().toISOString(),
        };
      }));
      setPingingDeviceId(null);
    }, 600);
  }, []);

  // Toggle failure simulation for a device (break cable / restore cable)
  const handleToggleFailure = useCallback((deviceId: string) => {
    setDevices(prev => prev.map(d => {
      if (d.id !== deviceId) return d;
      const willFail = !d.isSimulatedFailure;
      return {
        ...d,
        isSimulatedFailure: willFail,
      };
    }));

    // Trigger an immediate scan on next microtask so the user sees the alert immediately
    setTimeout(() => {
      executeScan();
    }, 100);
  }, [executeScan]);

  // Quick simulate failure on random online device
  const handleQuickSimulateFailure = useCallback(() => {
    const onlineDevs = devices.filter(d => !d.isSimulatedFailure && d.status === 'ONLINE');
    if (onlineDevs.length > 0) {
      const target = onlineDevs[Math.floor(Math.random() * onlineDevs.length)];
      handleToggleFailure(target.id);
    }
  }, [devices, handleToggleFailure]);

  // Quick restore all offline devices
  const handleQuickRestoreAll = useCallback(() => {
    setDevices(prev => prev.map(d => ({
      ...d,
      isSimulatedFailure: false,
    })));
    setTimeout(() => {
      executeScan();
    }, 100);
  }, [executeScan]);

  // Device CRUD Handlers
  const handleSaveDevice = (deviceData: Partial<NetworkDevice>) => {
    if (deviceData.id) {
      // Edit existing
      setDevices(prev => prev.map(d => d.id === deviceData.id ? { ...d, ...deviceData } : d));
      setEvents(prev => [{
        id: `ev-${Date.now()}`,
        deviceId: deviceData.id as string,
        deviceName: deviceData.name || 'Device',
        ipAddress: deviceData.ipAddress || '',
        eventType: 'CONNECTED',
        description: `Configuration parameters updated for ${deviceData.name}.`,
        timestamp: new Date().toISOString(),
      }, ...prev]);
    } else {
      // Add new
      const newId = `dev-${Date.now()}`;
      const newDevice: NetworkDevice = {
        id: newId,
        name: deviceData.name || 'New Device',
        ipAddress: deviceData.ipAddress || '192.168.1.100',
        type: deviceData.type || 'Server',
        location: deviceData.location || 'Local Subnet',
        status: 'ONLINE',
        latencyMs: 14,
        lastChecked: new Date().toISOString(),
        uptimePercentage: 100,
        totalUptimeSeconds: 0,
        totalDowntimeSeconds: 0,
        currentDowntimeStartedAt: null,
        failureCount: 0,
        port: deviceData.port,
        macAddress: deviceData.macAddress || `00:1A:2B:${Math.floor(Math.random()*90+10)}:${Math.floor(Math.random()*90+10)}:01`,
        isSimulatedFailure: false,
        consecutiveFailures: 0,
      };

      setDevices(prev => [...prev, newDevice]);
      setEvents(prev => [{
        id: `ev-${Date.now()}`,
        deviceId: newId,
        deviceName: newDevice.name,
        ipAddress: newDevice.ipAddress,
        eventType: 'DEVICE_ADDED',
        description: `Enrolled into active network monitoring subnet.`,
        timestamp: new Date().toISOString(),
        latencyMs: 14,
      }, ...prev]);
    }
  };

  const handleDeleteDevice = (deviceId: string) => {
    const dev = devices.find(d => d.id === deviceId);
    setDevices(prev => prev.filter(d => d.id !== deviceId));
    if (dev) {
      setEvents(prev => [{
        id: `ev-${Date.now()}`,
        deviceId,
        deviceName: dev.name,
        ipAddress: dev.ipAddress,
        eventType: 'DEVICE_REMOVED',
        description: `Device removed from active monitoring.`,
        timestamp: new Date().toISOString(),
      }, ...prev]);
    }
  };

  // Alert acknowledgment handlers
  const handleAcknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, acknowledged: true } : a));
  };

  const handleAcknowledgeAll = () => {
    setAlerts(prev => prev.map(a => ({ ...a, acknowledged: true })));
  };

  const handleClearAcknowledged = () => {
    setAlerts(prev => prev.filter(a => !a.acknowledged));
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  const handleResetDemoData = () => {
    if (confirm('Reset all network devices, alerts, and logs back to initial college demo data?')) {
      const reset = NetworkStorageService.resetAll();
      setDevices(reset.devices);
      setAlerts(reset.alerts);
      setEvents(reset.events);
      setLogs(reset.logs);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      
      {/* Top Header & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMonitoring={isMonitoring}
        setIsMonitoring={setIsMonitoring}
        intervalSec={intervalSec}
        setIntervalSec={setIntervalSec}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onScanNow={executeScan}
        onQuickSimulateFailure={handleQuickSimulateFailure}
        onQuickRestoreAll={handleQuickRestoreAll}
        activeAlertsCount={stats.activeAlertsCount}
        offlineCount={stats.offlineDevices}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {activeTab === 'dashboard' && (
          <DashboardView
            devices={devices}
            alerts={alerts}
            events={events}
            stats={stats}
            onPingDevice={handlePingDevice}
            onToggleFailure={handleToggleFailure}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onSelectTab={setActiveTab}
            pingingDeviceId={pingingDeviceId}
          />
        )}

        {activeTab === 'devices' && (
          <DeviceManagementView
            devices={devices}
            onAddDevice={() => {
              setEditingDevice(null);
              setIsModalOpen(true);
            }}
            onEditDevice={(device) => {
              setEditingDevice(device);
              setIsModalOpen(true);
            }}
            onDeleteDevice={handleDeleteDevice}
            onPingDevice={handlePingDevice}
            onToggleFailure={handleToggleFailure}
            pingingDeviceId={pingingDeviceId}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsView
            alerts={alerts}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onAcknowledgeAll={handleAcknowledgeAll}
            onClearAcknowledged={handleClearAcknowledged}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
          />
        )}

        {activeTab === 'history' && (
          <HistoryLogsView
            logs={logs}
            devices={devices}
            onClearLogs={handleClearLogs}
          />
        )}

        {activeTab === 'topology' && (
          <TopologyView
            devices={devices}
            onPingDevice={handlePingDevice}
            onToggleFailure={handleToggleFailure}
            pingingDeviceId={pingingDeviceId}
          />
        )}

        {activeTab === 'college-kit' && (
          <CollegeKitView />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-900/60 border-t border-slate-800 py-4 px-4 sm:px-8 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">Smart Network Alert and Notification System</span>
            <span>&bull;</span>
            <span>College Mini Project</span>
            <span>&bull;</span>
            <span className="text-cyan-400 font-mono">ICMP/Socket Engine</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleResetDemoData}
              className="text-slate-400 hover:text-white underline transition"
            >
              Reset Demo Data
            </button>
            <span className="text-slate-600">|</span>
            <button
              onClick={() => setActiveTab('college-kit')}
              className="text-amber-400 hover:text-amber-300 font-semibold transition"
            >
              Academic Submission Kit &rarr;
            </button>
          </div>
        </div>
      </footer>

      {/* Device Registration / Edit Modal */}
      <DeviceModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDevice(null);
        }}
        onSave={handleSaveDevice}
        editingDevice={editingDevice}
      />

      {/* Live Floating Toast Notification */}
      <ToastNotification
        toastAlert={toastAlert}
        onDismiss={() => setToastAlert(null)}
        onViewAlerts={() => {
          setToastAlert(null);
          setActiveTab('alerts');
        }}
      />

    </div>
  );
}
