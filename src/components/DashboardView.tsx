import React from 'react';
import { 
  NetworkDevice, 
  NetworkAlert, 
  NetworkEvent, 
  NetworkStats 
} from '../types/network';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertOctagon, 
  Zap, 
  RotateCw, 
  ShieldCheck, 
  ArrowUpRight,
  Wifi,
  WifiOff,
  Server,
  Router,
  Printer,
  Monitor,
  Camera,
  Activity,
  Radio
} from 'lucide-react';

interface DashboardViewProps {
  devices: NetworkDevice[];
  alerts: NetworkAlert[];
  events: NetworkEvent[];
  stats: NetworkStats;
  onPingDevice: (deviceId: string) => void;
  onToggleFailure: (deviceId: string) => void;
  onAcknowledgeAlert: (alertId: string) => void;
  onSelectTab: (tab: 'devices' | 'alerts' | 'history' | 'topology' | 'college-kit') => void;
  pingingDeviceId: string | null;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  devices,
  alerts,
  events,
  stats,
  onPingDevice,
  onToggleFailure,
  onAcknowledgeAlert,
  onSelectTab,
  pingingDeviceId,
}) => {
  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'Router': return <Router className="h-4 w-4 text-cyan-400" />;
      case 'Switch': return <Activity className="h-4 w-4 text-indigo-400" />;
      case 'Server': return <Server className="h-4 w-4 text-blue-400" />;
      case 'PC': return <Monitor className="h-4 w-4 text-violet-400" />;
      case 'Printer': return <Printer className="h-4 w-4 text-amber-400" />;
      case 'Access Point': return <Radio className="h-4 w-4 text-emerald-400" />;
      case 'CCTV Camera': return <Camera className="h-4 w-4 text-rose-400" />;
      default: return <Server className="h-4 w-4 text-slate-400" />;
    }
  };

  const recentAlerts = alerts.slice(0, 5);
  const recentEvents = events.slice(0, 6);

  return (
    <div className="space-y-6">
      
      {/* College Project Top Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-xs uppercase tracking-wider font-bold text-cyan-400">Continuous Network Telemetry</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Smart Network Alert and Notification System
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Monitors host reachability via ICMP & socket probes, tracks round-trip latency, automatically isolates network failures, and notifies administrators with downtime metrics.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start md:self-center">
            <button
              onClick={() => onSelectTab('college-kit')}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center gap-1.5"
            >
              <span>View College Report & Code</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Devices */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg relative overflow-hidden hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Devices</span>
            <div className="h-9 w-9 rounded-xl bg-slate-800/80 flex items-center justify-center text-cyan-400">
              <Server className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{stats.totalDevices}</span>
            <span className="text-xs text-slate-400">active nodes</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center gap-1.5">
            <span className="text-slate-300 font-medium">Routers, Switches, PCs, Servers</span>
          </div>
        </div>

        {/* Online Devices */}
        <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-lg relative overflow-hidden hover:border-emerald-500/50 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Online</span>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <CheckCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-400 tracking-tight">{stats.onlineDevices}</span>
            <span className="text-xs text-emerald-500/80">operational</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Avg latency: <strong className="text-emerald-300">{stats.avgLatencyMs} ms</strong></span>
          </div>
        </div>

        {/* Offline / Failed Devices */}
        <div className={`bg-slate-900/90 border rounded-2xl p-4 sm:p-5 shadow-lg relative overflow-hidden transition ${
          stats.offlineDevices > 0 ? 'border-rose-500/40 shadow-rose-950/20' : 'border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider">Offline / Failed</span>
            <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${
              stats.offlineDevices > 0 ? 'bg-rose-500/20 text-rose-400 animate-pulse' : 'bg-slate-800 text-slate-400'
            }`}>
              <XCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold tracking-tight ${
              stats.offlineDevices > 0 ? 'text-rose-400' : 'text-slate-300'
            }`}>
              {stats.offlineDevices}
            </span>
            <span className="text-xs text-slate-400">outage detected</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center gap-1.5">
            {stats.offlineDevices > 0 ? (
              <span className="text-rose-400 font-semibold flex items-center gap-1">
                <AlertOctagon className="h-3 w-3" /> Active alert triggered
              </span>
            ) : (
              <span className="text-slate-500">Zero active outages</span>
            )}
          </div>
        </div>

        {/* Network Availability / Uptime Percentage */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg relative overflow-hidden hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Network Uptime</span>
            <div className="h-9 w-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-cyan-300 tracking-tight">
              {stats.networkUptimePercentage}%
            </span>
            <span className="text-xs text-cyan-400/80">SLA rate</span>
          </div>
          {/* Progress bar */}
          <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, stats.networkUptimePercentage))}%` }}
            ></div>
          </div>
        </div>

      </div>

      {/* Main Grid: Device Status Table (Left) & Recent Alerts / Events (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Device Status Table - 8 Columns */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="h-3 w-3 rounded-full bg-cyan-400 animate-pulse"></div>
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Device Status & Availability
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 hidden sm:inline">Probing protocol:</span>
                <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                  ICMP Echo / TCP Socket
                </span>
                <button
                  onClick={() => onSelectTab('devices')}
                  className="text-cyan-400 hover:text-cyan-300 font-medium ml-1"
                >
                  Manage &rarr;
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/80 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Device</th>
                    <th className="py-3 px-3">IP Address</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Latency</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {devices.map((device) => {
                    const isPinging = pingingDeviceId === device.id;
                    const isOnline = device.status === 'ONLINE';
                    const isChecking = device.status === 'CHECKING';

                    return (
                      <tr 
                        key={device.id} 
                        className={`transition hover:bg-slate-800/40 ${
                          !isOnline && !isChecking ? 'bg-rose-950/10' : ''
                        }`}
                      >
                        {/* Device Name & Location */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-slate-800 border border-slate-700/60 shrink-0">
                              {getDeviceIcon(device.type)}
                            </div>
                            <div>
                              <div className="font-semibold text-white tracking-tight flex items-center gap-2">
                                <span>{device.name}</span>
                                {device.isSimulatedFailure && (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40 font-mono">
                                    Simulated Cut
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-400">
                                {device.location}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* IP Address */}
                        <td className="py-3.5 px-3">
                          <code className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs">
                            {device.ipAddress}
                          </code>
                          {device.port && (
                            <span className="text-[10px] text-slate-400 ml-1">:{device.port}</span>
                          )}
                        </td>

                        {/* Device Type */}
                        <td className="py-3.5 px-3">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700/60">
                            {device.type}
                          </span>
                        </td>

                        {/* Status Indicator */}
                        <td className="py-3.5 px-3">
                          {isOnline ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                              <span>ONLINE</span>
                            </span>
                          ) : isChecking ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping"></span>
                              <span>CHECKING</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse-offline">
                              <span className="h-2 w-2 rounded-full bg-rose-400"></span>
                              <span>OFFLINE</span>
                            </span>
                          )}
                        </td>

                        {/* Latency */}
                        <td className="py-3.5 px-3">
                          {device.latencyMs !== null ? (
                            <div className="flex items-center gap-1.5">
                              <span className={`font-mono text-xs font-bold ${
                                device.latencyMs < 20 ? 'text-emerald-400' :
                                device.latencyMs < 60 ? 'text-cyan-400' : 'text-amber-400'
                              }`}>
                                {device.latencyMs} ms
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs font-mono text-slate-500">-</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Manual Ping */}
                            <button
                              onClick={() => onPingDevice(device.id)}
                              disabled={isPinging}
                              className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition flex items-center gap-1 disabled:opacity-50"
                              title="Send immediate ping packet"
                            >
                              <RotateCw className={`h-3 w-3 text-cyan-400 ${isPinging ? 'animate-spin' : ''}`} />
                              <span className="hidden sm:inline">{isPinging ? 'Pinging' : 'Ping'}</span>
                            </button>

                            {/* Failure Simulation Toggle */}
                            <button
                              onClick={() => onToggleFailure(device.id)}
                              className={`px-2 py-1 rounded-md text-xs font-medium transition border ${
                                device.status === 'OFFLINE'
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                                  : 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
                              }`}
                              title={device.status === 'OFFLINE' ? "Simulate connection restoration" : "Simulate network cable pull or link failure"}
                            >
                              {device.status === 'OFFLINE' ? (
                                <span className="flex items-center gap-1">
                                  <Wifi className="h-3 w-3" />
                                  <span className="hidden md:inline">Restore</span>
                                </span>
                              ) : (
                                <span className="flex items-center gap-1">
                                  <WifiOff className="h-3 w-3" />
                                  <span className="hidden md:inline">Break Link</span>
                                </span>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Network Latency Overview Bar Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-cyan-400" />
                Response Time / Latency Spectrum (ms)
              </h3>
              <span className="text-xs text-slate-400">Green &lt; 20ms | Cyan &lt; 50ms | Amber &gt; 50ms</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 pt-1">
              {devices.map((d) => {
                const latency = d.latencyMs || 0;
                const isOff = d.status === 'OFFLINE';
                const heightPercent = isOff ? 8 : Math.min(100, Math.max(15, (latency / 60) * 100));

                return (
                  <div key={d.id} className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-2 flex flex-col items-center justify-between h-28">
                    <span className="text-[11px] font-mono font-bold text-slate-300 truncate w-full text-center">
                      {isOff ? 'OFFLINE' : `${latency}ms`}
                    </span>
                    
                    <div className="w-full flex items-end justify-center h-12 my-1">
                      <div 
                        className={`w-6 rounded-t-md transition-all duration-500 ${
                          isOff 
                            ? 'bg-rose-500/40 border-t-2 border-rose-500' 
                            : latency < 15 
                            ? 'bg-emerald-500/80' 
                            : latency < 35 
                            ? 'bg-cyan-500/80' 
                            : 'bg-amber-500/80'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      ></div>
                    </div>

                    <span className="text-[10px] text-slate-400 truncate w-full text-center" title={d.name}>
                      {d.name.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Alerts Feed & Recent Network Events - 4 Columns */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Recent Alerts Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertOctagon className="h-4 w-4 text-amber-400" />
                <h3 className="font-bold text-white text-sm">Recent Alerts</h3>
              </div>
              <button
                onClick={() => onSelectTab('alerts')}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
              >
                View All ({alerts.length})
              </button>
            </div>

            <div className="p-3 space-y-2.5 max-h-[380px] overflow-y-auto">
              {recentAlerts.length > 0 ? (
                recentAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-3 rounded-xl border text-xs transition relative ${
                      alert.type === 'FAILURE'
                        ? 'bg-rose-950/20 border-rose-500/40 text-rose-200'
                        : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="font-bold flex items-center gap-1.5">
                        {alert.type === 'FAILURE' ? (
                          <span className="h-2 w-2 rounded-full bg-rose-400 animate-pulse"></span>
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                        )}
                        <span>{alert.title}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">
                        {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-slate-300 text-[11px] leading-relaxed mb-2">
                      {alert.message}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800/80 pt-2">
                      <span className="font-mono">IP: {alert.ipAddress}</span>
                      {alert.downtimeFormatted && (
                        <span className="text-emerald-400 font-semibold">
                          Downtime: {alert.downtimeFormatted}
                        </span>
                      )}
                      {!alert.acknowledged && (
                        <button
                          onClick={() => onAcknowledgeAlert(alert.id)}
                          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium border border-slate-700"
                        >
                          Ack
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-slate-400 text-xs">
                  No alerts recorded yet. Network is healthy.
                </div>
              )}
            </div>
          </div>

          {/* Recent Network Events Stream */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-cyan-400" />
                <h3 className="font-bold text-white text-sm">Recent Network Events</h3>
              </div>
              <button
                onClick={() => onSelectTab('history')}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
              >
                Full History
              </button>
            </div>

            <div className="p-3 divide-y divide-slate-800/60 max-h-[300px] overflow-y-auto">
              {recentEvents.map((evt) => (
                <div key={evt.id} className="py-2.5 first:pt-1 last:pb-1 text-xs">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-semibold text-slate-200 truncate">{evt.deviceName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {evt.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
