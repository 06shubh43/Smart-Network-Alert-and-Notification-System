import React, { useState } from 'react';
import { NetworkAlert, AlertSeverity } from '../types/network';
import { 
  Bell, 
  CheckCheck, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Server, 
  ShieldAlert, 
  Volume2,
  VolumeX,
  Filter
} from 'lucide-react';
import { playAlertSound } from '../utils/audioAlerts';

interface AlertsViewProps {
  alerts: NetworkAlert[];
  onAcknowledgeAlert: (alertId: string) => void;
  onAcknowledgeAll: () => void;
  onClearAcknowledged: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  onAcknowledgeAlert,
  onAcknowledgeAll,
  onClearAcknowledged,
  soundEnabled,
  setSoundEnabled,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'CRITICAL' | 'RECOVERY'>('ALL');
  const [showAcknowledged, setShowAcknowledged] = useState<boolean>(true);

  const filteredAlerts = alerts.filter((a) => {
    const matchesSeverity = 
      filterSeverity === 'ALL' || a.severity === filterSeverity;
    const matchesAck = showAcknowledged || !a.acknowledged;
    return matchesSeverity && matchesAck;
  });

  const unacknowledgedCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <div className="space-y-6">
      
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Real-Time Alert & Notification Center</span>
            {unacknowledgedCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500 text-white animate-pulse">
                {unacknowledgedCount} unread
              </span>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Instant failure notifications with downtime metrics and link restoration chimes
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Sound alert test */}
          <button
            onClick={() => {
              playAlertSound('FAILURE');
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            title="Test failure siren audio chime"
          >
            <Volume2 className="h-3.5 w-3.5 text-rose-400" />
            <span>Test Sound</span>
          </button>

          {/* Acknowledge All */}
          {unacknowledgedCount > 0 && (
            <button
              onClick={onAcknowledgeAll}
              className="px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-semibold rounded-xl border border-cyan-500/40 transition flex items-center gap-1.5"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Acknowledge All</span>
            </button>
          )}

          {/* Clear Acknowledged */}
          <button
            onClick={onClearAcknowledged}
            className="px-3 py-1.5 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 text-xs font-medium rounded-xl border border-slate-700 transition flex items-center gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Purge Acked</span>
          </button>
        </div>
      </div>

      {/* College Project Example Formats Showcase */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Expected Alert Formats (College Demonstration Specifications)
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Example 1: Failure Alert */}
          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-rose-400 text-sm flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping"></span>
                🔴 Network Alert
              </span>
              <span className="text-[10px] text-slate-400 font-mono">10:35 PM</span>
            </div>
            <div className="text-xs space-y-1 text-slate-200 font-sans">
              <div><strong className="text-slate-400">Device:</strong> Main Router</div>
              <div><strong className="text-slate-400">IP:</strong> <code className="text-cyan-300">192.168.1.1</code></div>
              <div><strong className="text-slate-400">Status:</strong> <span className="text-rose-400 font-bold">Offline</span></div>
            </div>
            <p className="text-[11px] text-rose-300/80 pt-1 border-t border-rose-500/20">
              Triggered automatically when ICMP Echo or TCP probe encounters host unreachable timeout.
            </p>
          </div>

          {/* Example 2: Recovery Alert */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400 text-sm flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                🟢 Recovery Alert
              </span>
              <span className="text-[10px] text-slate-400 font-mono">10:37 PM</span>
            </div>
            <div className="text-xs space-y-1 text-slate-200 font-sans">
              <div><strong className="text-slate-400">Device:</strong> Main Router</div>
              <div><strong className="text-slate-400">IP:</strong> <code className="text-cyan-300">192.168.1.1</code></div>
              <div><strong className="text-slate-400">Status:</strong> <span className="text-emerald-400 font-bold">Online</span></div>
              <div><strong className="text-slate-400">Downtime:</strong> <span className="text-emerald-300 font-bold">2 minutes</span></div>
            </div>
            <p className="text-[11px] text-emerald-300/80 pt-1 border-t border-emerald-500/20">
              Calculates exact downtime duration between failure start timestamp and recovery detection.
            </p>
          </div>

        </div>
      </div>

      {/* Filter Options */}
      <div className="flex items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-3 flex-wrap">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Filter:</span>
          <button
            onClick={() => setFilterSeverity('ALL')}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              filterSeverity === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            All Alerts ({alerts.length})
          </button>
          <button
            onClick={() => setFilterSeverity('CRITICAL')}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              filterSeverity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'text-slate-400 hover:text-rose-400'
            }`}
          >
            Failures Only
          </button>
          <button
            onClick={() => setFilterSeverity('RECOVERY')}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              filterSeverity === 'RECOVERY' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-slate-400 hover:text-emerald-400'
            }`}
          >
            Recoveries Only
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={showAcknowledged}
            onChange={(e) => setShowAcknowledged(e.target.checked)}
            className="rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-0"
          />
          <span>Show acknowledged alerts</span>
        </label>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-3">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => {
            const isFailure = alert.type === 'FAILURE';

            return (
              <div
                key={alert.id}
                className={`p-4 sm:p-5 rounded-2xl border transition shadow-lg ${
                  isFailure
                    ? 'bg-rose-950/15 border-rose-500/40 hover:border-rose-500/60'
                    : 'bg-emerald-950/15 border-emerald-500/40 hover:border-emerald-500/60'
                } ${alert.acknowledged ? 'opacity-70' : ''}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl ${
                      isFailure ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {isFailure ? <ShieldAlert className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
                    </div>
                    <div>
                      <h4 className={`text-base font-bold ${isFailure ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {alert.title}
                      </h4>
                      <div className="text-xs text-slate-400 flex items-center gap-3">
                        <span>Device: <strong className="text-white">{alert.deviceName}</strong></span>
                        <span>IP: <code className="text-cyan-300 font-mono">{alert.ipAddress}</code></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>

                    {!alert.acknowledged ? (
                      <button
                        onClick={() => onAcknowledgeAlert(alert.id)}
                        className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
                      >
                        Acknowledge
                      </button>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
                        Acknowledged
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 mt-2 pl-0 sm:pl-11">
                  {alert.message}
                </p>

                {alert.downtimeFormatted && (
                  <div className="mt-3 pl-0 sm:pl-11 flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                      Calculated Outage Downtime: <strong>{alert.downtimeFormatted}</strong>
                    </span>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-2">
            <Bell className="h-10 w-10 text-slate-600 mx-auto" />
            <h4 className="text-base font-semibold text-slate-300">No alerts matching filter criteria</h4>
            <p className="text-xs text-slate-500">All registered network devices are responding within acceptable latency thresholds.</p>
          </div>
        )}
      </div>

    </div>
  );
};
