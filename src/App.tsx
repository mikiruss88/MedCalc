import React, { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Footer from './components/Footer';

// Clinical math panels
import BasicDosePanel from './components/panels/BasicDosePanel';
import WeightBasedPanel from './components/panels/WeightBasedPanel';
import IvInfusionPanel from './components/panels/IvInfusionPanel';
import DripRatePanel from './components/panels/DripRatePanel';
import UnitConverterPanel from './components/panels/UnitConverterPanel';
import ReferencePanel from './components/panels/ReferencePanel';
import InteractionsPanel from './components/panels/InteractionsPanel';

// Icons
import {
  Syringe,
  Scale,
  Activity,
  Watch,
  RefreshCw,
  ClipboardList,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type TabType = 'basic' | 'weight' | 'infusion' | 'drip' | 'units' | 'reference' | 'interactions';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('basic');

  const tabs = [
    { id: 'basic' as const, label: 'Basic Dose', icon: Syringe },
    { id: 'weight' as const, label: 'Weight-Based', icon: Scale },
    { id: 'infusion' as const, label: 'IV Infusion', icon: Activity },
    { id: 'drip' as const, label: 'Drip Rate', icon: Watch },
    { id: 'units' as const, label: 'Unit Convert', icon: RefreshCw },
    { id: 'interactions' as const, label: 'Drug Interactions', icon: ShieldAlert },
    { id: 'reference' as const, label: 'Reference Table', icon: ClipboardList },
  ];

  const renderActivePanel = () => {
    switch (activeTab) {
      case 'basic':
        return <BasicDosePanel />;
      case 'weight':
        return <WeightBasedPanel />;
      case 'infusion':
        return <IvInfusionPanel />;
      case 'drip':
        return <DripRatePanel />;
      case 'units':
        return <UnitConverterPanel />;
      case 'interactions':
        return <InteractionsPanel />;
      case 'reference':
        return <ReferencePanel />;
      default:
        return <BasicDosePanel />;
    }
  };

  return (
    <div className="min-height-screen flex flex-col bg-off text-navy font-sans antialiased">
      {/* 1. STICKY CLIENT HEADER */}
      <Header />

      {/* 2. MAIN COGNITIVE HERO BLOCK */}
      <Hero />

      {/* 3. APPLICATION RUNTIME CONTAINER */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-8">
        
        {/* Dynamic Tab Bar Navigation header */}
        <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-med-border flex flex-wrap gap-1 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[125px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer focus:outline-none border ${
                  isActive
                    ? 'bg-sky text-teal border-blue-100 shadow-xs'
                    : 'bg-transparent text-slate border-transparent hover:bg-slate-50 hover:text-navy'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-mint' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Smooth Tab Panel Transitions container */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {renderActivePanel()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* 4. CLINICAL COMPLIANCE FOOTER */}
      <Footer />
    </div>
  );
}
