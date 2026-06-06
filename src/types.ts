export type DoseUnitType = 'mg' | 'mcg' | 'g' | 'units' | 'mmol';

export interface ReferenceConversion {
  from: string;
  to: string;
  multiplyBy: string;
  example: string;
}

export interface ReferenceDropFactor {
  type: string;
  factor: number;
  use: string;
}

export interface HighAlertMedication {
  drug: string;
  safetyPoint: string;
  doubleCheck: boolean;
}

export interface CalculationStep {
  text: string;
  math?: string;
  isBold?: boolean;
}

// Reference data to display in the UI and use for lookups
export const REFERENCE_CONVERSIONS: ReferenceConversion[] = [
  { from: 'g', to: 'mg', multiplyBy: '× 1,000', example: '1 g = 1,000 mg' },
  { from: 'mg', to: 'g', multiplyBy: '÷ 1,000', example: '500 mg = 0.5 g' },
  { from: 'mg', to: 'mcg', multiplyBy: '× 1,000', example: '1 mg = 1,000 mcg' },
  { from: 'mcg', to: 'mg', multiplyBy: '÷ 1,000', example: '250 mcg = 0.25 mg' },
  { from: 'mcg', to: 'nanogram', multiplyBy: '× 1,000', example: '1 mcg = 1,000 ng' },
  { from: 'kg', to: 'lbs', multiplyBy: '× 2.20462', example: '70 kg = 154.3 lbs' },
  { from: 'lbs', to: 'kg', multiplyBy: '÷ 2.20462', example: '154 lbs = 69.8 kg' },
];

export const REFERENCE_DROP_FACTORS: ReferenceDropFactor[] = [
  { type: 'Standard adult', factor: 20, use: 'Most IV fluids (20 gtt/mL)' },
  { type: 'Blood / colloid', factor: 15, use: 'Blood products, albumin (15 gtt/mL)' },
  { type: 'Macro drip', factor: 10, use: 'Rapid fluid resuscitation (10 gtt/mL)' },
  { type: 'Micro / paediatric', factor: 60, use: 'Small-volume paediatric infusions (60 gtt/mL)' },
];

export const HIGH_ALERT_MEDICATIONS: HighAlertMedication[] = [
  {
    drug: 'Insulin',
    safetyPoint: 'Confirm type (rapid/long/mixed), dose in units. Never dose by volume alone.',
    doubleCheck: true,
  },
  {
    drug: 'Heparin IV',
    safetyPoint: 'Units ≠ mg. Check infusion protocol. Independent second check required.',
    doubleCheck: true,
  },
  {
    drug: 'Opioids',
    safetyPoint: 'Weight-based mcg/kg. Check respiratory rate before and after.',
    doubleCheck: true,
  },
  {
    drug: 'KCl IV',
    safetyPoint: 'Never give undiluted. Max rate 10 mmol/hr peripherally.',
    doubleCheck: true,
  },
  {
    drug: 'Methotrexate',
    safetyPoint: 'Confirm weekly, not daily frequency. Tablets can look the same.',
    doubleCheck: true,
  },
  {
    drug: 'Digoxin',
    safetyPoint: 'Narrow therapeutic index. Check renal function and K⁺ before dosing.',
    doubleCheck: true,
  },
  {
    drug: 'Warfarin',
    safetyPoint: 'Variable dose — check INR, current chart dose. Never assume repeat dosage.',
    doubleCheck: true,
  },
];

// Helper to format values elegantly with scientific/localized digits
export function formatValue(n: number | undefined | null): string {
  if (n === undefined || n === null || isNaN(n)) return '—';
  if (Math.abs(n) < 0.001 && n !== 0) return n.toExponential(3);
  // Round to 4 sig figs max
  const r = parseFloat(n.toPrecision(4));
  return r.toLocaleString('en-IE', { maximumFractionDigits: 4 });
}
