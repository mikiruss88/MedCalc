import React from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

export default function Hero() {
  return (
    <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-navy py-12 px-6 md:px-12 text-center overflow-hidden border-b border-slate-200">
      {/* Subtle modern decorative glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(37,99,235,0.18)_0%,transparent_50%)] pointer-events-none" />

      <div className="relative max-w-4xl mx-auto flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="mb-4 inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Professional Clinical Grade</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-5xl text-white font-extrabold tracking-tight mb-3 font-sans"
        >
          Medication <span className="text-teal font-extrabold">Safety</span> Calculator
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="text-slate-400 text-sm md:text-base font-normal max-w-xl mb-6 leading-relaxed"
        >
          Clinical decision support tools for precise volumetric nursing workflows. Calculate doses, gravity drip rates, and continuous IV infusions with multi-step validation.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="inline-flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs font-semibold px-4 py-2.5 rounded-xl max-w-full shadow-sm text-center"
        >
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Independent double-checks are required for all high-alert medications at bedside.</span>
        </motion.div>
      </div>
    </div>
  );
}
