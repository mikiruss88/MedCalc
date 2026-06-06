import React, { useState } from 'react';
import { Syringe, HelpCircle, CheckCircle } from 'lucide-react';
import { formatValue } from '../../types';
import StepsList, { StepItem } from '../StepsList';
import { motion, AnimatePresence } from 'motion/react';

export default function BasicDosePanel() {
  const [prescribed, setPrescribed] = useState<string>('');
  const [stockDose, setStockDose] = useState<string>('');
  const [stockVol, setStockVol] = useState<string>('');
  const [doseUnit, setDoseUnit] = useState<string>('mg');

  const [result, setResult] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [steps, setSteps] = useState<StepItem[]>([]);

  const handleCalculate = () => {
    setErrorMsg('');
    setResult(null);
    setSteps([]);

    const p = parseFloat(prescribed);
    const s = parseFloat(stockDose);
    const v = parseFloat(stockVol);

    if (isNaN(p) || isNaN(s) || isNaN(v)) {
      setErrorMsg('Please enter valid numeric values in all three dosage inputs.');
      return;
    }

    if (p <= 0 || s <= 0 || v <= 0) {
      setErrorMsg('All measurement values must be positive, non-zero numbers.');
      return;
    }

    const calculatedVolume = (p / s) * v;
    setResult(calculatedVolume);

    const calculationSteps: StepItem[] = [
      {
        text: `Consult clinical order prescription:`,
        mathValue: `${formatValue(p)} ${doseUnit}`,
      },
      {
        text: `Verify available container dosage and volume in stock:`,
        mathValue: `${formatValue(s)} ${doseUnit} / ${formatValue(v)} mL`,
      },
      {
        text: `Apply basic hospital dosage formula (Dose Ordered ÷ Stock Dose) × Volume:`,
        mathValue: `(${formatValue(p)} ${doseUnit} ÷ ${formatValue(s)} ${doseUnit}) × ${formatValue(v)} mL`,
      },
      {
        text: `Calculate exact dilution quotient ratio:`,
        mathValue: `${formatValue(p / s)} ratio factor`,
      },
      {
        text: `Solve for the final volume to draw in syringe or administer:`,
        mathValue: `${formatValue(p / s)} × ${formatValue(v)} mL = ${formatValue(calculatedVolume)} mL`,
      },
    ];
    setSteps(calculationSteps);
  };

  const handleReset = () => {
    setPrescribed('');
    setStockDose('');
    setStockVol('');
    setResult(null);
    setErrorMsg('');
    setSteps([]);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-med-border overflow-hidden">
      <div className="border-b border-slate-100 p-5 flex items-center gap-4 bg-slate-50/50">
        <div className="w-10 h-10 bg-sky text-teal rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-xs">
          <Syringe className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-navy font-bold text-lg leading-snug font-sans">Basic Dosage Calculation</h3>
          <p className="text-slate text-xs font-medium">Volume to administer — applicable for oral, subcutaneous, and intramuscular routes</p>
        </div>
      </div>

      <div className="card-body p-6">
        {/* Formula Display Banner */}
        <div className="bg-sky rounded-xl p-4 mb-6 font-mono text-xs md:text-sm text-teal flex items-center gap-2 border border-blue-100 shadow-xs">
          <span className="font-sans font-bold text-base text-teal shrink-0">ƒ</span>
          <span className="font-semibold">Volume to Give = (Dose Prescribed ÷ Stock Dose Available) × Stock Volume</span>
        </div>

        {/* Input Form Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Prescribed Dose
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="b-prescribed"
                type="number"
                value={prescribed}
                onChange={(e) => setPrescribed(e.target.value)}
                placeholder="e.g. 500"
                className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                min="0"
                step="any"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculate();
                }}
              />
              <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border min-w-[50px] justify-center">
                {doseUnit}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Stock Dose (Available)
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="b-stock-dose"
                type="number"
                value={stockDose}
                onChange={(e) => setStockDose(e.target.value)}
                placeholder="e.g. 250"
                className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                min="0"
                step="any"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculate();
                }}
              />
              <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border min-w-[50px] justify-center">
                {doseUnit}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Stock Volume
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="b-stock-vol"
                type="number"
                value={stockVol}
                onChange={(e) => setStockVol(e.target.value)}
                placeholder="e.g. 5"
                className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                min="0"
                step="any"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculate();
                }}
              />
              <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border">
                mL
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Dose Unit
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <select
                id="b-dose-unit"
                value={doseUnit}
                onChange={(e) => setDoseUnit(e.target.value)}
                className="flex-1 border-none outline-none px-3 py-2 text-sm text-navy bg-transparent"
              >
                <option value="mg">mg (milligram)</option>
                <option value="mcg">mcg (microgram)</option>
                <option value="g">g (gram)</option>
                <option value="units">units (insulin/heparin)</option>
                <option value="mmol">mmol (millimole)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Form CTA Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center mb-6">
          <button
            onClick={handleCalculate}
            className="sm:col-span-3 py-3 px-4 bg-teal hover:bg-navy text-white hover:shadow-lg hover:-translate-y-0.5 rounded-lg font-semibold text-sm transition-all focus:outline-none focus:ring-2 focus:ring-teal/40 flex items-center justify-center gap-2 cursor-pointer active:translate-y-0 text-center"
          >
            Calculate syringe draw volume
          </button>
          <button
            onClick={handleReset}
            className="py-3 px-4 bg-transparent border-1.5 border-med-border hover:border-slate text-slate hover:text-navy rounded-lg font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-slate/20 hover:bg-slate-50 cursor-pointer text-center"
          >
            Clear Fields
          </button>
        </div>

        {/* Warning messages */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-50 border border-red-200 text-med-red text-xs md:text-sm p-4 rounded-lg flex items-center gap-2.5 mb-5 overflow-hidden"
              id="b-error-box"
            >
              <span>⚠️</span>
              <p className="font-medium">{errorMsg}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Results Dashboard */}
        <AnimatePresence>
          {result !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-emerald-50/40 border border-emerald-200/60 rounded-xl overflow-hidden shadow-sm mb-6"
              id="b-result-container"
            >
              <div className="bg-emerald-50/90 text-emerald-800 px-4 py-3 flex items-center gap-2 font-bold text-xs uppercase tracking-widest border-b border-emerald-100">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Calculated Dose Volumetric Result</span>
              </div>
              <div className="p-5">
                <div className="text-3xl md:text-5xl text-emerald-600 font-extrabold leading-tight">
                  {formatValue(result)} mL
                </div>
                <div className="text-slate text-xs md:text-sm mt-1">
                  Volume to administer — based on {formatValue(parseFloat(prescribed))} {doseUnit} ordered.
                </div>
                <StepsList steps={steps} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Safety Warning Card */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-900 text-xs md:text-sm flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-med-amber shrink-0 mt-0.5" />
          <div>
            <h5 className="font-bold text-amber-950 mb-1">Volumetric Margin Safety Alert</h5>
            <p className="text-amber-800 leading-relaxed">
              If the volume checks out as extremely high or low (e.g. drawing more than 2-3 ampoules or taking multiple pills), immediately halt administration, re-read order directives, cross-verify concentration ratios, and contact your clinical pharmacist. Always require independent double-checks for high-alert medications.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
