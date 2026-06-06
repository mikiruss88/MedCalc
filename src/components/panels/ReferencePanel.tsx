import React from 'react';
import { ClipboardList, Check, AlertTriangle } from 'lucide-react';
import {
  REFERENCE_CONVERSIONS,
  REFERENCE_DROP_FACTORS,
  HIGH_ALERT_MEDICATIONS,
} from '../../types';

export default function ReferencePanel() {
  return (
    <div className="bg-white rounded-2xl shadow-md border border-med-border overflow-hidden animate-fadeIn">
      <div className="border-b border-slate-100 p-5 flex items-center gap-4 bg-slate-50/50">
        <div className="w-10 h-10 bg-sky text-teal rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-xs">
          <ClipboardList className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-navy font-bold text-lg leading-snug font-sans">Quick Reference Guides</h3>
          <p className="text-slate text-xs font-medium">Metric conversion ratios, drip coefficients, and high-risk nurse guidelines</p>
        </div>
      </div>

      <div className="card-body p-6 flex flex-col gap-6.5">
        {/* Table 1: Dose Unit Conversions */}
        <div>
          <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate mb-3 flex items-center gap-2">
            <span className="w-1.5 h-3 bg-teal rounded-sm" />
            Dose Mass & Weight Conversions
          </h4>
          <div className="overflow-x-auto rounded-xl border border-med-border shadow-sm">
            <table className="w-full border-collapse text-left text-xs md:text-sm bg-white">
              <thead className="bg-slate-50 text-slate-700 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5">From</th>
                  <th className="px-4 py-3.5">To</th>
                  <th className="px-4 py-3.5">Mathematical Ratio</th>
                  <th className="px-4 py-3.5">Bedside Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-med-border text-navy">
                {REFERENCE_CONVERSIONS.map((item, idx) => (
                  <tr key={idx} className="hover:bg-sky/20 transition-colors odd:bg-sky/5">
                    <td className="px-4 py-3 font-semibold">{item.from}</td>
                    <td className="px-4 py-3 font-semibold">{item.to}</td>
                    <td className="px-4 py-3">
                      <code className="bg-teal/10 text-teal px-2 py-0.5 rounded font-mono font-bold text-xs">
                        {item.multiplyBy}
                      </code>
                    </td>
                    <td className="px-4 py-3 text-slate">{item.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Drop Factors */}
        <div>
          <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate mb-3 flex items-center gap-2">
            <span className="w-1.5 h-3 bg-teal rounded-sm" />
            Standard Gravity Drop Factors
          </h4>
          <div className="overflow-x-auto rounded-xl border border-med-border shadow-sm">
            <table className="w-full border-collapse text-left text-xs md:text-sm bg-white">
              <thead className="bg-slate-50 text-slate-700 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5">IV Giving Set Type</th>
                  <th className="px-4 py-3.5">Drip Coefficient</th>
                  <th className="px-4 py-3.5">Standard Direct Treatment Application</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-med-border text-navy">
                {REFERENCE_DROP_FACTORS.map((item, idx) => (
                  <tr key={idx} className="hover:bg-sky/20 transition-colors odd:bg-sky/5">
                    <td className="px-4 py-3 font-semibold">{item.type}</td>
                    <td className="px-4 py-3">
                      <code className="bg-teal/10 text-teal px-2 py-0.5 rounded font-mono font-bold text-xs animate-pulse">
                        {item.factor} gtt / mL
                      </code>
                    </td>
                    <td className="px-4 py-3 text-slate">{item.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 3: High Alert Drugs */}
        <div>
          <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate mb-3 flex items-center gap-2">
            <span className="w-1.5 h-3 bg-med-amber rounded-sm" />
            High-Alert Pharmaceutical Reminders
          </h4>
          <div className="overflow-x-auto rounded-xl border border-med-border shadow-sm">
            <table className="w-full border-collapse text-left text-xs md:text-sm bg-white">
              <thead className="bg-slate-50 text-slate-700 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5 w-[150px]">Drug Family</th>
                  <th className="px-4 py-3.5">Key Nursing Safety Guideline</th>
                  <th className="px-4 py-3.5 text-center w-[120px]">Double-Check?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-med-border text-navy">
                {HIGH_ALERT_MEDICATIONS.map((item, idx) => (
                  <tr key={idx} className="hover:bg-yellow-50/20 transition-colors odd:bg-sky/5">
                    <td className="px-4 py-3.5">
                      <span className="font-bold flex items-center gap-1.5 text-navy">
                        <AlertTriangle className="w-3.5 h-3.5 text-med-amber shrink-0" />
                        {item.drug}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate leading-relaxed">{item.safetyPoint}</td>
                    <td className="px-4 py-3.5 text-center">
                      {item.doubleCheck && (
                        <span className="inline-flex items-center gap-1 bg-med-green/15 text-med-green text-[10px] font-extrabold uppercase px-2 rounded-full border border-med-green/20">
                          <Check className="w-3 h-3" />
                          Always
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
