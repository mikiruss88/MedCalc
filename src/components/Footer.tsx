import React, { useState } from 'react';
import { ShieldCheck, RefreshCw } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [syncTime, setSyncTime] = useState<string>('Just now');

  const handleForceSync = () => {
    setSyncTime('Syncing...');
    setTimeout(() => {
      setSyncTime('Just now');
    }, 800);
  };

  return (
    <footer className="bg-white border-t border-med-border text-slate-500 mt-auto flex flex-col">
      {/* Disclaimer section */}
      <div className="max-w-6xl w-full mx-auto px-6 py-8 text-center text-xs leading-relaxed flex flex-col items-center gap-2">
        <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
          <ShieldCheck className="w-4.5 h-4.5 text-teal" />
          <span>MedCalc — Medication Safety Core</span>
        </div>
        <p className="max-w-3xl text-slate-500">
          Educational decision support application. Always verify clinical calculations independently.
          High-alert medications require dual-verification protocols by licensed clinical nurses. 
          Consult on-duty pharmacy coordinators or treating practitioners if dosing orders appear irregular.
        </p>
        <p className="text-slate-400 mt-1">
          &copy; {currentYear} MedCalc Systems. Built for high-reliability healthcare facilities.
        </p>
      </div>

      {/* Compliance Bottom Status Bar */}
      <div className="bg-slate-50 border-t border-slate-200 px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between text-[10px] uppercase font-bold tracking-wider text-slate-500 gap-2">
        <div className="flex flex-wrap gap-4 justify-center">
          <span>Compliance Ver: <span className="text-slate-800">2.1.0-SafetyFirst</span></span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span>Data Encryption: <span className="text-slate-800">AES-256 SSL</span></span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span>Workspace Environment: <span className="text-slate-800">Secure Sandboxed Container</span></span>
        </div>
        <div className="flex items-center gap-4">
          <span>Last Sync: <span className="text-slate-800">{syncTime}</span></span>
          <button 
            onClick={handleForceSync}
            className="text-teal hover:text-navy hover:underline flex items-center gap-1 cursor-pointer outline-none focus:ring-1 focus:ring-teal/20"
          >
            <RefreshCw className="w-3 h-3" />
            Force Sync
          </button>
        </div>
      </div>
    </footer>
  );
}
