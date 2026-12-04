import React from 'react';
import { 
  Activity, 
  LayoutDashboard, 
  Server, 
  Bell, 
  History, 
  Network, 
  GraduationCap, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  RotateCw,
  AlertTriangle,
  CheckCircle2,
  Zap
} from 'lucide-react';

interface HeaderProps {
  activeTab: 'dashboard' | 'devices' | 'alerts' | 'history' | 'topology' | 'college-kit';
  setActiveTab: (tab: 'dashboard' | 'devices' | 'alerts' | 'history' | 'topology' | 'college-kit') => void;
  isMonitoring: boolean;
  setIsMonitoring: (val: boolean) => void;
  intervalSec: number;
  setIntervalSec: (val: number) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  onScanNow: () => void;
  onQuickSimulateFailure: () => void;
  onQuickRestoreAll: () => void;
  activeAlertsCount: number;
  offlineCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isMonitoring,
  setIsMonitoring,
  intervalSec,
  setIntervalSec,
  soundEnabled,
  setSoundEnabled,
  onScanNow,
  onQuickSimulateFailure,
  onQuickRestoreAll,
  activeAlertsCount,
  offlineCount,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md bg-slate-900/90">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Project Title */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-emerald-500 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Activity className="h-5 w-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-white tracking-tight">Smart Network Alert</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  College Mini Project
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Automated Availability & Failure Detection Engine
              </p>
            </div>
          </div>

          {/* Monitoring Controls & Quick Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Auto-monitoring status toggle */}
            <div className="hidden md:flex items-center bg-slate-950 border border-slate-800 rounded-lg p-1 text-xs">
              <button
                onClick={() => setIsMonitoring(!isMonitoring)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition ${
                  isMonitoring 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
                title={isMonitoring ? "Click to pause automated scans" : "Click to resume automated scans"}
              >
                {isMonitoring ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <Play className="h-3 w-3 fill-emerald-400" />
                    <span>Live ({intervalSec}s)</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>Paused</span>
                  </>
                )}
              </button>

              <select 
                value={intervalSec} 
                onChange={(e) => setIntervalSec(Number(e.target.value))}
                className="bg-transparent text-slate-300 px-1 py-0.5 outline-none text-xs cursor-pointer"
                title="Polling Interval"
              >
                <option value={3} className="bg-slate-900">3s</option>
                <option value={5} className="bg-slate-900">5s</option>
                <option value={10} className="bg-slate-900">10s</option>
                <option value={30} className="bg-slate-900">30s</option>
              </select>
            </div>

            {/* Manual Scan Now */}
            <button
              onClick={onScanNow}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              title="Trigger instant probe on all devices"
            >
              <RotateCw className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Scan Now</span>
            </button>

            {/* Quick Simulation Menu */}
            <div className="hidden lg:flex items-center gap-1.5">
              <button
                onClick={onQuickSimulateFailure}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition"
                title="Simulate network outage on a random device to trigger alerts"
              >
                <Zap className="h-3.5 w-3.5 text-rose-400" />
                <span>Simulate Outage</span>
              </button>
              {offlineCount > 0 && (
                <button
                  onClick={onQuickRestoreAll}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition"
                  title="Restore all offline devices and trigger recovery notifications"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Restore All</span>
                </button>
              )}
            </div>

            {/* Sound Mute/Unmute */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-lg border text-xs transition ${
                soundEnabled 
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300' 
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
              title={soundEnabled ? "Audio Alert Chimes Enabled" : "Audio Alerts Muted"}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 sm:space-x-2 border-t border-slate-800/80 overflow-x-auto py-2 scrollbar-none">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('devices')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'devices'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Server className="h-4 w-4" />
            <span>Device Management</span>
          </button>

          <button
            onClick={() => setActiveTab('alerts')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap relative ${
              activeTab === 'alerts'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Bell className="h-4 w-4" />
            <span>Alerts & Notifications</span>
            {activeAlertsCount > 0 && (
              <span className="h-5 min-w-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {activeAlertsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Monitoring History & Logs</span>
          </button>

          <button
            onClick={() => setActiveTab('topology')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'topology'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Network className="h-4 w-4" />
            <span>Topology Map</span>
          </button>

          <button
            onClick={() => setActiveTab('college-kit')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
              activeTab === 'college-kit'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'text-amber-400/80 hover:text-amber-300 hover:bg-slate-800/50'
            }`}
          >
            <GraduationCap className="h-4 w-4 text-amber-400" />
            <span>College Submission Kit & Python Code</span>
          </button>
        </div>
      </div>
    </header>
  );
};
