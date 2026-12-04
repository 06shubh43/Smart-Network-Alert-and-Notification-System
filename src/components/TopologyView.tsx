import React, { useState } from 'react';
import { NetworkDevice } from '../types/network';
import { 
  Network, 
  Router, 
  Activity, 
  Server, 
  Monitor, 
  Printer, 
  Radio, 
  Camera, 
  Globe, 
  CheckCircle2, 
  XCircle, 
  RotateCw, 
  Wifi, 
  WifiOff,
  Zap
} from 'lucide-react';

interface TopologyViewProps {
  devices: NetworkDevice[];
  onPingDevice: (deviceId: string) => void;
  onToggleFailure: (deviceId: string) => void;
  pingingDeviceId: string | null;
}

export const TopologyView: React.FC<TopologyViewProps> = ({
  devices,
  onPingDevice,
  onToggleFailure,
  pingingDeviceId,
}) => {
  const [selectedDevice, setSelectedDevice] = useState<NetworkDevice | null>(null);

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'Router': return <Router className="h-5 w-5" />;
      case 'Switch': return <Activity className="h-5 w-5" />;
      case 'Server': return <Server className="h-5 w-5" />;
      case 'PC': return <Monitor className="h-5 w-5" />;
      case 'Printer': return <Printer className="h-5 w-5" />;
      case 'Access Point': return <Radio className="h-5 w-5" />;
      case 'CCTV Camera': return <Camera className="h-5 w-5" />;
      default: return <Server className="h-5 w-5" />;
    }
  };

  const routerDevice = devices.find(d => d.type === 'Router') || devices[0];
  const switchDevice = devices.find(d => d.type === 'Switch') || devices[1];
  const peripheralDevices = devices.filter(d => d.id !== routerDevice?.id && d.id !== switchDevice?.id);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Network className="h-6 w-6 text-cyan-400" />
            <span>Interactive Network Topology Map</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Real-time visual node hierarchy with active link pulses and fault isolation
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400"></span> Online Link
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="h-2 w-2 rounded-full bg-rose-400 animate-ping"></span> Broken Link
          </span>
        </div>
      </div>

      {/* Topology Canvas */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none"></div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          
          {/* Level 1: Cloud WAN Gateway */}
          <div className="flex justify-center">
            <div className="flex flex-col items-center">
              <div className="px-4 py-2.5 rounded-2xl bg-slate-950 border border-cyan-500/40 text-cyan-400 flex items-center gap-2.5 shadow-lg shadow-cyan-500/10">
                <Globe className="h-5 w-5 animate-spin-slow" />
                <div>
                  <div className="font-bold text-xs text-white">Cloud WAN / ISP Gateway</div>
                  <div className="text-[10px] text-cyan-400 font-mono">0.0.0.0/0 (Internet)</div>
                </div>
              </div>
              {/* Vertical link connector */}
              <div className="h-8 w-0.5 bg-gradient-to-b from-cyan-500 to-indigo-500"></div>
            </div>
          </div>

          {/* Level 2: Core Router */}
          {routerDevice && (
            <div className="flex justify-center">
              <div className="flex flex-col items-center">
                <div 
                  onClick={() => setSelectedDevice(routerDevice)}
                  className={`cursor-pointer px-5 py-3 rounded-2xl border transition-all duration-300 shadow-xl flex items-center gap-3 ${
                    routerDevice.status === 'ONLINE'
                      ? 'bg-slate-950 border-emerald-500/50 hover:border-emerald-400 text-emerald-400'
                      : 'bg-rose-950/40 border-rose-500 hover:border-rose-400 text-rose-400 animate-pulse'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${routerDevice.status === 'ONLINE' ? 'bg-emerald-500/10' : 'bg-rose-500/20'}`}>
                    <Router className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-white flex items-center gap-2">
                      <span>{routerDevice.name}</span>
                      <span className={`h-2 w-2 rounded-full ${routerDevice.status === 'ONLINE' ? 'bg-emerald-400' : 'bg-rose-500'}`}></span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono">{routerDevice.ipAddress}</div>
                    <div className="text-[10px] text-slate-500">{routerDevice.location}</div>
                  </div>
                </div>
                {/* Vertical link connector */}
                <div className={`h-8 w-0.5 ${routerDevice.status === 'ONLINE' ? 'bg-emerald-500' : 'bg-rose-500 stroke-dasharray'}`}></div>
              </div>
            </div>
          )}

          {/* Level 3: Distribution Switch */}
          {switchDevice && (
            <div className="flex justify-center">
              <div className="flex flex-col items-center">
                <div 
                  onClick={() => setSelectedDevice(switchDevice)}
                  className={`cursor-pointer px-5 py-3 rounded-2xl border transition-all duration-300 shadow-xl flex items-center gap-3 ${
                    switchDevice.status === 'ONLINE'
                      ? 'bg-slate-950 border-indigo-500/50 hover:border-indigo-400 text-indigo-400'
                      : 'bg-rose-950/40 border-rose-500 hover:border-rose-400 text-rose-400 animate-pulse'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-indigo-500/10">
                    <Activity className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-white flex items-center gap-2">
                      <span>{switchDevice.name}</span>
                      <span className={`h-2 w-2 rounded-full ${switchDevice.status === 'ONLINE' ? 'bg-emerald-400' : 'bg-rose-500'}`}></span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono">{switchDevice.ipAddress}</div>
                    <div className="text-[10px] text-slate-500">Backbone Switching Fabric</div>
                  </div>
                </div>
                <div className="h-8 w-0.5 bg-slate-700"></div>
              </div>
            </div>
          )}

          {/* Level 4: Access Nodes / Subnet Peripherals */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            {peripheralDevices.map((d) => {
              const isOnline = d.status === 'ONLINE';

              return (
                <div
                  key={d.id}
                  onClick={() => setSelectedDevice(d)}
                  className={`cursor-pointer p-3 rounded-2xl border transition-all duration-200 flex flex-col items-center text-center relative group ${
                    isOnline
                      ? 'bg-slate-950 border-slate-800 hover:border-emerald-500/60'
                      : 'bg-rose-950/30 border-rose-500/70 hover:border-rose-400 animate-pulse-offline'
                  }`}
                >
                  {/* Status Indicator Dot */}
                  <span className={`absolute top-2.5 right-2.5 h-2 w-2 rounded-full ${
                    isOnline ? 'bg-emerald-400' : 'bg-rose-500'
                  }`}></span>

                  <div className={`p-2.5 rounded-xl mb-2 ${
                    isOnline ? 'bg-slate-800 text-slate-200 group-hover:text-cyan-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {getDeviceIcon(d.type)}
                  </div>

                  <span className="font-bold text-xs text-white truncate w-full" title={d.name}>
                    {d.name}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 mt-0.5">
                    {d.ipAddress}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1">
                    {isOnline ? `${d.latencyMs}ms` : 'DOWN'}
                  </span>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* Selected Device Quick Action Modal / Drawer */}
      {selectedDevice && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${selectedDevice.status === 'ONLINE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
              {getDeviceIcon(selectedDevice.type)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-white text-base">{selectedDevice.name}</h4>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  selectedDevice.status === 'ONLINE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}>
                  {selectedDevice.status}
                </span>
              </div>
              <div className="text-xs text-slate-400 flex items-center gap-3 mt-1">
                <span>IP: <code className="text-cyan-300 font-mono">{selectedDevice.ipAddress}</code></span>
                <span>Location: {selectedDevice.location}</span>
                <span>Uptime: {selectedDevice.uptimePercentage}%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <button
              onClick={() => onPingDevice(selectedDevice.id)}
              disabled={pingingDeviceId === selectedDevice.id}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            >
              <RotateCw className={`h-3.5 w-3.5 text-cyan-400 ${pingingDeviceId === selectedDevice.id ? 'animate-spin' : ''}`} />
              <span>Ping Node</span>
            </button>

            <button
              onClick={() => {
                onToggleFailure(selectedDevice.id);
                setSelectedDevice(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition flex items-center gap-1.5 ${
                selectedDevice.status === 'OFFLINE'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
              }`}
            >
              {selectedDevice.status === 'OFFLINE' ? (
                <>
                  <Wifi className="h-3.5 w-3.5" />
                  <span>Restore Connection</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>Cut Link (Simulate Failure)</span>
                </>
              )}
            </button>

            <button
              onClick={() => setSelectedDevice(null)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs rounded-xl"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
