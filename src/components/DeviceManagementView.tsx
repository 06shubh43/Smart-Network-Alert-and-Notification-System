import React, { useState } from 'react';
import { NetworkDevice, DeviceType } from '../types/network';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  RotateCw, 
  Wifi, 
  WifiOff, 
  Router, 
  Activity, 
  Server, 
  Monitor, 
  Printer, 
  Radio, 
  Camera,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Filter
} from 'lucide-react';

interface DeviceManagementViewProps {
  devices: NetworkDevice[];
  onAddDevice: () => void;
  onEditDevice: (device: NetworkDevice) => void;
  onDeleteDevice: (deviceId: string) => void;
  onPingDevice: (deviceId: string) => void;
  onToggleFailure: (deviceId: string) => void;
  pingingDeviceId: string | null;
}

export const DeviceManagementView: React.FC<DeviceManagementViewProps> = ({
  devices,
  onAddDevice,
  onEditDevice,
  onDeleteDevice,
  onPingDevice,
  onToggleFailure,
  pingingDeviceId,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ONLINE' | 'OFFLINE'>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  const getDeviceIcon = (type: DeviceType) => {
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

  const filteredDevices = devices.filter((d) => {
    const matchesSearch = 
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.ipAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'ALL' || d.status === statusFilter;

    const matchesType = 
      typeFilter === 'ALL' || d.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Device Management & Inventory
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Register, configure polling endpoints, and trigger on-demand diagnostics
          </p>
        </div>

        <button
          onClick={onAddDevice}
          className="self-start sm:self-center px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-cyan-500/20 transition flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Device</span>
        </button>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by device name, IP address (e.g. 192.168.1.1), or location..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                statusFilter === 'ALL'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({devices.length})
            </button>
            <button
              onClick={() => setStatusFilter('ONLINE')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                statusFilter === 'ONLINE'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-emerald-400'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Online ({devices.filter(d => d.status === 'ONLINE').length})</span>
            </button>
            <button
              onClick={() => setStatusFilter('OFFLINE')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                statusFilter === 'OFFLINE'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'text-slate-400 hover:text-rose-400'
              }`}
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Offline ({devices.filter(d => d.status === 'OFFLINE').length})</span>
            </button>
          </div>

          {/* Type dropdown */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="ALL">All Types</option>
            <option value="Router">Routers</option>
            <option value="Switch">Switches</option>
            <option value="Server">Servers</option>
            <option value="PC">PCs / Workstations</option>
            <option value="Printer">Printers</option>
            <option value="Access Point">Access Points</option>
            <option value="CCTV Camera">CCTV Cameras</option>
          </select>
        </div>
      </div>

      {/* Devices Inventory Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/90 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Device Name</th>
                <th className="py-3.5 px-3">IP Address</th>
                <th className="py-3.5 px-3">Type</th>
                <th className="py-3.5 px-3">Location</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Latency</th>
                <th className="py-3.5 px-3">Uptime</th>
                <th className="py-3.5 px-3">Failures</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredDevices.length > 0 ? (
                filteredDevices.map((device) => {
                  const isPinging = pingingDeviceId === device.id;
                  const isOnline = device.status === 'ONLINE';
                  const isChecking = device.status === 'CHECKING';

                  return (
                    <tr 
                      key={device.id} 
                      className={`transition hover:bg-slate-800/40 ${
                        !isOnline && !isChecking ? 'bg-rose-950/15' : ''
                      }`}
                    >
                      {/* Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-slate-800 border border-slate-700/60 shrink-0">
                            {getDeviceIcon(device.type)}
                          </div>
                          <div>
                            <div className="font-semibold text-white tracking-tight flex items-center gap-2">
                              <span>{device.name}</span>
                              {device.isSimulatedFailure && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40 font-mono">
                                  Simulated Outage
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              {device.macAddress || 'No MAC bound'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* IP */}
                      <td className="py-3.5 px-3">
                        <code className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs">
                          {device.ipAddress}
                        </code>
                        {device.port && (
                          <span className="text-[11px] text-slate-400 ml-1 font-mono">:{device.port}</span>
                        )}
                      </td>

                      {/* Type */}
                      <td className="py-3.5 px-3">
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                          {device.type}
                        </span>
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-3 text-xs text-slate-300">
                        {device.location}
                      </td>

                      {/* Status */}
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
                      <td className="py-3.5 px-3 font-mono text-xs">
                        {device.latencyMs !== null ? (
                          <span className={`font-bold ${
                            device.latencyMs < 20 ? 'text-emerald-400' :
                            device.latencyMs < 50 ? 'text-cyan-400' : 'text-amber-400'
                          }`}>
                            {device.latencyMs} ms
                          </span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </td>

                      {/* Uptime % */}
                      <td className="py-3.5 px-3 font-mono text-xs text-slate-300">
                        {device.uptimePercentage}%
                      </td>

                      {/* Failures Count */}
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
                          {device.failureCount}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Manual Ping */}
                          <button
                            onClick={() => onPingDevice(device.id)}
                            disabled={isPinging}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                            title="Instant ping test"
                          >
                            <RotateCw className={`h-3.5 w-3.5 text-cyan-400 ${isPinging ? 'animate-spin' : ''}`} />
                          </button>

                          {/* Simulate Failure / Recover */}
                          <button
                            onClick={() => onToggleFailure(device.id)}
                            className={`p-1.5 rounded-lg border transition ${
                              device.status === 'OFFLINE'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25'
                                : 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
                            }`}
                            title={device.status === 'OFFLINE' ? "Restore link (Trigger recovery alert)" : "Cut connection (Trigger failure alert)"}
                          >
                            {device.status === 'OFFLINE' ? (
                              <Wifi className="h-3.5 w-3.5" />
                            ) : (
                              <WifiOff className="h-3.5 w-3.5" />
                            )}
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => onEditDevice(device)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                            title="Edit device configuration"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete ${device.name} (${device.ipAddress}) from monitoring?`)) {
                                onDeleteDevice(device.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/40 transition"
                            title="Remove device"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400 text-xs">
                    No devices match the specified filter or query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
