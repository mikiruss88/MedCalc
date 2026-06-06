import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  PlusCircle, 
  Trash2, 
  CheckCircle, 
  Info, 
  Sparkles, 
  RefreshCw, 
  AlertTriangle,
  AlertOctagon,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InteractionResult {
  hasInteractions: boolean;
  overallRiskLevel: 'Severe' | 'Moderate' | 'Mild' | 'None';
  summary: string;
  interactions: Array<{
    medications: string[];
    severity: 'Severe' | 'Moderate' | 'Mild';
    mechanism: string;
    clinicalEffects: string;
    recommendation: string;
    sourceUrl?: string;
  }>;
}

// Map common drug generic names to their primary therapeutic classes
const DRUG_TO_CLASS: { [key: string]: string } = {
  // ACE Inhibitors
  'lisinopril': 'ACE_INHIBITOR',
  'ramipril': 'ACE_INHIBITOR',
  'enalapril': 'ACE_INHIBITOR',
  'captopril': 'ACE_INHIBITOR',
  'perindopril': 'ACE_INHIBITOR',
  
  // Potassium-Sparing Diuretics
  'spironolactone': 'K_SPARING_DIURETIC',
  'eplerenone': 'K_SPARING_DIURETIC',
  'triamterene': 'K_SPARING_DIURETIC',
  'amiloride': 'K_SPARING_DIURETIC',

  // PDE5 Inhibitors (Erectile Dysfunction)
  'sildenafil': 'PDE5_INHIBITOR',
  'tadalafil': 'PDE5_INHIBITOR',
  'vardenafil': 'PDE5_INHIBITOR',

  // Nitrates (Vasodilators)
  'nitroglycerin': 'NITRATE',
  'isosorbide dinitrate': 'NITRATE',
  'isosorbide mononitrate': 'NITRATE',
  'isosorbide': 'NITRATE',

  // Anticoagulants (Blood Thinner)
  'warfarin': 'ANTICOAGULANT',
  'heparin': 'ANTICOAGULANT',
  'enoxaparin': 'ANTICOAGULANT',
  'rivaroxaban': 'ANTICOAGULANT',
  'apixaban': 'ANTICOAGULANT',
  'dabigatran': 'ANTICOAGULANT',

  // NSAIDs (Pain Killers)
  'aspirin': 'NSAID',
  'ibuprofen': 'NSAID',
  'naproxen': 'NSAID',
  'diclofenac': 'NSAID',
  'ketorolac': 'NSAID',
  'celecoxib': 'NSAID',
  'meloxicam': 'NSAID',

  // Antidiabetics (Biguanides)
  'metformin': 'METFORMIN',

  // Iodinated Radiographical Contrast
  'iodine contrast dye': 'CONTRAST_DYE',
  'iodine contrast': 'CONTRAST_DYE',
  'contrast dye': 'CONTRAST_DYE',
  'radiographic contrast': 'CONTRAST_DYE',

  // Potassium supplements
  'potassium chloride': 'POTASSIUM_SUPP',
  'potassium': 'POTASSIUM_SUPP',

  // Antimetabolites
  'methotrexate': 'METHOTREXATE',

  // Statins (Cholesterol)
  'simvastatin': 'SIMVASTATIN',
  'atorvastatin': 'STATIN_CYP3A4',
  'lovastatin': 'STATIN_CYP3A4',
  'rosuvastatin': 'STATIN_NON_CYP3A4',
  'pravastatin': 'STATIN_NON_CYP3A4',

  // Others
  'clopidogrel': 'CLOPIDOGREL',
  'omeprazole': 'PPI_OMEPRAZOLE',
  'esomeprazole': 'PPI_OMEPRAZOLE',
  'pantoprazole': 'PPI_OTHER',
  'famotidine': 'H2_BLOCKER',
  'amiodarone': 'AMIODARONE',
  'digoxin': 'DIGOXIN',

  // Lithium
  'lithium': 'LITHIUM',
  'lithium carbonate': 'LITHIUM',

  // Diuretics
  'furosemide': 'LOOP_DIURETIC',
  'bumetanide': 'LOOP_DIURETIC',
  'torsemide': 'LOOP_DIURETIC',

  // SSRIs & MAOIs
  'fluoxetine': 'SSRI',
  'sertraline': 'SSRI',
  'citalopram': 'SSRI',
  'escitalopram': 'SSRI',
  'paroxetine': 'SSRI',
  'phenelzine': 'MAOI',
  'selegiline': 'MAOI',
  'tranylcypromine': 'MAOI',

  // Cardiovascular
  'metoprolol': 'BETA_BLOCKER',
  'atenolol': 'BETA_BLOCKER',
  'propranolol': 'BETA_BLOCKER',
  'carvedilol': 'BETA_BLOCKER',
  'diltiazem': 'CCB_NON_DIHYDRO',
  'verapamil': 'CCB_NON_DIHYDRO',
  'amlodipine': 'CCB_DIHYDRO'
};

// Unified Class-to-Class interactions representing medicines.org.uk spc documentation
const CLASS_SAFETY_RULES = [
  {
    classA: 'ACE_INHIBITOR',
    classB: 'K_SPARING_DIURETIC',
    severity: 'Severe' as const,
    mechanism: 'Concomitant administration combines the aldosterone-lowering properties of the ACE Inhibitor with direct sodium-potassium exchange blockade of the potassium-sparing agent, severely reducing glomerular potassium excretion.',
    clinicalEffects: 'Severe hyperkalemia, progressive AV block, electrocardiographic abnormalities (peaked T waves), and potential cardiac arrest.',
    recommendation: 'Check baseline BMP prior to first dose, then repeat at Day 3 and Day 7. Educate patient to restrict high-potassium diet intake and completely avoid salt-substitutes.'
  },
  {
    classA: 'PDE5_INHIBITOR',
    classB: 'NITRATE',
    severity: 'Severe' as const,
    mechanism: 'PDE5 inhibitors stop degradation of cGMP, creating an accumulation that massively amplifies nitric oxide-mediated vascular smooth muscle relaxation triggered by organic nitrates.',
    clinicalEffects: 'Uncontrolled refractory vasodilation leading to life-threatening acute hypotension, coronary hypoperfusion, myocardial infarction, syncope, or cardiac arrest.',
    recommendation: 'Strictly contraindicated according to EMC guidelines. Nitroglycerin must not be administered within 24 hours of sildenafil/vardenafil, or within 48 hours of tadalafil.'
  },
  {
    classA: 'ANTICOAGULANT',
    classB: 'NSAID',
    severity: 'Severe' as const,
    mechanism: 'NSAIDs promote gastrointestinal mucosal erosion through prostaglandin inhibition and impair primary hemostasis via reversible or irreversible platelet aggregation blockade, multiplying systemic warfarin/heparin bleeding risk.',
    clinicalEffects: 'Massive or fatal internal gastrointestinal bleeding, spontaneous intracranial hemorrhage, hematoma, and prolonged coagulation indices.',
    recommendation: 'Avoid concurrent therapy. Select non-NSAID antipyretics or analgesics (such as Paracetamol/Acetaminophen). If NSAID is unavoidable, monitor blood counts and stool for occult blood regularly.'
  },
  {
    classA: 'ACE_INHIBITOR',
    classB: 'POTASSIUM_SUPP',
    severity: 'Severe' as const,
    mechanism: 'Diminution of aldosterone levels by ACE Inhibitors leads to selective systemic retention of potassium, which gets compounded by exogenous potassium administration.',
    clinicalEffects: 'Profound hyperkalemia, generalized muscle weakness, flaccid paralysis, life-threatening arrhythmias, or sudden cardiac shutdown.',
    recommendation: 'Discontinue empirical potassium supplements unless severe hypokalemia is clinically proven. Monitor serum biochemistry BMP frequently.'
  },
  {
    classA: 'K_SPARING_DIURETIC',
    classB: 'POTASSIUM_SUPP',
    severity: 'Severe' as const,
    mechanism: 'Aldosterone antagonists block distal tubule Na-K exchange channels, rendering the renal clearance of exogenous potassium supplements almost null.',
    clinicalEffects: 'Extremely high serum potassium levels risking cardiac fibrillation or sudden death.',
    recommendation: 'Combinations are strictly contraindicated unless under close clinical inpatient supervision with daily serum lab controls.'
  },
  {
    classA: 'METFORMIN',
    classB: 'CONTRAST_DYE',
    severity: 'Severe' as const,
    mechanism: 'Iodinated contrast media is cleared by the kidneys and can induce transient acute contrast nephropathy, resulting in systemic accumulation of Metformin.',
    clinicalEffects: 'Metformin-Associated Lactic Acidosis (MALA), marked by nausea, vomiting, rapid breathing (Kussmaul), cardiac arrhythmias, and renal failure.',
    recommendation: 'Hold Metformin on the day of contrast imaging and for 48 hours post-procedure; only resume after verifying serum creatinine returns to baseline.'
  },
  {
    classA: 'METHOTREXATE',
    classB: 'NSAID',
    severity: 'Severe' as const,
    mechanism: 'NSAIDs reduce renal blood flow via intrarenal prostaglandins and compete with methotrexate at renal drug efflux transporters (OAT1/OAT3), reducing its clearance.',
    clinicalEffects: 'Critical methotrexate toxicity, complete bone marrow suppression (leukopenia, thrombocytopenia, severe pancytopenia), severe mucosal ulceration, and organ toxicity.',
    recommendation: 'Strictly avoid co-prescription of NSAIDs in intermediate or high-dose methotrexate regimens. Suggest acetaminophen or weak opioids for pain relief.'
  },
  {
    classA: 'AMIODARONE',
    classB: 'DIGOXIN',
    severity: 'Severe' as const,
    mechanism: 'Amiodarone inhibits both renal and biliary P-glycoprotein efflux pumps, which decreases the total body excretion of digoxin by roughly 30% to 50%.',
    clinicalEffects: 'Severe digoxin toxicity, manifesting as bradycardia, toxic heart block, visual color disturbances (chromatopsia / halos), anorexia, or ventriculat tachyarrhythmias.',
    recommendation: 'Upon starting amiodarone, reduce digoxin daily doses by 50% immediately. Measure trough serum digoxin levels regularly.'
  },
  {
    classA: 'PPI_OMEPRAZOLE',
    classB: 'CLOPIDOGREL',
    severity: 'Moderate' as const,
    mechanism: 'Omeprazole is a competitive inhibitor of the CYP2C19 cytochrome P450 pathway, which clopidogrel requires for bioactivation to its active state.',
    clinicalEffects: 'Reduced antiplatelet therapeutic response, leaving platelets uninhibited and raising risks of stroke or coronary stent thrombosis.',
    recommendation: 'Avoid combination. Consider using alternative gastric protectants with lower CYP2C19 affinity, such as pantoprazole, famotidine, or ranitidine.'
  },
  {
    classA: 'SIMVASTATIN',
    classB: 'AMIODARONE',
    severity: 'Moderate' as const,
    mechanism: 'Amiodarone inhibits liver microsomal CYP3A4, leading to decreased clearance of simvastatin and accumulation in muscular tissue.',
    clinicalEffects: 'Severe statin myopathy, intense muscle cramping, or rhabdomyolysis leading to myoglobinuria-induced kidney failure.',
    recommendation: 'Do not exceed 20 mg/day of Simvastatin when administered with amiodarone. Alternative: switch to a non-CYP3A4 metabolized statin like atorvastatin or rosuvastatin under proper medical monitoring.'
  },
  {
    classA: 'LITHIUM',
    classB: 'NSAID',
    severity: 'Moderate' as const,
    mechanism: 'Renal prostaglandin synthesis inhibition by NSAIDs causes renal afferent arteriolar constriction, significantly lowering active lithium clearance.',
    clinicalEffects: 'Severe lithium poisoning: coarse hand tremor, vomiting, dysarthria, neuromuscular hyperactivity, ataxia, and confusion.',
    recommendation: 'Avoid NSAIDs in lithium patients. Perform serial lithium level checks if short-term NSAID therapy is deemed mandatory.'
  },
  {
    classA: 'LITHIUM',
    classB: 'LOOP_DIURETIC',
    severity: 'Moderate' as const,
    mechanism: 'Loop diuretics promote sodium wasting. The kidney compensatory reflex increases sodium-lithium co-transport reabsorption in proximal renal tubules.',
    clinicalEffects: 'Progressive rises in serum lithium concentration culminating in metabolic lithium toxicity.',
    recommendation: 'Monitor serum lithium regularly, maintain standard dietary sodium and fluid intake, and watch for symptoms of lithium retention.'
  },
  {
    classA: 'SSRI',
    classB: 'MAOI',
    severity: 'Severe' as const,
    mechanism: 'Combined receptor reuptake blockage (SSRI) with enzymatic breakdown clearance failure (MAO inhibitor) creates massive concentration of serotonin in synaptic clefts.',
    clinicalEffects: 'Life-threatening Serotonin Syndrome: hyperpyrexia, muscular rigidity, high blood pressure, confusion, and death.',
    recommendation: 'Strictly contraindicated. Must separate therapy with a washout period of at least 14 days; wait 5 weeks after discontinuing fluoxetine before starting an MAOI.'
  },
  {
    classA: 'BETA_BLOCKER',
    classB: 'CCB_NON_DIHYDRO',
    severity: 'Severe' as const,
    mechanism: 'Synergistic suppressive impact on the sinoatrial node, cardiac contractility, and AV nodal pathway conduction delay.',
    clinicalEffects: 'Profound bradycardia, cardiovascular depression, hypotension, complete AV block, or severe heart failure decompensation.',
    recommendation: 'Avoid combination of beta-blockers with verapamil or diltiazem. Dihydropyrdine agents (like amlodipine) are safer but still require blood pressure checks.'
  }
];

// Highly accurate classical drug interactions library (instant matching)
const LOCAL_SAFETY_RULES = [
  {
    medications: ['Lisinopril', 'Spironolactone'],
    severity: 'Severe' as const,
    mechanism: 'Both agents reduce renal excretion of potassium. Spironolactone is a potassium-sparing diuretic, while Lisinopril reduces aldosterone secretion, impairing potassium clearance.',
    clinicalEffects: 'Severe hyperkalemia, cardiac conduction abnormalities, heart block, or cardiac arrest.',
    recommendation: 'Check baseline BMP. Monitor serum potassium and creatinine within 1 week of co-initiation. Consider dose reductions or telemetry for high-risk patients.'
  },
  {
    medications: ['Sildenafil', 'Nitroglycerin'],
    severity: 'Severe' as const,
    mechanism: 'Sildenafil (PDE5 inhibitor) prevents the degradation of cyclic GMP, exponentially multiplying the nitric oxide vasodilatory action of Nitroglycerin.',
    clinicalEffects: 'Catastrophic and refractory systemic hypotension, syncope, myocardial infarction, or death.',
    recommendation: 'Absolutely contraindicated. Do not administer Nitroglycerin if Sildenafil was used within 24 hours (or Tadalafil within 48 hours).'
  },
  {
    medications: ['Warfarin', 'Aspirin'],
    severity: 'Severe' as const,
    mechanism: 'Warfarin depletes functional vitamin K-dependent clotting factors while Aspirin causes irreversible platelet inhibition and gastric mucosal injury.',
    clinicalEffects: 'Massive internal hemorrhage, occult gastrointestinal bleeding, bruising, or clinical shock.',
    recommendation: 'Avoid concurrent use unless clinically specified (e.g., mechanical valve + CAD). Monitor INR closely (target may change), check hematocrit frequently, and monitor stool for occult blood.'
  },
  {
    medications: ['Metformin', 'Iodine Contrast Dye'],
    severity: 'Severe' as const,
    mechanism: 'Intravenous iodine-based radiographic contrast can induce acute kidney injury, resulting in rapid retention of Metformin which is exclusively cleared by the kidneys.',
    clinicalEffects: 'Severe lactic acidosis (Metformin-Associated Lactic Acidosis - MALA), tachypnea, renal shutdown, and high mortality.',
    recommendation: 'Withhold Metformin at or before the imaging study. Do not resume for 48 hours post-procedure, and only after creatinine verification checks confirm baseline renal clearance.'
  },
  {
    medications: ['Spironolactone', 'Potassium Chloride'],
    severity: 'Severe' as const,
    mechanism: 'Additive potassium load. Potassium supplements taken in combination with aldosterone antagonists overwhelm renal secretory capacity.',
    clinicalEffects: 'Profound hyperkalemia, neuromuscular paralysis, and fatal ventricular arrhythmias.',
    recommendation: 'Avoid this combination entirely unless severely hypokalemic with daily serum lab testing.'
  },
  {
    medications: ['Methotrexate', 'Ibuprofen'],
    severity: 'Severe' as const,
    mechanism: 'Non-steroidal anti-inflammatory drugs (NSAIDs) reduce renal blood flow via prostaglandin inhibition and actively compete with methotrexate for renal tubular secretion.',
    clinicalEffects: 'Elevated serum methotrexate levels, profound bone marrow suppression (pancytopenia), acute kidney injury, and systemic mucositis.',
    recommendation: 'Avoid NSAIDs in patients receiving intermediate or high-dose methotrexate. Monitor renal labs and CBC. Use acetaminophen as an alternative analgesic.'
  },
  {
    medications: ['Amiodarone', 'Digoxin'],
    severity: 'Severe' as const,
    mechanism: 'Amiodarone inhibits renal and biliary P-glycoprotein (P-gp), which reduces the clearance of digoxin by nearly 50%.',
    clinicalEffects: 'Digoxin toxicity: dangerous AV block, progressive bradycalcemia, visual changes (yellow/green halos), and vomiting.',
    recommendation: 'Decrease digoxin dosage by 30% to 50% upon starting amiodarone. Monitor therapeutic drug levels of digoxin regularly.'
  },
  {
    medications: ['Clopidogrel', 'Omeprazole'],
    severity: 'Moderate' as const,
    mechanism: 'Omeprazole is a competitive inhibitor of CYP2C19, the cytochrome P450 enzyme necessary to biotransform clopidogrel into its active drug metabolite.',
    clinicalEffects: 'Significantly decreased antiplatelet therapeutic response, raising the risk of stent thrombosis or myocardial infarction.',
    recommendation: 'Select alternative gastric acid controllers such as Famotidine or Pantoprazole which exhibit much weaker CYP2C19 inhibition.'
  },
  {
    medications: ['Simvastatin', 'Amiodarone'],
    severity: 'Moderate' as const,
    mechanism: 'Amiodarone inhibits CYP3A4, the liver enzyme responsible for Simvastatin clearance, raising statin serum levels.',
    clinicalEffects: 'Statin-induced myopathy, severe rhabdomyolysis, muscle pain, and secondary acute injury from myoglobinuria.',
    recommendation: 'Limit simvastatin dose to a maximum of 20 mg/day when paired with amiodarone, or transition to a non-CYP3A4 statin (e.g., Rosuvastatin or Pravastatin).'
  }
];

const SUGGESTED_DRUGS = [
  'Aspirin',
  'Warfarin',
  'Ibuprofen',
  'Lisinopril',
  'Spironolactone',
  'Metformin',
  'Sildenafil',
  'Nitroglycerin',
  'Heparin',
  'Methotrexate',
  'Simvastatin',
  'Clopidogrel',
  'Digoxin',
  'Amiodarone',
  'Potassium Chloride',
  'Omeprazole',
  'Lithium',
  'Furosemide',
  'Sertraline',
  'Fluoxetine',
  'Metoprolol',
  'Verapamil',
  'Amlodipine'
];

export default function InteractionsPanel() {
  const [medications, setMedications] = useState<string[]>([]);
  const [inputVal, setInputVal] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Checking states
  const [isLoading, setIsLoading] = useState(false);
  const [aiResult, setAiResult] = useState<InteractionResult | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Local rules matching
  const [matchedLocalRules, setMatchedLocalRules] = useState<Array<{
    medications: string[];
    severity: 'Severe' | 'Moderate' | 'Mild';
    mechanism: string;
    clinicalEffects: string;
    recommendation: string;
    sourceUrl?: string;
  }>>([]);

  // Instant local rule matching on medication changes
  useEffect(() => {
    if (medications.length < 2) {
      setMatchedLocalRules([]);
      return;
    }

    const matches: Array<{
      medications: string[];
      severity: 'Severe' | 'Moderate' | 'Mild';
      mechanism: string;
      clinicalEffects: string;
      recommendation: string;
      sourceUrl?: string;
    }> = [];

    // Helper: fuzzy matches drug input to known generic classes
    const getClassForDrug = (drugName: string): string | null => {
      const norm = drugName.toLowerCase().trim();
      for (const [key, value] of Object.entries(DRUG_TO_CLASS)) {
        if (norm.includes(key) || key.includes(norm)) {
          return value;
        }
      }
      return null;
    };

    // Evaluate all unique pairs
    for (let i = 0; i < medications.length; i++) {
      for (let j = i + 1; j < medications.length; j++) {
        const medA = medications[i];
        const medB = medications[j];

        const classA = getClassForDrug(medA);
        const classB = getClassForDrug(medB);

        if (classA && classB) {
          CLASS_SAFETY_RULES.forEach((rule) => {
            if (
              (rule.classA === classA && rule.classB === classB) ||
              (rule.classA === classB && rule.classB === classA)
            ) {
              matches.push({
                medications: [medA, medB],
                severity: rule.severity,
                mechanism: rule.mechanism,
                clinicalEffects: rule.clinicalEffects,
                recommendation: rule.recommendation,
                sourceUrl: `https://www.medicines.org.uk/emc/search?q=${encodeURIComponent(medA)}+${encodeURIComponent(medB)}`
              });
            }
          });
        }
      }
    }

    // Backup: exact/containing generic drug matches on direct name database
    LOCAL_SAFETY_RULES.forEach((rule) => {
      const med1 = rule.medications[0].toLowerCase();
      const med2 = rule.medications[1].toLowerCase();
      
      const hasMed1 = medications.some(m => m.toLowerCase().includes(med1));
      const hasMed2 = medications.some(m => m.toLowerCase().includes(med2));
      
      if (hasMed1 && hasMed2) {
        // Prevent duplicate rule listings
        const holdsDuplicate = matches.some(m => 
          (m.medications[0].toLowerCase().includes(med1) && m.medications[1].toLowerCase().includes(med2)) ||
          (m.medications[0].toLowerCase().includes(med2) && m.medications[1].toLowerCase().includes(med1))
        );
        if (!holdsDuplicate) {
          matches.push({
            medications: rule.medications,
            severity: rule.severity,
            mechanism: rule.mechanism,
            clinicalEffects: rule.clinicalEffects,
            recommendation: rule.recommendation,
            sourceUrl: `https://www.medicines.org.uk/emc/search?q=${encodeURIComponent(rule.medications[0])}+${encodeURIComponent(rule.medications[1])}`
          });
        }
      }
    });

    setMatchedLocalRules(matches);
  }, [medications]);

  const addMedication = (med: string) => {
    const trimmed = med.trim();
    if (!trimmed) return;
    
    // Case insensitive duplication check
    if (medications.some(m => m.toLowerCase() === trimmed.toLowerCase())) {
      setInputVal('');
      setShowSuggestions(false);
      return;
    }

    // Capitalize first letter elegantly
    const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    setMedications([...medications, formatted]);
    setInputVal('');
    setShowSuggestions(false);
    // Clear old AI results because the drug set modified
    setAiResult(null);
    setErrorText(null);
  };

  const removeMedication = (index: number) => {
    const updated = medications.filter((_, i) => i !== index);
    setMedications(updated);
    setAiResult(null);
    setErrorText(null);
  };

  const clearAllMedications = () => {
    setMedications([]);
    setAiResult(null);
    setErrorText(null);
    setMatchedLocalRules([]);
  };

  const runComprehensiveAiCheck = async () => {
    if (medications.length < 2) {
      setErrorText("Please add at least 2 medications to run an AI scan.");
      return;
    }

    setIsLoading(true);
    setErrorText(null);
    setAiResult(null);

    try {
      const response = await fetch('/api/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medications })
      });

      if (!response.ok) {
        throw new Error('Server returned an error status during the evaluation.');
      }

      const data = await response.json();
      
      if (data.fallback) {
        // No API Key, handle gracefully
        setErrorText(
          "Gemini API Key is not configured on this workspace. Running in high-reliability Local Safety Rules Mode instead."
        );
      } else {
        setAiResult(data);
      }
    } catch (err: any) {
      console.error(err);
      setErrorText("AI Safety Audit was unreachable. Please utilize local safety rule matching or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSuggestions = SUGGESTED_DRUGS.filter(
    (drug) => 
      drug.toLowerCase().includes(inputVal.toLowerCase()) &&
      !medications.map(m => m.toLowerCase()).includes(drug.toLowerCase())
  );

  // Overall Severity Color Map
  const getSeverityStyles = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'severe':
        return {
          bg: 'bg-red-50 border-red-200 text-red-800',
          badge: 'bg-red-100 text-red-800 border-red-300',
          icon: AlertOctagon,
          accent: 'text-red-600'
        };
      case 'moderate':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-800',
          badge: 'bg-amber-100 text-amber-800 border-amber-300',
          icon: AlertTriangle,
          accent: 'text-amber-600'
        };
      case 'mild':
        return {
          bg: 'bg-blue-50 border-blue-200 text-blue-800',
          badge: 'bg-blue-100 text-blue-800 border-blue-300',
          icon: Info,
          accent: 'text-blue-500'
        };
      default:
        return {
          bg: 'bg-slate-50 border-slate-200 text-slate-800',
          badge: 'bg-slate-100 text-slate-800 border-slate-300',
          icon: Info,
          accent: 'text-slate-500'
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-med-border overflow-hidden">
      <div className="border-b border-slate-100 p-5 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-sky text-teal rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-xs">
            <ShieldAlert className="w-5 h-5 text-teal" />
          </div>
          <div>
            <h3 className="text-navy font-bold text-lg leading-snug font-sans">Drug-Drug Interaction Checker</h3>
            <p className="text-slate text-xs font-medium">Verify compatibility and prevent adverse clinical drug reactions at point-of-care</p>
          </div>
        </div>
        {medications.length > 0 && (
          <button
            onClick={clearAllMedications}
            className="text-xs font-bold text-slate hover:text-red-600 transition-colors cursor-pointer"
          >
            Clear List
          </button>
        )}
      </div>

      <div className="p-6">
        {/* Top Clinical Header Alert banner */}
        <div className="bg-sky rounded-xl p-4 mb-6 font-mono text-xs text-teal flex items-start gap-3 border border-blue-100 shadow-xs">
          <Info className="w-4 h-4 text-teal shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block text-navy font-sans mb-1">Double-Match Architecture</span>
            <span className="text-slate font-sans block leading-normal">
              Inputs are instantly scanned against local high-alert clinical drug rules. Select "AI Safety Audit" to perform a deep, real-time pharmacology context analysis powered by server-side Gemini.
            </span>
          </div>
        </div>

        {/* Medication Input Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start mb-6">
          <div className="lg:col-span-8 relative">
            <label className="block text-[10px] uppercase font-extrabold tracking-wider text-slate mb-1.5">
              Enter Medication Generic Name
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="e.g. Lisinopril, Warfarin, Nitroglycerin..."
                  value={inputVal}
                  onChange={(e) => {
                    setInputVal(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addMedication(inputVal);
                    }
                  }}
                  className="w-full bg-off border border-med-border rounded-xl px-4 py-3 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal transition-all"
                />
                
                {/* Autocomplete suggestions dropdown */}
                {showSuggestions && inputVal && (
                  <div className="absolute z-50 w-full left-0 mt-1.5 bg-white border border-med-border rounded-xl shadow-lg max-h-56 overflow-y-auto">
                    {filteredSuggestions.length > 0 ? (
                      filteredSuggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => addMedication(suggestion)}
                          className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-navy cursor-pointer border-b border-slate-50 last:border-0"
                        >
                          {suggestion}
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-2.5 text-xs text-slate-400 font-medium">
                        Press Enter to add custom: <span className="font-bold text-slate-700">"{inputVal}"</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={() => addMedication(inputVal)}
                className="bg-teal hover:bg-navy text-white text-xs font-extrabold px-5 py-3 rounded-xl transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                Add
              </button>
            </div>

            {/* Click outside to close helper */}
            {showSuggestions && (
              <div 
                className="fixed inset-0 z-40 transparent" 
                onClick={() => setShowSuggestions(false)}
              />
            )}
          </div>

          <div className="lg:col-span-4 bg-slate-50 rounded-xl p-4 border border-slate-100 Self-stretch flex flex-col justify-center min-h-[80px]">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
              Active Patient Regimen
            </span>
            <div className="text-xl font-extrabold text-navy font-sans">
              {medications.length} <span className="text-xs font-semibold text-slate">Medication{medications.length !== 1 ? 's' : ''} added</span>
            </div>
          </div>
        </div>

        {/* Current Medication Tags List */}
        <div className="mb-8">
          <label className="block text-[10px] uppercase font-extrabold tracking-wider text-slate mb-2">
            Selected Regimen (Drag & Drop or Click to edit/remove)
          </label>
          {medications.length === 0 ? (
            <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-xl p-8 text-center text-slate text-xs font-medium">
               regimens are currently empty. Type or select medication names to construct an active patient regimen profile.
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap gap-2">
                <AnimatePresence>
                  {medications.map((med, idx) => (
                    <motion.div
                      key={med + idx}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex items-center gap-2 bg-sky text-teal font-semibold text-xs border border-blue-100 rounded-lg px-3 py-1.5 shadow-2xs"
                    >
                      <span>{med}</span>
                      <button
                        onClick={() => removeMedication(idx)}
                        className="text-slate-400 hover:text-red-500 transition-all cursor-pointer rounded-full p-0.5 hover:bg-red-50 focus:outline-none"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Quick link button leading directly to medicines.org.uk lookup */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 mt-4">
                <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-2 font-mono">
                  UK Electronic Medicines Compendium (EMC) Monographs Quick Search
                </span>
                <div className="flex flex-wrap gap-2">
                  {medications.map((med, idx) => (
                    <a
                      key={"emc-monograph-" + idx}
                      href={`https://www.medicines.org.uk/emc/search?q=${encodeURIComponent(med)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 bg-white text-slate-700 hover:text-teal font-semibold text-xs border border-slate-200 rounded-lg px-3 py-1.5 shadow-3xs transition-all hover:border-teal/30 hover:scale-[1.01] cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-teal" />
                      <span>{med} SPC monograph ↗</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Button Segment */}
        {medications.length >= 2 && (
          <div className="border-t border-slate-100 pt-6 flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
            <div className="text-xs font-medium text-slate text-center md:text-left">
              Regimen set looks ready. Analyze using our advanced dual inspection framework.
            </div>
            
            <button
              onClick={runComprehensiveAiCheck}
              disabled={isLoading}
              className={`w-full md:w-auto inline-flex items-center justify-center gap-2 bg-teal hover:bg-navy text-white text-xs font-extrabold uppercase tracking-wider px-6 py-3.5 rounded-xl transition-all shadow-md cursor-pointer ${
                isLoading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  AI Clinical Scan Running...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" />
                  Run comprehensive AI safety audit
                </>
              )}
            </button>
          </div>
        )}

        {/* Error/Warning Notifications */}
        {errorText && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4 mb-6 text-xs flex items-start gap-2 leading-relaxed font-sans">
            <AlertTriangle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Status Notice</span>
              {errorText}
            </div>
          </div>
        )}

        {/* ==================== RESULTS SECTION ==================== */}

        {/* 1. LOCAL CLINICAL DATABASE TARGET MATCHES */}
        {matchedLocalRules.length > 0 && (
          <div className="mb-8">
            <h4 className="text-navy font-bold text-xs uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-3 bg-red-600 rounded-full"></span>
              Severe Local Rule Match (Critical Clinical Alarms)
            </h4>
            
            <div className="space-y-4">
              {matchedLocalRules.map((rule, index) => {
                const styles = getSeverityStyles(rule.severity);
                const IconComponent = styles.icon;

                return (
                  <motion.div
                    key={'local-' + index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`border rounded-xl p-5 ${styles.bg} shadow-xs relative overflow-hidden`}
                  >
                    {/* Background glow token */}
                    <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-24 h-24 bg-red-500/5 rounded-full pointer-events-none" />

                    <div className="flex items-start gap-3">
                      <div className={`p-1.5 rounded-lg bg-white shadow-3xs ${styles.accent}`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="text-sm font-bold text-navy font-mono">
                            {rule.medications.join(' ↔ ')}
                          </span>
                          <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-full border ${styles.badge}`}>
                            {rule.severity} RISK
                          </span>
                        </div>

                        <div className="space-y-3.5 mt-2.5">
                          <div>
                            <span className="block text-[10px] uppercase font-extrabold tracking-wider text-slate-500">
                              Pharmacological Mechanism
                            </span>
                            <p className="text-xs text-slate-800 leading-normal font-medium font-sans">
                              {rule.mechanism}
                            </p>
                          </div>

                          <div>
                            <span className="block text-[10px] uppercase font-extrabold tracking-wider text-slate-500">
                              Clinical Safety Consequences
                            </span>
                            <p className="text-xs text-slate-800 leading-normal font-medium font-sans">
                              {rule.clinicalEffects}
                            </p>
                          </div>

                          <div className="bg-white/60 rounded-lg p-3 border border-slate-100">
                            <span className="block text-[10px] uppercase font-extrabold tracking-wider text-emerald-800 font-bold mb-1">
                              Proactive Clinical Advice / Recommendation
                            </span>
                            <p className="text-xs text-emerald-800 leading-normal font-semibold font-sans">
                              {rule.recommendation}
                            </p>
                          </div>

                          {rule.sourceUrl && (
                            <div className="mt-2.5 flex justify-end">
                              <a
                                href={rule.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal hover:text-navy hover:underline transition-all bg-white/85 border border-teal/20 px-3 py-1.5 rounded-lg shadow-2xs hover:scale-[1.01] cursor-pointer"
                              >
                                <BookOpen className="w-3.5 h-3.5 text-teal" />
                                Search UK EMC Monograph ↗
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. REAL-TIME AI SCAN RESULTS (GEMINI SERVICE) */}
        <AnimatePresence>
          {aiResult && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="mt-6 border-t border-slate-100 pt-6"
            >
              <div className="bg-emerald-50/50 border border-emerald-200/50 rounded-2xl overflow-hidden shadow-xs mb-6">
                <div className="bg-emerald-50/90 text-emerald-800 px-5 py-4 flex items-center justify-between border-b border-emerald-100">
                  <div className="flex items-center gap-2 font-extrabold text-xs uppercase tracking-wider">
                    <Sparkles className="w-4.5 h-4.5 text-emerald-600 animate-pulse animate-bounce" />
                    <span>Gemini AI Safety Audit Completed</span>
                  </div>
                  <span className={`text-[10px] font-black border uppercase px-2.5 py-0.5 rounded-full ${
                    aiResult.overallRiskLevel.toLowerCase() === 'severe' 
                      ? 'bg-red-500/10 text-red-700 border-red-200/50' 
                      : aiResult.overallRiskLevel.toLowerCase() === 'moderate'
                      ? 'bg-amber-500/10 text-amber-700 border-amber-200/50'
                      : 'bg-emerald-500/10 text-emerald-700 border-emerald-200/50'
                  }`}>
                    {aiResult.overallRiskLevel} Risk profile
                  </span>
                </div>

                <div className="p-5 font-sans leading-relaxed text-sm">
                  {/* Summary comment */}
                  <div className="mb-6">
                    <span className="block text-[10px] uppercase font-extrabold tracking-wider text-slate-500 mb-1">
                      Clinical Executive Summary
                    </span>
                    <p className="text-navy font-semibold text-xs leading-relaxed md:text-sm italic">
                      "{aiResult.summary}"
                    </p>
                  </div>

                  {/* AI Interactions List */}
                  {aiResult.hasInteractions && aiResult.interactions.length > 0 ? (
                    <div className="space-y-4">
                      <span className="block text-[10px] uppercase font-extrabold tracking-wider text-slate-500 mb-2">
                        Identified Drug-Drug Interplay Risks
                      </span>
                      
                      {aiResult.interactions.map((interaction, i) => {
                        const styles = getSeverityStyles(interaction.severity);
                        const IconComponent = styles.icon;

                        return (
                          <div 
                            key={'ai-int-' + i} 
                            className="bg-white border border-slate-100 rounded-xl p-4 shadow-2xs hover:border-slate-200 transition-all"
                          >
                            <div className="flex items-center justify-between border-b border-slate-50 pb-2.5 mb-3 flex-wrap gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs text-navy bg-slate-50 border border-slate-100 rounded-md px-2.5 py-1">
                                  {interaction.medications.join(' + ')}
                                </span>
                              </div>
                              <span className={`text-[9px] uppercase font-extrabold px-2 py-0.5 border rounded-full ${styles.badge}`}>
                                {interaction.severity}
                              </span>
                            </div>

                            <div className="space-y-3">
                              <div>
                                <span className="block text-[9px] uppercase font-extrabold tracking-wider text-slate-400">
                                  Pharmacology & Mechanism
                                </span>
                                <p className="text-slate-700 text-xs mt-0.5 leading-normal">
                                  {interaction.mechanism}
                                </p>
                              </div>

                              <div>
                                <span className="block text-[9px] uppercase font-extrabold tracking-wider text-slate-400">
                                  Adverse Physiological Output
                                </span>
                                <p className="text-slate-700 text-xs mt-0.5 leading-normal">
                                  {interaction.clinicalEffects}
                                </p>
                              </div>

                              <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                                <span className="block text-[9px] uppercase font-extrabold tracking-wider text-teal">
                                  Mitigation / Suggestion
                                </span>
                                <p className="text-slate-800 text-xs mt-0.5 font-medium leading-normal">
                                  {interaction.recommendation}
                                </p>
                              </div>

                              {interaction.sourceUrl && (
                                <div className="mt-2.5 flex justify-end">
                                  <a
                                    href={interaction.sourceUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[10px] font-bold text-teal hover:text-navy hover:underline transition-colors border border-teal/15 bg-slate-50/50 px-2.5 py-1.5 rounded-lg cursor-pointer"
                                  >
                                    <ExternalLink className="w-3 h-3 text-teal" />
                                    EMC Monograph Source ↗
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="bg-emerald-50/20 border border-emerald-100 text-emerald-800 text-xs font-semibold rounded-xl p-4 flex items-center gap-2.5">
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      No interactions identified currently between added medications within standard pharmacological databases.
                    </div>
                  )}

                  <div className="mt-5 pt-4 border-t border-slate-200/50 text-[10px] text-slate-400 flex flex-wrap gap-x-4">
                    <span>Clinical LLM Engine Evaluation</span>
                    <span>•</span>
                    <span>Safety Standard check</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3. COGNITIVE REGIMEN INSTRUCTION ADVICE FOR NO ADDED MEDS */}
        {medications.length < 2 && matchedLocalRules.length === 0 && !aiResult && (
          <div className="border border-dashed border-slate-200 rounded-2xl p-6 bg-slate-50/30 flex flex-col items-center justify-center text-center">
            <ShieldAlert className="w-7 h-7 text-slate-400 mb-2" />
            <h5 className="text-navy font-bold text-xs uppercase tracking-wider mb-1">Point-of-Care Advisory</h5>
            <p className="text-slate text-xs max-w-sm leading-relaxed">
              Adding active regimens checks compatibility metrics instantly. Incorporate all baseline, PRN, and newly ordered drugs before administering to identify critical warning signals.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
