export type DeviceType = 
  | 'Router' 
  | 'Switch' 
  | 'Server' 
  | 'PC' 
  | 'Printer' 
  | 'Access Point' 
  | 'Firewall' 
  | 'CCTV Camera';

export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'CHECKING';

export interface NetworkDevice {
  id: string;
  name: string;
  ipAddress: string;
  type: DeviceType;
  location: string;
  status: DeviceStatus;
  latencyMs: number | null; // null if offline or checking
  lastChecked: string;
  uptimePercentage: number;
  totalUptimeSeconds: number;
  totalDowntimeSeconds: number;
  currentDowntimeStartedAt: string | null;
  failureCount: number;
  macAddress?: string;
  port?: number;
  isSimulatedFailure?: boolean; // For manual failure demonstration
  consecutiveFailures: number;
}

export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'RECOVERY' | 'INFO';

export interface NetworkAlert {
  id: string;
  deviceId: string;
  deviceName: string;
  ipAddress: string;
  severity: AlertSeverity;
  type: 'FAILURE' | 'RECOVERY' | 'HIGH_LATENCY' | 'PACKET_LOSS';
  title: string;
  message: string;
  timestamp: string;
  downtimeFormatted?: string;
  acknowledged: boolean;
}

export interface NetworkEvent {
  id: string;
  deviceId: string;
  deviceName: string;
  ipAddress: string;
  eventType: 'DISCONNECTED' | 'CONNECTED' | 'LATENCY_SPIKE' | 'DEVICE_ADDED' | 'DEVICE_REMOVED';
  description: string;
  timestamp: string;
  latencyMs?: number | null;
}

export interface MonitoringLog {
  id: string;
  deviceId: string;
  deviceName: string;
  ipAddress: string;
  status: DeviceStatus;
  latencyMs: number | null;
  failureTime?: string | null;
  recoveryTime?: string | null;
  downtimeSeconds?: number;
  downtimeFormatted?: string;
  timestamp: string;
}

export interface NetworkStats {
  totalDevices: number;
  onlineDevices: number;
  offlineDevices: number;
  checkingDevices: number;
  failedDevices: number;
  networkUptimePercentage: number;
  avgLatencyMs: number;
  activeAlertsCount: number;
  lastScanTimestamp: string;
}
