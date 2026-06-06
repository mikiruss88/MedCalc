import React from 'react';

export interface StepItem {
  text: string;
  mathValue?: string;
  isImportant?: boolean;
}

interface StepsListProps {
  steps: StepItem[];
}

export default function StepsList({ steps }: StepsListProps) {
  if (!steps || steps.length === 0) return null;

  return (
    <div className="mt-5 pt-5 border-t border-med-border">
      <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate mb-3">
        Verifiable Calculation Step-by-Step
      </h4>
      <div className="flex flex-col gap-3">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-start gap-3 text-xs md:text-sm text-navy">
            <div className="w-5 h-5 min-w-[20px] bg-teal text-white rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5">
              {idx + 1}
            </div>
            <div className="flex-1">
              <span>{step.text}</span>
              {step.mathValue && (
                <div className="font-mono text-teal font-medium mt-1 bg-sky/30 px-2 py-1 rounded inline-block border border-teal/10">
                  {step.mathValue}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
