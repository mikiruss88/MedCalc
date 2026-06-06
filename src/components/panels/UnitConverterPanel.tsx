import React, { useState } from 'react';
import { RefreshCw, HelpCircle, CheckCircle, Scale } from 'lucide-react';
import { formatValue } from '../../types';
import { motion, AnimatePresence } from 'motion/react';

export default function UnitConverterPanel() {
  // Dose Unit Converter states
  const [doseValue, setDoseValue] = useState<string>('');
  const [doseFrom, setDoseFrom] = useState<string>('1000'); // mg
  const [doseTo, setDoseTo] = useState<string>('1'); // mcg
  const [convertedDose, setConvertedDose] = useState<number | null>(null);
  const [convertedLabel, setConvertedLabel] = useState<string>('');

  // Weight Converter states
  const [weightKg, setWeightKg] = useState<string>('');
  const [weightLbs, setWeightLbs] = useState<string>('');
  const [weightStones, setWeightStones] = useState<string>('');

  // DOSE CONVERSION LOGIC
  const handleDoseConvert = () => {
    const val = parseFloat(doseValue);
    if (isNaN(val)) return;

    const fromFactor = parseFloat(doseFrom);
    const toFactor = parseFloat(doseTo);

    const result = val * (fromFactor / toFactor);
    setConvertedDose(result);

    const getUnitText = (factorStr: string) => {
      switch (factorStr) {
        case '1000000': return 'g (grams)';
        case '1000': return 'mg (milligrams)';
        case '1': return 'mcg (micrograms)';
        default: return '';
      }
    };

    setConvertedLabel(`${formatValue(val)} ${getUnitText(doseFrom)} = ${formatValue(result)} ${getUnitText(doseTo)}`);
  };

  // WEIGHT CONVERSION LOGIC (Reactive synchronization)
  const handleKgToLbs = (kgVal: string) => {
    setWeightKg(kgVal);
    const kg = parseFloat(kgVal);
    if (isNaN(kg) || kg <= 0) {
      setWeightLbs('');
      setWeightStones('');
      return;
    }

    const lb = kg * 2.20462;
    setWeightLbs(String(parseFloat(lb.toFixed(1))));

    const st = Math.floor(lb / 14);
    const remLb = parseFloat((lb % 14).toFixed(1));
    setWeightStones(`${st} st ${remLb} lb`);
  };

  const handleLbsToKg = (lbsVal: string) => {
    setWeightLbs(lbsVal);
    const lb = parseFloat(lbsVal);
    if (isNaN(lb) || lb <= 0) {
      setWeightKg('');
      setWeightStones('');
      return;
    }

    const kg = lb / 2.20462;
    setWeightKg(String(parseFloat(kg.toFixed(1))));

    const st = Math.floor(lb / 14);
    const remLb = parseFloat((lb % 14).toFixed(1));
    setWeightStones(`${st} st ${remLb} lb`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
      {/* 1. Dose Unit Converter Card */}
      <div className="bg-white rounded-2xl shadow-md border border-med-border overflow-hidden flex flex-col">
        <div className="border-b border-slate-100 p-5 flex items-center gap-4 bg-slate-50/50">
          <div className="w-10 h-10 bg-sky text-teal rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-xs">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-navy font-bold text-lg leading-snug font-sans">Dose Unit Converter</h3>
            <p className="text-slate text-xs font-medium">Metric drug mass transformation logic</p>
          </div>
        </div>

        <div className="card-body p-6 flex-1 flex flex-col justify-between">
          <div className="flex flex-col gap-4 mb-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
                Mass / Unit Value
              </label>
              <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
                <input
                  id="uc-val"
                  type="number"
                  value={doseValue}
                  onChange={(e) => setDoseValue(e.target.value)}
                  placeholder="Enter initial amount"
                  className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                  step="any"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleDoseConvert();
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
                Convert From
              </label>
              <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
                <select
                  id="uc-from"
                  value={doseFrom}
                  onChange={(e) => setDoseFrom(e.target.value)}
                  className="flex-1 border-none outline-none px-3 py-2 text-sm text-navy bg-transparent"
                >
                  <option value="1000000">g (grams)</option>
                  <option value="1000">mg (milligrams)</option>
                  <option value="1">mcg (micrograms)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
                Convert To Target
              </label>
              <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
                <select
                  id="uc-to"
                  value={doseTo}
                  onChange={(e) => setDoseTo(e.target.value)}
                  className="flex-1 border-none outline-none px-3 py-2 text-sm text-navy bg-transparent"
                >
                  <option value="1000000">g (grams)</option>
                  <option value="1000">mg (milligrams)</option>
                  <option value="1">mcg (micrograms)</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <button
              onClick={handleDoseConvert}
              className="w-full py-3 px-4 bg-teal hover:bg-navy text-white hover:shadow-lg rounded-lg font-semibold text-sm transition-all focus:outline-none focus:ring-2 focus:ring-teal/40 flex items-center justify-center gap-2 cursor-pointer mb-5"
            >
              Convert Mass Units
            </button>

            <AnimatePresence>
              {convertedDose !== null && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-emerald-50/40 border border-emerald-200/60 rounded-xl p-4 overflow-hidden"
                  id="uc-result"
                >
                  <div className="text-[10px] text-emerald-800 font-extrabold tracking-widest uppercase mb-1">
                    ✓ Conversion Result
                  </div>
                  <div className="text-2xl text-emerald-600 font-extrabold leading-tight">
                    {formatValue(convertedDose)} {doseTo === '1000000' ? 'g' : doseTo === '1000' ? 'mg' : 'mcg'}
                  </div>
                  <div className="text-slate text-xs mt-1 font-mono">
                    {convertedLabel}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 2. Patient Weight Converter Card */}
      <div className="bg-white rounded-2xl shadow-md border border-med-border overflow-hidden flex flex-col">
        <div className="border-b border-slate-100 p-5 flex items-center gap-4 bg-slate-50/50">
          <div className="w-10 h-10 bg-sky text-teal rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-xs">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-navy font-bold text-lg leading-snug font-sans">Weight Converter</h3>
            <p className="text-slate text-xs font-medium">Bilateral kg ↔ lbs weight scaling framework</p>
          </div>
        </div>

        <div className="card-body p-6 flex-1 flex flex-col justify-between">
          <div className="flex flex-col gap-4 mb-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
                Weight in Kilograms (kg)
              </label>
              <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
                <input
                  id="wc-kg"
                  type="number"
                  value={weightKg}
                  onChange={(e) => handleKgToLbs(e.target.value)}
                  placeholder="e.g. 70"
                  className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                  step="any"
                />
                <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border">
                  kg
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
                Weight in Pounds (lbs)
              </label>
              <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
                <input
                  id="wc-lb"
                  type="number"
                  value={weightLbs}
                  onChange={(e) => handleLbsToKg(e.target.value)}
                  placeholder="e.g. 154"
                  className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                  step="any"
                />
                <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border">
                  lbs
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
                Equivalent Stone-Weight (stone & lb)
              </label>
              <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-off transition-all">
                <input
                  id="wc-stone"
                  type="text"
                  readOnly
                  value={weightStones || '—'}
                  placeholder="—"
                  className="flex-1 border-none outline-none px-3 py-2 font-semibold text-sm text-teal bg-transparent"
                />
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-900 text-xs md:text-sm flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-med-amber shrink-0 mt-0.5" />
            <div>
              <h5 className="font-bold text-amber-950 mb-0.5">Clinical Charting Audit Note</h5>
              <p className="text-amber-800 leading-relaxed">
                Always record the source metadata of your patient’s weight parameters (e.g. actual, estimated, or stated) inside the official medication administration chart.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
