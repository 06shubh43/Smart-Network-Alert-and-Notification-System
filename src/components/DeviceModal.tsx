import React, { useState, useEffect } from 'react';
import { NetworkDevice, DeviceType } from '../types/network';
import { X, Server, Globe, MapPin, Hash, ShieldAlert } from 'lucide-react';

interface DeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (device: Partial<NetworkDevice>) => void;
  editingDevice: NetworkDevice | null;
}

const DEVICE_TYPES: DeviceType[] = [
  'Router',
  'Switch',
  'Server',
  'PC',
  'Printer',
  'Access Point',
  'Firewall',
  'CCTV Camera',
];

export const DeviceModal: React.FC<DeviceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingDevice,
}) => {
  const [name, setName] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [type, setType] = useState<DeviceType>('Server');
  const [location, setLocation] = useState('');
  const [port, setPort] = useState<string>('');
  const [macAddress, setMacAddress] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingDevice) {
      setName(editingDevice.name);
      setIpAddress(editingDevice.ipAddress);
      setType(editingDevice.type);
      setLocation(editingDevice.location);
      setPort(editingDevice.port ? String(editingDevice.port) : '');
      setMacAddress(editingDevice.macAddress || '');
    } else {
      setName('');
      setIpAddress('');
      setType('Server');
      setLocation('');
      setPort('');
      setMacAddress('');
    }
    setError(null);
  }, [editingDevice, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic IP validation regex (IPv4 or hostname)
    const ipTrimmed = ipAddress.trim();
    const nameTrimmed = name.trim();

    if (!nameTrimmed) {
      setError('Device Name is required.');
      return;
    }

    if (!ipTrimmed) {
      setError('IP Address is required.');
      return;
    }

    // Validate IPv4 format
    const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    if (!ipv4Regex.test(ipTrimmed) && ipTrimmed !== 'localhost') {
      setError('Please provide a valid IPv4 address (e.g. 192.168.1.10 or 8.8.8.8).');
      return;
    }

    onSave({
      ...(editingDevice ? { id: editingDevice.id } : {}),
      name: nameTrimmed,
      ipAddress: ipTrimmed,
      type,
      location: location.trim() || 'Main Campus Subnet',
      port: port ? parseInt(port, 10) : undefined,
      macAddress: macAddress.trim() || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">
                {editingDevice ? 'Edit Network Device' : 'Register New Network Device'}
              </h3>
              <p className="text-xs text-slate-400">
                Enroll host for automatic availability & latency probing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Device Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Device Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Core Switch 24P, Lab PC-01"
              required
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* IP Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                <Globe className="h-3 w-3 text-cyan-400" />
                <span>IP Address <span className="text-rose-400">*</span></span>
              </label>
              <input
                type="text"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                placeholder="e.g. 192.168.1.10"
                required
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
              />
            </div>

            {/* Device Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Device Type <span className="text-rose-400">*</span>
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as DeviceType)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
              >
                {DEVICE_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-slate-900">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
              <MapPin className="h-3 w-3 text-indigo-400" />
              <span>Location / Department</span>
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Server Room - Rack A1, Computer Lab 3"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* TCP Port */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                <Hash className="h-3 w-3 text-emerald-400" />
                <span>Service Port (Optional)</span>
              </label>
              <input
                type="number"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                placeholder="80, 443, 22, 3306"
                min={1}
                max={65535}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
              />
            </div>

            {/* MAC Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                MAC Address (Optional)
              </label>
              <input
                type="text"
                value={macAddress}
                onChange={(e) => setMacAddress(e.target.value)}
                placeholder="00:1A:2B:3C:4D:5E"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 transition"
            >
              {editingDevice ? 'Save Changes' : 'Enroll Device'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
