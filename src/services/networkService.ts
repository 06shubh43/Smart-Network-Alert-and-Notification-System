import { NetworkDevice, NetworkAlert, NetworkEvent, MonitoringLog, NetworkStats } from '../types/network';

const STORAGE_KEYS = {
  DEVICES: 'smart_network_devices_v1',
  ALERTS: 'smart_network_alerts_v1',
  EVENTS: 'smart_network_events_v1',
  LOGS: 'smart_network_logs_v1',
};

export const INITIAL_DEVICES: NetworkDevice[] = [
  {
    id: 'dev-1',
    name: 'Main Router',
    ipAddress: '192.168.1.1',
    type: 'Router',
    location: 'Server Room - Rack A1',
    status: 'ONLINE',
    latencyMs: 12,
    lastChecked: new Date().toISOString(),
    uptimePercentage: 99.8,
    totalUptimeSeconds: 86200,
    totalDowntimeSeconds: 200,
    currentDowntimeStartedAt: null,
    failureCount: 1,
    port: 80,
    macAddress: '00:1A:2B:3C:4D:01',
    isSimulatedFailure: false,
    consecutiveFailures: 0,
  },
  {
    id: 'dev-2',
    name: 'Core Switch 24P',
    ipAddress: '192.168.1.2',
    type: 'Switch',
    location: 'Server Room - Rack A2',
    status: 'ONLINE',
    latencyMs: 4,
    lastChecked: new Date().toISOString(),
    uptimePercentage: 99.9,
    totalUptimeSeconds: 86350,
    totalDowntimeSeconds: 50,
    currentDowntimeStartedAt: null,
    failureCount: 0,
    port: 22,
    macAddress: '00:1A:2B:3C:4D:02',
    isSimulatedFailure: false,
    consecutiveFailures: 0,
  },
  {
    id: 'dev-3',
    name: 'Primary Database Server',
    ipAddress: '192.168.1.10',
    type: 'Server',
    location: 'Data Center - Floor 2',
    status: 'ONLINE',
    latencyMs: 18,
    lastChecked: new Date().toISOString(),
    uptimePercentage: 99.4,
    totalUptimeSeconds: 85900,
    totalDowntimeSeconds: 500,
    currentDowntimeStartedAt: null,
    failureCount: 2,
    port: 3306,
    macAddress: '00:1A:2B:3C:4D:10',
    isSimulatedFailure: false,
    consecutiveFailures: 0,
  },
  {
    id: 'dev-4',
    name: 'Lab Workstation PC-01',
    ipAddress: '192.168.1.20',
    type: 'PC',
    location: 'Computer Lab 3 - Desk 12',
    status: 'OFFLINE',
    latencyMs: null,
    lastChecked: new Date(Date.now() - 45000).toISOString(),
    uptimePercentage: 92.1,
    totalUptimeSeconds: 79500,
    totalDowntimeSeconds: 6900,
    currentDowntimeStartedAt: new Date(Date.now() - 320000).toISOString(),
    failureCount: 4,
    port: 445,
    macAddress: '00:1A:2B:3C:4D:20',
    isSimulatedFailure: true,
    consecutiveFailures: 3,
  },
  {
    id: 'dev-5',
    name: 'Office Network Printer',
    ipAddress: '192.168.1.30',
    type: 'Printer',
    location: 'Admin Office - Floor 1',
    status: 'ONLINE',
    latencyMs: 25,
    lastChecked: new Date().toISOString(),
    uptimePercentage: 98.2,
    totalUptimeSeconds: 84800,
    totalDowntimeSeconds: 1600,
    currentDowntimeStartedAt: null,
    failureCount: 1,
    port: 9100,
    macAddress: '00:1A:2B:3C:4D:30',
    isSimulatedFailure: false,
    consecutiveFailures: 0,
  },
  {
    id: 'dev-6',
    name: 'Campus Wi-Fi AP 04',
    ipAddress: '192.168.1.15',
    type: 'Access Point',
    location: 'Library Reading Hall',
    status: 'ONLINE',
    latencyMs: 14,
    lastChecked: new Date().toISOString(),
    uptimePercentage: 97.9,
    totalUptimeSeconds: 84600,
    totalDowntimeSeconds: 1800,
    currentDowntimeStartedAt: null,
    failureCount: 2,
    port: 80,
    macAddress: '00:1A:2B:3C:4D:15',
    isSimulatedFailure: false,
    consecutiveFailures: 0,
  },
  {
    id: 'dev-7',
    name: 'Security CCTV Camera 08',
    ipAddress: '192.168.1.45',
    type: 'CCTV Camera',
    location: 'Main Campus Gate',
    status: 'ONLINE',
    latencyMs: 31,
    lastChecked: new Date().toISOString(),
    uptimePercentage: 99.1,
    totalUptimeSeconds: 85600,
    totalDowntimeSeconds: 800,
    currentDowntimeStartedAt: null,
    failureCount: 1,
    port: 554,
    macAddress: '00:1A:2B:3C:4D:45',
    isSimulatedFailure: false,
    consecutiveFailures: 0,
  },
  {
    id: 'dev-8',
    name: 'Public DNS Gateway',
    ipAddress: '8.8.8.8',
    type: 'Server',
    location: 'Cloud WAN Uplink',
    status: 'ONLINE',
    latencyMs: 22,
    lastChecked: new Date().toISOString(),
    uptimePercentage: 99.99,
    totalUptimeSeconds: 86390,
    totalDowntimeSeconds: 10,
    currentDowntimeStartedAt: null,
    failureCount: 0,
    port: 53,
    macAddress: '52:54:00:12:34:56',
    isSimulatedFailure: false,
    consecutiveFailures: 0,
  }
];

export const INITIAL_ALERTS: NetworkAlert[] = [
  {
    id: 'alert-1',
    deviceId: 'dev-4',
    deviceName: 'Lab Workstation PC-01',
    ipAddress: '192.168.1.20',
    severity: 'CRITICAL',
    type: 'FAILURE',
    title: '🔴 Network Alert: Device Offline',
    message: 'PC-01 cannot be reached via network ICMP probe. Status changed to OFFLINE.',
    timestamp: new Date(Date.now() - 320000).toISOString(),
    acknowledged: false,
  },
  {
    id: 'alert-2',
    deviceId: 'dev-3',
    deviceName: 'Primary Database Server',
    ipAddress: '192.168.1.10',
    severity: 'RECOVERY',
    type: 'RECOVERY',
    title: '🟢 Recovery Alert: Link Restored',
    message: 'Primary Database Server is back ONLINE. Response time: 18 ms.',
    downtimeFormatted: '2 minutes 15 seconds',
    timestamp: new Date(Date.now() - 1420000).toISOString(),
    acknowledged: true,
  },
  {
    id: 'alert-3',
    deviceId: 'dev-1',
    deviceName: 'Main Router',
    ipAddress: '192.168.1.1',
    severity: 'RECOVERY',
    type: 'RECOVERY',
    title: '🟢 Recovery Alert: Router Link Online',
    message: 'Main Router is back ONLINE. Connection verified with gateway.',
    downtimeFormatted: '3 minutes 20 seconds',
    timestamp: new Date(Date.now() - 3800000).toISOString(),
    acknowledged: true,
  }
];

export const INITIAL_EVENTS: NetworkEvent[] = [
  {
    id: 'ev-1',
    deviceId: 'dev-4',
    deviceName: 'Lab Workstation PC-01',
    ipAddress: '192.168.1.20',
    eventType: 'DISCONNECTED',
    description: 'Host unreachable. ICMP Echo request timeout (Request timed out).',
    timestamp: new Date(Date.now() - 320000).toISOString(),
    latencyMs: null,
  },
  {
    id: 'ev-2',
    deviceId: 'dev-3',
    deviceName: 'Primary Database Server',
    ipAddress: '192.168.1.10',
    eventType: 'CONNECTED',
    description: 'Connection re-established. Port 3306 and ICMP responding normally.',
    timestamp: new Date(Date.now() - 1420000).toISOString(),
    latencyMs: 18,
  },
  {
    id: 'ev-3',
    deviceId: 'dev-1',
    deviceName: 'Main Router',
    ipAddress: '192.168.1.1',
    eventType: 'CONNECTED',
    description: 'Gateway ARP verified. Default route restored.',
    timestamp: new Date(Date.now() - 3800000).toISOString(),
    latencyMs: 12,
  },
  {
    id: 'ev-4',
    deviceId: 'dev-7',
    deviceName: 'Security CCTV Camera 08',
    ipAddress: '192.168.1.45',
    eventType: 'DEVICE_ADDED',
    description: 'Device enrolled into surveillance monitoring subnet.',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    latencyMs: 31,
  }
];

export const INITIAL_LOGS: MonitoringLog[] = [
  {
    id: 'log-1',
    deviceId: 'dev-4',
    deviceName: 'Lab Workstation PC-01',
    ipAddress: '192.168.1.20',
    status: 'OFFLINE',
    latencyMs: null,
    failureTime: new Date(Date.now() - 320000).toISOString(),
    recoveryTime: null,
    downtimeSeconds: 320,
    downtimeFormatted: '5 mins 20 secs (ongoing)',
    timestamp: new Date().toISOString(),
  },
  {
    id: 'log-2',
    deviceId: 'dev-1',
    deviceName: 'Main Router',
    ipAddress: '192.168.1.1',
    status: 'ONLINE',
    latencyMs: 12,
    failureTime: null,
    recoveryTime: null,
    timestamp: new Date().toISOString(),
  },
  {
    id: 'log-3',
    deviceId: 'dev-3',
    deviceName: 'Primary Database Server',
    ipAddress: '192.168.1.10',
    status: 'ONLINE',
    latencyMs: 18,
    failureTime: new Date(Date.now() - 1555000).toISOString(),
    recoveryTime: new Date(Date.now() - 1420000).toISOString(),
    downtimeSeconds: 135,
    downtimeFormatted: '2 minutes 15 seconds',
    timestamp: new Date(Date.now() - 1420000).toISOString(),
  },
  {
    id: 'log-4',
    deviceId: 'dev-5',
    deviceName: 'Office Network Printer',
    ipAddress: '192.168.1.30',
    status: 'ONLINE',
    latencyMs: 25,
    failureTime: null,
    recoveryTime: null,
    timestamp: new Date().toISOString(),
  }
];

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)} sec${seconds === 1 ? '' : 's'}`;
  }
  const mins = Math.floor(seconds / 60);
  const remainingSecs = Math.round(seconds % 60);
  if (mins < 60) {
    return `${mins} min${mins === 1 ? '' : 's'} ${remainingSecs}s`;
  }
  const hours = Math.floor(mins / 60);
  const remainingMins = mins % 60;
  return `${hours} hr${hours === 1 ? '' : 's'} ${remainingMins}m`;
}

export class NetworkStorageService {
  static getDevices(): NetworkDevice[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DEVICES);
      return data ? JSON.parse(data) : INITIAL_DEVICES;
    } catch {
      return INITIAL_DEVICES;
    }
  }

  static saveDevices(devices: NetworkDevice[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.DEVICES, JSON.stringify(devices));
    } catch {
      // Ignore storage errors
    }
  }

  static getAlerts(): NetworkAlert[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ALERTS);
      return data ? JSON.parse(data) : INITIAL_ALERTS;
    } catch {
      return INITIAL_ALERTS;
    }
  }

  static saveAlerts(alerts: NetworkAlert[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
    } catch {
      // Ignore storage errors
    }
  }

  static getEvents(): NetworkEvent[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EVENTS);
      return data ? JSON.parse(data) : INITIAL_EVENTS;
    } catch {
      return INITIAL_EVENTS;
    }
  }

  static saveEvents(events: NetworkEvent[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
    } catch {
      // Ignore storage errors
    }
  }

  static getLogs(): MonitoringLog[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LOGS);
      return data ? JSON.parse(data) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  }

  static saveLogs(logs: MonitoringLog[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs.slice(0, 300))); // keep latest 300
    } catch {
      // Ignore storage errors
    }
  }

  static resetAll(): { devices: NetworkDevice[]; alerts: NetworkAlert[]; events: NetworkEvent[]; logs: MonitoringLog[] } {
    localStorage.removeItem(STORAGE_KEYS.DEVICES);
    localStorage.removeItem(STORAGE_KEYS.ALERTS);
    localStorage.removeItem(STORAGE_KEYS.EVENTS);
    localStorage.removeItem(STORAGE_KEYS.LOGS);
    return {
      devices: INITIAL_DEVICES,
      alerts: INITIAL_ALERTS,
      events: INITIAL_EVENTS,
      logs: INITIAL_LOGS,
    };
  }
}
