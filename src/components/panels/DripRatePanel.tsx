import React, { useState, useEffect } from 'react';
import { Watch, AlertCircle, CheckCircle, HelpCircle } from 'lucide-react';
import { formatValue } from '../../types';
import StepsList, { StepItem } from '../StepsList';
import { motion, AnimatePresence } from 'motion/react';

export default function DripRatePanel() {
  const [volume, setVolume] = useState<string>('');
  const [dropFactor, setDropFactor] = useState<string>('20');
  const [minutes, setMinutes] = useState<string>('');
  const [hours, setHours] = useState<string>('');

  const [result, setResult] = useState<number | null>(null);
  const [exactResult, setExactResult] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [steps, setSteps] = useState<StepItem[]>([]);

  // Automatically assist time conversion for easy nurse entry
  const handleHoursChange = (val: string) => {
    setHours(val);
    const parsedHours = parseFloat(val);
    if (!isNaN(parsedHours) && parsedHours > 0) {
      setMinutes(String(Math.round(parsedHours * 60)));
    } else {
      setMinutes('');
    }
  };

  const handleMinutesChange = (val: string) => {
    setMinutes(val);
    const parsedMins = parseFloat(val);
    if (!isNaN(parsedMins) && parsedMins > 0) {
      setHours(String(parseFloat((parsedMins / 60).toFixed(2))));
    } else {
      setHours('');
    }
  };

  const handleCalculate = () => {
    setErrorMsg('');
    setResult(null);
    setExactResult(null);
    setSteps([]);

    const vol = parseFloat(volume);
    const df = parseFloat(dropFactor);
    let mins = parseFloat(minutes);

    if (isNaN(vol) || isNaN(mins)) {
      setErrorMsg('Please supply a fluid volume, and specify duration guidelines in minutes or hours.');
      return;
    }

    if (vol <= 0 || mins <= 0) {
      setErrorMsg('Fluid volume and continuous time duration cannot be zero or negative.');
      return;
    }

    const calculatedDrops = (vol * df) / mins;
    const roundedDrops = Math.round(calculatedDrops);

    setResult(roundedDrops);
    setExactResult(calculatedDrops);

    const calculationSteps: StepItem[] = [
      {
        text: `Consult clinical gravity infusion target volume:`,
        mathValue: `${formatValue(vol)} mL`,
      },
      {
        text: `Verify IV set drop factor specification:`,
        mathValue: `${df} gtt / mL`,
      },
      {
        text: `Determine cumulative infusion duration in active minutes:`,
        mathValue: `${formatValue(mins)} minutes`,
      },
      {
        text: `Apply gravity flow rate formula (Volume × Drop Factor) ÷ Time in minutes:`,
        mathValue: `(${formatValue(vol)} mL × ${df} gtt/mL) ÷ ${formatValue(mins)} minutes`,
      },
      {
        text: `Calculate exact drops per minute target fraction:`,
        mathValue: `${formatValue(calculatedDrops)} gtt/min`,
      },
      {
        text: `Round to nearest integer drop count for bedside clinical counting:`,
        mathValue: `${roundedDrops} gtt/min`,
      },
    ];
    setSteps(calculationSteps);
  };

  const handleReset = () => {
    setVolume('');
    setDropFactor('20');
    setMinutes('');
    setHours('');
    setResult(null);
    setExactResult(null);
    setErrorMsg('');
    setSteps([]);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-med-border overflow-hidden">
      <div className="border-b border-slate-100 p-5 flex items-center gap-4 bg-slate-50/50">
        <div className="w-10 h-10 bg-sky text-teal rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-xs">
          <Watch className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-navy font-bold text-lg leading-snug font-sans">Gravity Drip Rate Calculator</h3>
          <p className="text-slate text-xs font-medium">Calculate drops per minute (gtt/min) for gravity bags without pump devices</p>
        </div>
      </div>

      <div className="card-body p-6">
        {/* Formula Display Banner */}
        <div className="bg-sky rounded-xl p-4 mb-6 font-mono text-xs md:text-sm text-teal flex items-center gap-2 border border-blue-100 shadow-xs">
          <span className="font-sans font-bold text-base text-teal shrink-0">ƒ</span>
          <span className="font-semibold">Drops per minute (gtt/min) = (Total Volume × Giving Set Drop Factor) ÷ Time (minutes)</span>
        </div>

        {/* Input Form Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Total Volume
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="dr-vol"
                type="number"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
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
              Drop Factor Set
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <select
                id="dr-factor"
                value={dropFactor}
                onChange={(e) => setDropFactor(e.target.value)}
                className="flex-1 border-none outline-none px-3 py-2 text-sm text-navy bg-transparent"
              >
                <option value="20">20 gtt/mL (standard adult)</option>
                <option value="15">15 gtt/mL (blood giving set)</option>
                <option value="10">10 gtt/mL (macro flow set)</option>
                <option value="60">60 gtt/mL (micro drip / paediatric)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              Duration (Minutes)
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="dr-min"
                type="number"
                value={minutes}
                onChange={(e) => handleMinutesChange(e.target.value)}
                placeholder="e.g. 240"
                className="flex-1 border-none outline-none px-3 py-2 font-mono text-sm text-navy"
                min="0"
                step="any"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculate();
                }}
              />
              <span className="bg-sky text-teal text-xs font-semibold px-3 flex items-center border-l border-med-border">
                min
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate uppercase tracking-wider">
              — or — Duration (Hours)
            </label>
            <div className="flex border-1.5 border-med-border rounded-lg overflow-hidden bg-white focus-within:border-teal focus-within:ring-3 focus-within:ring-teal/15 transition-all">
              <input
                id="dr-hrs"
                type="number"
                value={hours}
                onChange={(e) => handleHoursChange(e.target.value)}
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

        {/* Action button bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center mb-6">
          <button
            onClick={handleCalculate}
            className="sm:col-span-3 py-3 px-4 bg-teal hover:bg-navy text-white hover:shadow-lg hover:-translate-y-0.5 rounded-lg font-semibold text-sm transition-all focus:outline-none focus:ring-2 focus:ring-teal/40 flex items-center justify-center gap-2 cursor-pointer active:translate-y-0 text-center"
          >
            Calculate bedside drop rate
          </button>
          <button
            onClick={handleReset}
            className="py-3 px-4 bg-transparent border-1.5 border-med-border hover:border-slate text-slate hover:text-navy rounded-lg font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-slate/20 hover:bg-slate-50 cursor-pointer text-center"
          >
            Clear Fields
          </button>
        </div>

        {/* Dynamic Errors box */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-50 border border-red-200 text-med-red text-xs md:text-sm p-4 rounded-lg flex items-center gap-2.5 mb-5 overflow-hidden"
              id="dr-error-box"
            >
              <span>⚠️</span>
              <p className="font-medium">{errorMsg}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results layout */}
        <AnimatePresence>
          {result !== null && exactResult !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-emerald-50/40 border border-emerald-200/60 rounded-xl overflow-hidden shadow-sm mb-6"
              id="dr-result-container"
            >
              <div className="bg-emerald-50/90 text-emerald-800 px-4 py-3 flex items-center gap-2 font-bold text-xs uppercase tracking-widest border-b border-emerald-100">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Bedside Gravity Rate Metric</span>
              </div>
              <div className="p-5">
                <div className="text-3xl md:text-5xl text-emerald-600 font-extrabold leading-tight">
                  {result} gtt / min
                </div>
                <div className="text-slate text-xs md:text-sm mt-1">
                  Exact: {formatValue(exactResult)} gtt/min — rate to configure on manual roll clamp.
                </div>
                <StepsList steps={steps} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Safety Nurse counting tip card */}
        <div className="bg-sky/20 border border-med-border rounded-xl p-4 text-navy text-xs md:text-sm flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-teal shrink-0 mt-0.5" />
          <div>
            <h5 className="font-bold mb-1">Volumetric 15-Second Counting Method</h5>
            <p className="text-slate leading-relaxed">
              <strong>Clinical Hack:</strong> Divide the final drops/minute target by 4 (to get drops per 15 seconds) and verify the count visually under the drip chamber with your wristwatch stopwatch.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
