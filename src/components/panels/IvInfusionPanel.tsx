import React, { useState } from 'react';
import { ShieldCheck, HelpCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { formatValue } from '../../types';
import StepsList, { StepItem } from '../StepsList';
import { motion, AnimatePresence } from 'motion/react';

export default function IvInfusionPanel() {
  const [ivVol, setIvVol] = useState<string>('');
  const [ivHrs, setIvHrs] = useState<string>('');
  const [ivDrug, setIvDrug] = useState<string>('');
  const [ivDoseHr, setIvDoseHr] = useState<string>('');
  const [ivDrugUnit, setIvDrugUnit] = useState<string>('mg');

  const [result, setResult] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [warnMsg, setWarnMsg] = useState<string>('');
  const [steps, setSteps] = useState<StepItem[]>([]);

  const handleCalculate = () => {
    setErrorMsg('');
    setWarnMsg('');
    setResult(null);
    setSteps([]);

    const v = parseFloat(ivVol);
    const h = parseFloat(ivHrs);
    const drug = parseFloat(ivDrug);
    const doseHr = parseFloat(ivDoseHr);

    if (isNaN(v) || isNaN(h)) {
      setErrorMsg('Please specify values for both total volume in mL and duration in hours.');
      return;
    }

    if (v <= 0 || h <= 0) {
      setErrorMsg('Total fluid volume and numeric hours must be positive numbers.');
      return;
    }

    const rate = v / h;
    setResult(rate);

    const calculationSteps: StepItem[] = [
      {
        text: `Determine fluid volumetric target:`,
        mathValue: `${formatValue(v)} mL`,
      },
      {
        text: `Determine continuous infusion duration:`,
        mathValue: `${formatValue(h)} hours`,
      },
      {
        text: `Apply basic infusion pump rate formula (Total Volume ÷ Time in hours):`,
        mathValue: `${formatValue(v)} mL ÷ ${formatValue(h)} hrs = ${formatValue(rate)} mL/hr`,
      },
    ];

    if (!isNaN(drug) && drug > 0) {
      const concentration = drug / v;
      calculationSteps.push({
        text: `Assess bag active drug concentration (Drug Amount ÷ Bag Volume):`,
        mathValue: `${formatValue(drug)} ${ivDrugUnit} ÷ ${formatValue(v)} mL = ${formatValue(concentration)} ${ivDrugUnit}/mL`,
      });

      if (!isNaN(doseHr) && doseHr > 0) {
        const rateForDose = doseHr / concentration;
        calculationSteps.push(
          {
            text: `Assess rate required for ordered hourly dose speed (Ordered Hourly Dose ÷ Concentration):`,
            mathValue: `${formatValue(doseHr)} ${ivDrugUnit}/hr ÷ ${formatValue(concentration)} ${ivDrugUnit}/mL = ${formatValue(rateForDose)} mL/hr`,
          }
        );

        // If the two calculated continuous rates differ significantly (> 0.5 mL/hr)
        if (Math.abs(rateForDose - rate) > 0.5) {
          const warning = `Volumetric rate discrepancy! Setting the bag to run over ${formatValue(h)} hours results in ${formatValue(rate)} mL/hr, but the ordered dose of ${formatValue(doseHr)} ${ivDrugUnit}/hr requires a pump speed of ${formatValue(rateForDose)} mL/hr. Please re-verify the active physician prescription immediately.`;
          setWarnMsg(warning);
        } else {
          calculationSteps.push({
            text: `Continuous rate values validated against volumetric timelines perfectly.`,
          });
        }
      }
    }

    setSteps(calculationSteps);
  };

  const handleReset = () => {
    setIvVol('');
    setIvHrs('');
    setIvDrug('');
    setIvDoseHr('');
    setResult(null);
    setErrorMsg('');
    setWarnMsg('');
    setSteps([]);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-med-border overflow-hidden">
      <div className="border-b border-slate-100 p-5 flex items-center gap-4 bg-slate-50/50">
        <div className="w-10 h-10 bg-sky text-teal rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-xs">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-navy font-bold text-lg leading-snug font-sans">IV Infusion Rate Calculator</h3>
          <p className="text-slate text-xs font-medium">Determine precise mL/hr pump flow targets and bag concentration safety</p>
        </div>
      </div>

      <div className="card-body p-6">
        {/* Formula Display Banner */}
        <div className="bg-sky rounded-xl p-4 mb-6 font-mono text-xs md:text-sm text-teal flex items-center gap-2 border border-blue-100 shadow-xs">
          <span className="font-sans font-bold text-base text-teal shrink-0">ƒ</span>
          <span className="font-semibold">Flow Rate (mL/hr) = Continuous Bag Volume (mL) ÷ Duration (hours)</span>
        </div>

        {/* Input Form Grid (Volumetric) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Total Volume in Bag
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="iv-vol"
                type="number"
                value={ivVol}
                onChange={(e) => setIvVol(e.target.value)}
                placeholder="e.g. 500"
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
              Duration (Hours)
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="iv-hrs"
                type="number"
                value={ivHrs}
                onChange={(e) => setIvHrs(e.target.value)}
                placeholder="e.g. 4"
                className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                min="0"
                step="any"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculate();
                }}
              />
              <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border">
                hrs
              </span>
            </div>
          </div>
        </div>

        {/* Divider for Optional Concentration Check */}
        <div className="relative flex py-3 items-center mb-4">
          <div className="flex-grow border-t border-dashed border-med-border"></div>
          <span className="flex-shrink mx-4 text-[10px] text-slate font-bold tracking-widest uppercase bg-white px-2">
            Optional — Concentration & Mismatch Check
          </span>
          <div className="flex-grow border-t border-dashed border-med-border"></div>
        </div>

        {/* Input Form Grid (Concentration) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Drug Amount In Bag
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="iv-drug"
                type="number"
                value={ivDrug}
                onChange={(e) => setIvDrug(e.target.value)}
                placeholder="e.g. 500"
                className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                min="0"
                step="any"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculate();
                }}
              />
              <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border min-w-[50px] justify-center text-center">
                {ivDrugUnit}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Drug Unit Type
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <select
                id="iv-drug-unit"
                value={ivDrugUnit}
                onChange={(e) => setIvDrugUnit(e.target.value)}
                className="flex-1 border-none outline-none px-3 py-2 text-sm text-navy bg-transparent"
              >
                <option value="mg">mg (milligrams)</option>
                <option value="mcg">mcg (micrograms)</option>
                <option value="g">g (grams)</option>
                <option value="units">units</option>
                <option value="mmol">mmol</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Hourly Dose Needed
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="iv-dose-hr"
                type="number"
                value={ivDoseHr}
                onChange={(e) => setIvDoseHr(e.target.value)}
                placeholder="optional dose/hr"
                className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                min="0"
                step="any"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculate();
                }}
              />
              <span className="bg-sky text-teal text-xs font-semibold px-2 flex items-center border-l border-med-border min-w-[65px] justify-center text-center">
                {ivDrugUnit}/hr
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center mb-6">
          <button
            onClick={handleCalculate}
            className="sm:col-span-3 py-3 px-4 bg-teal hover:bg-navy text-white hover:shadow-lg hover:-translate-y-0.5 rounded-lg font-semibold text-sm transition-all focus:outline-none focus:ring-2 focus:ring-teal/40 flex items-center justify-center gap-2 cursor-pointer active:translate-y-0 text-center"
          >
            Calculate Infusion Flow Speed
          </button>
          <button
            onClick={handleReset}
            className="py-3 px-4 bg-transparent border-1.5 border-med-border hover:border-slate text-slate hover:text-navy rounded-lg font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-slate/20 hover:bg-slate-50 cursor-pointer text-center"
          >
            Clear Fields
          </button>
        </div>

        {/* Errors Block */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-50 border border-red-200 text-med-red text-xs md:text-sm p-4 rounded-lg flex items-center gap-2.5 mb-5 overflow-hidden"
              id="iv-error-box"
            >
              <span>⚠️</span>
              <p className="font-medium">{errorMsg}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Continuous Discrepancy Warnings */}
        <AnimatePresence>
          {warnMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-amber-50 border border-amber-300 text-amber-900 text-xs md:text-sm p-4 rounded-lg flex items-start gap-2.5 mb-5 overflow-hidden shadow-sm animate-pulse"
              id="iv-warn-box"
            >
              <AlertTriangle className="w-5 h-5 text-med-amber shrink-0 mt-0.5" />
              <div className="flex-1 col-span-1">
                <h5 className="font-bold text-amber-950">Active Flow Rate Mismatch Alert</h5>
                <p className="mt-0.5 font-medium leading-relaxed">{warnMsg}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Block */}
        <AnimatePresence>
          {result !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-emerald-50/40 border border-emerald-200/60 rounded-xl overflow-hidden shadow-sm mb-6"
              id="iv-result-container"
            >
              <div className="bg-emerald-50/90 text-emerald-800 px-4 py-3 flex items-center gap-2 font-bold text-xs uppercase tracking-widest border-b border-emerald-100">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Programmed Infusion Output Target</span>
              </div>
              <div className="p-5">
                <div className="text-3xl md:text-5xl text-emerald-600 font-extrabold leading-tight">
                  {formatValue(result)} mL/hr
                </div>
                <div className="text-slate text-xs md:text-sm mt-1">
                  Program volumetric pump rate target to this exact speed.
                </div>
                <StepsList steps={steps} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* General safety clinical tips */}
        <div className="bg-sky/20 border border-med-border rounded-xl p-4 text-navy text-xs md:text-sm flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-teal shrink-0 mt-0.5" />
          <div>
            <h5 className="font-bold mb-1">Volumetric Calibration Guidelines</h5>
            <p className="text-slate leading-relaxed">
              Verify smart pump libraries are programmed to match target formulation monographs before initializing patient IV access lines. Maintain routine volumetric chamber audits at clinical shifts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
