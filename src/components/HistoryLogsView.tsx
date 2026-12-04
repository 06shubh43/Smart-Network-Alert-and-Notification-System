import React, { useState } from 'react';
import { MonitoringLog, NetworkDevice } from '../types/network';
import { 
  History, 
  Search, 
  Download, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Calendar,
  Filter,
  FileSpreadsheet
} from 'lucide-react';

interface HistoryLogsViewProps {
  logs: MonitoringLog[];
  devices: NetworkDevice[];
  onClearLogs: () => void;
}

export const HistoryLogsView: React.FC<HistoryLogsViewProps> = ({
  logs,
  devices,
  onClearLogs,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ONLINE' | 'OFFLINE'>('ALL');
  const [deviceFilter, setDeviceFilter] = useState<string>('ALL');

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.deviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ipAddress.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'ALL' || log.status === statusFilter;

    const matchesDevice = 
      deviceFilter === 'ALL' || log.deviceId === deviceFilter;

    return matchesSearch && matchesStatus && matchesDevice;
  });

  const exportToCSV = () => {
    if (filteredLogs.length === 0) return;

    const headers = [
      'Timestamp',
      'Device Name',
      'IP Address',
      'Status',
      'Response Time (ms)',
      'Failure Time',
      'Recovery Time',
      'Downtime'
    ];

    const rows = filteredLogs.map((l) => [
      `"${new Date(l.timestamp).toLocaleString()}"`,
      `"${l.deviceName}"`,
      `"${l.ipAddress}"`,
      `"${l.status}"`,
      l.latencyMs !== null ? l.latencyMs : '',
      l.failureTime ? `"${new Date(l.failureTime).toLocaleString()}"` : '',
      l.recoveryTime ? `"${new Date(l.recoveryTime).toLocaleString()}"` : '',
      `"${l.downtimeFormatted || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `network_monitoring_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Monitoring History & Audit Logs</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {logs.length} records
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Chronological audit trail of availability probes, failure detection events, and downtime calculations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportToCSV}
            disabled={filteredLogs.length === 0}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center gap-2 disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => {
              if (confirm('Clear all monitoring history logs?')) {
                onClearLogs();
              }
            }}
            className="px-3 py-2 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 text-xs font-medium rounded-xl border border-slate-700 hover:border-rose-500/40 transition"
            title="Purge logs"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search logs by device name or IP address..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'ONLINE' | 'OFFLINE')}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="ONLINE">Online Probes Only</option>
            <option value="OFFLINE">Outage Logs Only</option>
          </select>

          <select
            value={deviceFilter}
            onChange={(e) => setDeviceFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="ALL">All Devices</option>
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.ipAddress})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/90 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-3">Device Name</th>
                <th className="py-3.5 px-3">IP Address</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Response Time</th>
                <th className="py-3.5 px-3">Failure Time</th>
                <th className="py-3.5 px-3">Recovery Time</th>
                <th className="py-3.5 px-4">Downtime Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans text-xs">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => {
                  const isOnline = log.status === 'ONLINE';

                  return (
                    <tr 
                      key={log.id} 
                      className={`transition hover:bg-slate-800/40 ${
                        !isOnline ? 'bg-rose-950/15' : ''
                      }`}
                    >
                      {/* Timestamp */}
                      <td className="py-3 px-4 font-mono text-slate-300">
                        {new Date(log.timestamp).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </td>

                      {/* Device Name */}
                      <td className="py-3 px-3 font-semibold text-white">
                        {log.deviceName}
                      </td>

                      {/* IP */}
                      <td className="py-3 px-3">
                        <code className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 font-mono">
                          {log.ipAddress}
                        </code>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        {isOnline ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                            <span>ONLINE</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/40">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-400"></span>
                            <span>OFFLINE</span>
                          </span>
                        )}
                      </td>

                      {/* Response Time */}
                      <td className="py-3 px-3 font-mono">
                        {log.latencyMs !== null ? (
                          <span className="text-cyan-300 font-semibold">{log.latencyMs} ms</span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </td>

                      {/* Failure Time */}
                      <td className="py-3 px-3 font-mono text-slate-400">
                        {log.failureTime ? (
                          new Date(log.failureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                        ) : '-'}
                      </td>

                      {/* Recovery Time */}
                      <td className="py-3 px-3 font-mono text-slate-400">
                        {log.recoveryTime ? (
                          new Date(log.recoveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                        ) : '-'}
                      </td>

                      {/* Downtime */}
                      <td className="py-3 px-4">
                        {log.downtimeFormatted ? (
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium">
                            {log.downtimeFormatted}
                          </span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No log records match your filter criteria.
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
