import React from 'react';
import { ShieldCheck, Activity } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white border-b border-med-border px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-teal text-white rounded-lg flex items-center justify-center shadow-md shadow-blue-500/10 font-bold italic text-xl">
          S+
        </div>
        <h1 className="text-xl font-bold tracking-tight text-navy">
          Med<span className="text-teal font-semibold">Calc</span>
        </h1>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 shadow-xs">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            System Secured
          </span>
        </div>
      </div>
    </header>
  );
}
