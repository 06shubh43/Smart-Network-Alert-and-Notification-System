import React from 'react';
import { NetworkAlert } from '../types/network';
import { ShieldAlert, CheckCircle2, X } from 'lucide-react';

interface ToastNotificationProps {
  toastAlert: NetworkAlert | null;
  onDismiss: () => void;
  onViewAlerts: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  toastAlert,
  onDismiss,
  onViewAlerts,
}) => {
  if (!toastAlert) return null;

  const isFailure = toastAlert.type === 'FAILURE';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full animate-in slide-in-from-bottom-5 duration-300">
      <div className={`p-4 rounded-2xl shadow-2xl border backdrop-blur-md ${
        isFailure
          ? 'bg-rose-950/95 border-rose-500/60 text-white shadow-rose-950/50'
          : 'bg-emerald-950/95 border-emerald-500/60 text-white shadow-emerald-950/50'
      }`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-xl shrink-0 ${
              isFailure ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
            }`}>
              {isFailure ? <ShieldAlert className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm tracking-tight flex items-center gap-1.5">
                <span>{toastAlert.title}</span>
              </h4>
              <p className="text-xs text-slate-200 mt-1 leading-snug">
                {toastAlert.message}
              </p>
              <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-300">
                <span className="font-mono">IP: {toastAlert.ipAddress}</span>
                {toastAlert.downtimeFormatted && (
                  <span className="text-emerald-300 font-bold">
                    Downtime: {toastAlert.downtimeFormatted}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onDismiss}
            className="p-1 rounded-lg text-slate-400 hover:text-white transition shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
          <button
            onClick={onViewAlerts}
            className="text-[11px] font-bold text-white hover:underline flex items-center gap-1"
          >
            Open Alert Feed &rarr;
          </button>
          <span className="text-[10px] text-slate-400 font-mono">
            {new Date(toastAlert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};
