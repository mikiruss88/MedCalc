import React, { useState } from 'react';
import { Scale, HelpCircle, CheckCircle, AlertOctagon } from 'lucide-react';
import { formatValue } from '../../types';
import StepsList, { StepItem } from '../StepsList';
import { motion, AnimatePresence } from 'motion/react';

export default function WeightBasedPanel() {
  const [dosePerKg, setDosePerKg] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [stockDose, setStockDose] = useState<string>('');
  const [stockVol, setStockVol] = useState<string>('');
  const [doseUnit, setDoseUnit] = useState<string>('mg');
  const [maxDose, setMaxDose] = useState<string>('');

  const [result, setResult] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [warnMsg, setWarnMsg] = useState<string>('');
  const [steps, setSteps] = useState<StepItem[]>([]);

  const handleCalculate = () => {
    setErrorMsg('');
    setWarnMsg('');
    setResult(null);
    setSteps([]);

    const dKg = parseFloat(dosePerKg);
    const w = parseFloat(weight);
    const s = parseFloat(stockDose);
    const v = parseFloat(stockVol);
    const max = parseFloat(maxDose);

    if (isNaN(dKg) || isNaN(w) || isNaN(s) || isNaN(v)) {
      setErrorMsg('Please specify values for Dose per kg, patient weight, stock dose, and stock volume.');
      return;
    }

    if (dKg <= 0 || w <= 0 || s <= 0 || v <= 0) {
      setErrorMsg('All primary values must be greater than zero.');
      return;
    }

    let totalDose = dKg * w;
    let isCapped = false;

    const calculationSteps: StepItem[] = [
      {
        text: `Determine pediatric / weight-based parameters:`,
        mathValue: `${formatValue(dKg)} ${doseUnit}/kg × ${formatValue(w)} kg`,
      },
      {
        text: `Calculate total theoretical dose:`,
        mathValue: `${formatValue(dKg * w)} ${doseUnit}`,
      },
    ];

    if (!isNaN(max) && max > 0 && totalDose > max) {
      isCapped = true;
      const warning = `Calculated dose of ${formatValue(totalDose)} ${doseUnit} exceeds the maximum single dose threshold (${formatValue(max)} ${doseUnit}). The calculation has been safely capped at the maximum single dose.`;
      setWarnMsg(warning);
      totalDose = max;
      calculationSteps.push({
        text: `Theoretical dose exceeds maximum single dose protocol of ${formatValue(max)} ${doseUnit}. Capping total dose:`,
        mathValue: `Capped Total Dose = ${formatValue(totalDose)} ${doseUnit}`,
      });
    }

    const calculatedVolume = (totalDose / s) * v;
    setResult(calculatedVolume);

    calculationSteps.push(
      {
        text: `Assess available medication in hand:`,
        mathValue: `${formatValue(s)} ${doseUnit} per ${formatValue(v)} mL`,
      },
      {
        text: `Calculate equivalent administration volume (Total Dose ÷ Stock Dose) × Volume:`,
        mathValue: `(${formatValue(totalDose)} ${doseUnit} ÷ ${formatValue(s)} ${doseUnit}) × ${formatValue(v)} mL`,
      },
      {
        text: `Final dose to draw or inject:`,
        mathValue: `${formatValue(calculatedVolume)} mL`,
      }
    );

    setSteps(calculationSteps);
  };

  const handleReset = () => {
    setDosePerKg('');
    setWeight('');
    setStockDose('');
    setStockVol('');
    setMaxDose('');
    setResult(null);
    setErrorMsg('');
    setWarnMsg('');
    setSteps([]);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-med-border overflow-hidden">
      <div className="border-b border-slate-100 p-5 flex items-center gap-4 bg-slate-50/50">
        <div className="w-10 h-10 bg-sky text-teal rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-xs">
          <Scale className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-navy font-bold text-lg leading-snug font-sans">Weight-Based Dosage Calculation</h3>
          <p className="text-slate text-xs font-medium">Interactive pediatric dosing and adult index weight scaling</p>
        </div>
      </div>

      <div className="card-body p-6">
        {/* Formula Display Banner */}
        <div className="bg-sky rounded-xl p-4 mb-6 font-mono text-xs md:text-sm text-teal flex items-center gap-2 border border-blue-100 shadow-xs">
          <span className="font-sans font-bold text-base text-teal shrink-0">ƒ</span>
          <span className="font-semibold">Total Dose = Dose Per kg × Patient Weight (kg) → Volume = (Total Dose ÷ Available Stock) × Vol</span>
        </div>

        {/* Input Form Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-5 animate-fadeIn">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Dose Per kg
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="w-dose-kg"
                type="number"
                value={dosePerKg}
                onChange={(e) => setDosePerKg(e.target.value)}
                placeholder="e.g. 15"
                className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                min="0"
                step="any"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculate();
                }}
              />
              <span className="bg-sky text-teal text-xs font-semibold px-2 flex items-center border-l border-med-border min-w-[75px] justify-center">
                {doseUnit}/kg
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Patient Weight
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="w-weight"
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 70"
                className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                min="0"
                step="any"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculate();
                }}
              />
              <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border min-w-[50px] justify-center">
                kg
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Dose Unit Type
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <select
                id="w-dose-unit"
                value={doseUnit}
                onChange={(e) => setDoseUnit(e.target.value)}
                className="flex-1 border-none outline-none px-3 py-2 text-sm text-navy bg-transparent"
              >
                <option value="mg">mg (milligrams)</option>
                <option value="mcg">mcg (micrograms)</option>
                <option value="g">g (grams)</option>
                <option value="units">units (heparin/hormones)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Available Stock Dose
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="w-stock-dose"
                type="number"
                value={stockDose}
                onChange={(e) => setStockDose(e.target.value)}
                placeholder="e.g. 100"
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
              Available Stock Volume
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="w-stock-vol"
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
              <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border min-w-[50px] justify-center">
                mL
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Max single dose (optional limit)
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="w-max"
                type="number"
                value={maxDose}
                onChange={(e) => setMaxDose(e.target.value)}
                placeholder="e.g. 1000"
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
        </div>

        {/* Action Commands */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center mb-6">
          <button
            onClick={handleCalculate}
            className="sm:col-span-3 py-3 px-4 bg-teal hover:bg-navy text-white hover:shadow-lg hover:-translate-y-0.5 rounded-lg font-semibold text-sm transition-all focus:outline-none focus:ring-2 focus:ring-teal/40 flex items-center justify-center gap-2 cursor-pointer active:translate-y-0 text-center"
          >
            Calculate Weight-Based Dosage
          </button>
          <button
            onClick={handleReset}
            className="py-3 px-4 bg-transparent border-1.5 border-med-border hover:border-slate text-slate hover:text-navy rounded-lg font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-slate/20 hover:bg-slate-50 cursor-pointer text-center"
          >
            Clear Fields
          </button>
        </div>

        {/* Error Dialog box */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-50 border border-red-200 text-med-red text-xs md:text-sm p-4 rounded-lg flex items-center gap-2.5 mb-5 overflow-hidden"
              id="w-error-box"
            >
              <span>⚠️</span>
              <p className="font-medium">{errorMsg}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Capped Warning Dose Box */}
        <AnimatePresence>
          {warnMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-amber-50 border border-amber-300 text-amber-900 text-xs md:text-sm p-4 rounded-lg flex items-start gap-2.5 mb-5 overflow-hidden shadow-sm"
              id="w-warn-box"
            >
              <AlertOctagon className="w-5 h-5 text-med-amber shrink-0 mt-0.5" />
              <div className="flex-1">
                <h5 className="font-bold text-amber-950">Safety Dose Cap Activated</h5>
                <p className="mt-0.5">{warnMsg}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Calculation Outputs */}
        <AnimatePresence>
          {result !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-emerald-50/40 border border-emerald-200/60 rounded-xl overflow-hidden shadow-sm mb-6"
              id="w-result-container"
            >
              <div className="bg-emerald-50/90 text-emerald-800 px-4 py-3 flex items-center gap-2 font-bold text-xs uppercase tracking-widest border-b border-emerald-100">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Weight Proportionate Volumetric Result</span>
              </div>
              <div className="p-5">
                <div className="text-3xl md:text-5xl text-emerald-600 font-extrabold leading-tight">
                  {formatValue(result)} mL
                </div>
                <div className="text-slate text-xs md:text-sm mt-1">
                  Volume to administer — patient weight evaluated as {formatValue(parseFloat(weight))} kg.
                </div>
                <StepsList steps={steps} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Patient Reference Safety */}
        <div className="bg-sky/20 border border-med-border rounded-xl p-4 text-navy text-xs md:text-sm flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-teal shrink-0 mt-0.5" />
          <div>
            <h5 className="font-bold mb-1">Pediatric & Geriatric Body Surface Area (BSA) Scaling</h5>
            <p className="text-slate leading-relaxed">
              Always consult patient charting parameters to verify whether actual weight, ideal body weight (IBW), or adjusted dosing weight (ADW) is indicated. Double-check scales for accuracy when administering neonate dosing parameters.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
