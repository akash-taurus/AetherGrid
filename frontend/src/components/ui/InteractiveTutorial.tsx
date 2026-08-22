import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  ArrowLeft, 
  X, 
  Sparkles, 
  CheckCircle2, 
  Activity, 
  User, 
  Layers, 
  ShieldCheck, 
  Lock,
  ArrowDown,
  ArrowUp,
  Bot,
  BookOpen,
  Lightbulb,
  Info
} from 'lucide-react';
import type { ViewMode } from '../../types';
import { TactileButton } from './TactileButton';
import { simClient } from '../../services/api';

export interface TutorialStep {
  stepNumber: number;
  chapterTag: string;
  title: string;
  subtitle: string;
  analogyTitle: string;
  analogyText: string;
  simpleExplanation: string;
  whyItMatters: string;
  targetMode: ViewMode;
  arrowDirection: 'down' | 'right' | 'left' | 'up';
  actionHint: string;
  quickActionLabel?: string;
  quickAction?: () => void;
  icon: React.ReactNode;
}

const tutorialSteps: TutorialStep[] = [
  {
    stepNumber: 1,
    chapterTag: 'Chapter 1 of 6',
    title: 'The Simulation Clock & Weather Machine',
    subtitle: 'Controlling Time, Sunshine & Rain for the Whole Neighborhood',
    analogyTitle: 'Real-World Analogy: Sandbox Video Game',
    analogyText: 'You have a control panel that lets you change what time of day it is and what the weather is doing across the entire neighborhood.',
    simpleExplanation: 'During the day (around 12:00 noon), the sun shines bright and rooftop solar panels make lots of clean electricity. At night or when it rains, solar panels pause generation. This clock controls the physics simulation so you can see how electricity flows across all 24 hours of the day.',
    whyItMatters: 'We test what happens when weather changes suddenly (like when a storm cloud passes over the neighborhood) to ensure the power grid stays perfectly stable.',
    targetMode: 'overview',
    arrowDirection: 'down',
    actionHint: 'Try pressing Space to Play/Pause, click "+15m" to skip time forward, or select Rainy weather to watch solar output drop.',
    quickActionLabel: 'Step Time Forward +15m',
    quickAction: () => simClient.step(),
    icon: <Activity className="w-5 h-5" />,
  },
  {
    stepNumber: 2,
    chapterTag: 'Chapter 2 of 6',
    title: 'Meet the Solar Families (The Prosumers)',
    subtitle: 'What is a Prosumer? Making, Storing & Sharing Clean Energy',
    analogyTitle: 'Real-World Analogy: Home Baker',
    analogyText: 'A baker makes cookies (Producer) and eats them with their family (Consumer). A Prosumer simply does both with rooftop electricity.',
    simpleExplanation: 'Standard homes only purchase power from distant grid stations. Prosumer homes generate their own green electricity with rooftop solar panels. When panels produce more energy than the household consumes, the surplus is stored in home batteries or traded directly with neighbors.',
    whyItMatters: 'Families save money in INR on their electricity bills, prevent local power outages, and contribute clean energy to the grid.',
    targetMode: 'prosumer',
    arrowDirection: 'right',
    actionHint: 'Check out the Sharma Family (Bus #1). Look at their INR Wallet balance and watch their battery state of charge.',
    icon: <User className="w-5 h-5" />,
  },
  {
    stepNumber: 3,
    chapterTag: 'Chapter 3 of 6',
    title: 'Autonomous Trading Agent (AI Helper)',
    subtitle: 'An Intelligent Software Assistant That Manages Energy Automatically',
    analogyTitle: 'Real-World Analogy: Smart Digital Assistant',
    analogyText: 'An autonomous helper monitors energy markets continuously and secures optimal trades without requiring manual supervision.',
    simpleExplanation: 'Residents do not need to monitor electricity rates constantly. Each home is equipped with an AI Auto-Trader that forecasts solar generation and consumption, automatically selling surplus energy when prices peak and buying when battery reserves drop.',
    whyItMatters: 'Automation eliminates manual complexity, executing optimal market orders in milliseconds to minimize cost.',
    targetMode: 'prosumer',
    arrowDirection: 'right',
    actionHint: 'Toggle the Auto-Trader button to observe autonomous dispatch, or open Manual Order Placement to set custom limit prices.',
    icon: <Bot className="w-5 h-5" />,
  },
  {
    stepNumber: 4,
    chapterTag: 'Chapter 4 of 6',
    title: 'Neighborhood Energy Market (P2P Double Auction)',
    subtitle: 'How Neighbors Buy & Sell Solar Energy Directly to Each Other',
    analogyTitle: 'Real-World Analogy: Direct Community Exchange',
    analogyText: 'Producers and buyers exchange goods directly at fair market equilibrium without costly intermediaries.',
    simpleExplanation: 'Neighbors trade electricity directly via a continuous double auction. Homes with surplus solar submit ask orders, while deficit homes submit bid orders. The market matches orders at the midpoint clearing price (e.g. ₹4.50/kWh), yielding higher earnings for sellers and lower costs for buyers compared to standard tariffs (₹8.00/kWh).',
    whyItMatters: 'Direct peer-to-peer trading removes intermediary markups and incentivizes rooftop solar adoption.',
    targetMode: 'prosumer',
    arrowDirection: 'left',
    actionHint: 'Observe the Order Book Depth list on the right to see bids and asks match live as time advances.',
    quickActionLabel: 'Trigger Instant Market Match',
    quickAction: () => {
      fetch('http://localhost:8000/api/v1/market/clear-social-welfare', { method: 'POST' }).catch(() => {});
    },
    icon: <Layers className="w-5 h-5" />,
  },
  {
    stepNumber: 5,
    chapterTag: 'Chapter 5 of 6',
    title: 'Distribution Substation & Safety Envelope (DISCOM SCADA)',
    subtitle: 'Maintaining Safe Voltages & Thermal Limits Across Feeder Lines',
    analogyTitle: 'Real-World Analogy: Grid Safety Controller',
    analogyText: 'Ensuring continuous flow while preventing overloading and maintaining safe operating boundaries across all branches.',
    simpleExplanation: 'All 12 nodes connect to a local distribution transformer (250 kVA rating). The SCADA digital twin evaluates AC Optimal Power Flow (AC-OPF) constraints continuously, maintaining feeder voltages strictly within statutory 230V ±6% limits while collecting automated wheeling fees (₹0.75/kWh).',
    whyItMatters: 'Grid operators maintain grid reliability, prevent transformer degradation, and collect wheeling revenue.',
    targetMode: 'operator',
    arrowDirection: 'up',
    actionHint: 'Inspect the 415V Feeder Digital Twin map to view all 12 smart nodes and substation load metrics.',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    stepNumber: 6,
    chapterTag: 'Chapter 6 of 6',
    title: 'Cryptographic Privacy & Verification (zk-SNARKs)',
    subtitle: 'Proving Valid Settlement Without Exposing Private Household Data',
    analogyTitle: 'Real-World Analogy: Zero-Knowledge Verification',
    analogyText: 'Proving mathematical compliance with energy conservation rules without disclosing confidential consumption records.',
    simpleExplanation: 'Energy trade batches are verified on-chain using Groth16 zero-knowledge proofs (zk-SNARKs). This mathematically proves that traded energy was generated and conserved without revealing sensitive household activity schedules to outside parties.',
    whyItMatters: 'Guarantees auditability and prevents double-spending while preserving citizen privacy.',
    targetMode: 'operator',
    arrowDirection: 'up',
    actionHint: 'Click any block in the Energy Ledger to inspect Groth16 verification status, and click Export Audit for compliance reports.',
    icon: <Lock className="w-5 h-5" />,
  },
];

interface InteractiveTutorialProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchMode: (mode: ViewMode) => void;
}

export const InteractiveTutorial: React.FC<InteractiveTutorialProps> = ({
  isOpen,
  onClose,
  onSwitchMode,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Always reset to Step 1 whenever tutorial is opened
  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
      onSwitchMode(tutorialSteps[0].targetMode);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const step = tutorialSteps[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === tutorialSteps.length - 1;

  const handleNext = () => {
    if (!isLast) {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      onSwitchMode(tutorialSteps[nextIndex].targetMode);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      onSwitchMode(tutorialSteps[prevIndex].targetMode);
    }
  };

  const handleJumpToStep = (index: number) => {
    setCurrentStepIndex(index);
    onSwitchMode(tutorialSteps[index].targetMode);
  };

  const renderArrowIndicator = () => {
    switch (step.arrowDirection) {
      case 'down':
        return (
          <div className="flex flex-col items-center gap-1.5 text-stone-950 dark:text-white animate-bounce mt-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 px-3 py-1 rounded-sm border border-stone-300 dark:border-stone-700">
              Inspect Controls Below
            </span>
            <div className="p-2.5 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-md">
              <ArrowDown className="w-5 h-5" />
            </div>
          </div>
        );
      case 'up':
        return (
          <div className="flex flex-col items-center gap-1.5 text-stone-950 dark:text-white animate-bounce mt-3">
            <div className="p-2.5 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-md">
              <ArrowUp className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 px-3 py-1 rounded-sm border border-stone-300 dark:border-stone-700">
              Inspect Grid SCADA Above
            </span>
          </div>
        );
      case 'right':
        return (
          <div className="flex items-center gap-2 text-stone-950 dark:text-white animate-pulse mt-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 px-3 py-1 rounded-sm border border-stone-300 dark:border-stone-700">
              Inspect Household Panel on Right
            </span>
            <div className="p-2.5 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-md">
              <ArrowRight className="w-5 h-5" />
            </div>
          </div>
        );
      case 'left':
        return (
          <div className="flex items-center gap-2 text-stone-950 dark:text-white animate-pulse mt-3">
            <div className="p-2.5 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-md">
              <ArrowLeft className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 px-3 py-1 rounded-sm border border-stone-300 dark:border-stone-700">
              Inspect Order Book on Left
            </span>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#121215] border-2 border-stone-900 dark:border-stone-100 rounded-md max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header with Step Counter & Close */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950">
              {step.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase tracking-widest text-stone-500 dark:text-stone-400">
                  {step.chapterTag}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-sm font-mono font-bold uppercase bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-100">
                  Screen: {step.targetMode.toUpperCase()}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-stone-950 dark:text-white mt-0.5">
                {step.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-900 dark:hover:text-white p-2 rounded-sm transition-colors cursor-pointer hover:scale-110"
            title="Exit Tutorial"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Step Content with Clean Sections */}
        <div className="flex-1 overflow-y-auto space-y-5 pr-2 font-sans">
          
          {/* Subtitle Banner */}
          <div className="flex items-center gap-2 text-sm font-bold text-stone-600 dark:text-stone-300 font-mono">
            <BookOpen className="w-4 h-4 text-stone-900 dark:text-white shrink-0" />
            <span>{step.subtitle}</span>
          </div>

          {/* 1. Analogy Box */}
          <div className="p-4 rounded-sm bg-stone-100 dark:bg-[#18181b] border border-stone-300 dark:border-stone-700 space-y-1.5">
            <div className="flex items-center gap-2 text-stone-900 dark:text-white font-mono font-bold text-xs uppercase tracking-wider">
              <Lightbulb className="w-4 h-4 text-stone-900 dark:text-white shrink-0" />
              <span>{step.analogyTitle}</span>
            </div>
            <p className="text-base sm:text-lg text-stone-900 dark:text-stone-100 font-medium leading-relaxed">
              "{step.analogyText}"
            </p>
          </div>

          {/* 2. Plain English Explanation */}
          <div className="p-4 rounded-sm bg-stone-50 dark:bg-[#151518] border border-stone-200 dark:border-stone-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-stone-500 dark:text-stone-400 uppercase">
              <Info className="w-4 h-4 text-stone-500 dark:text-stone-400 shrink-0" />
              <span>Overview</span>
            </div>
            <p className="text-base sm:text-lg text-stone-800 dark:text-stone-200 font-normal leading-relaxed">
              {step.simpleExplanation}
            </p>
          </div>

          {/* 3. Why It Matters */}
          <div className="p-3.5 rounded-sm bg-stone-100/70 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-1 text-xs sm:text-sm font-medium">
            <span className="font-bold text-stone-900 dark:text-white uppercase tracking-wider block text-xs font-mono">
              Why This Matters:
            </span>
            <p className="text-stone-700 dark:text-stone-300">
              {step.whyItMatters}
            </p>
          </div>

          {/* 4. Interactive Live Action Hint & Button */}
          <div className="p-4 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950 space-y-3 shadow-md">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-5 h-5 shrink-0 mt-0.5" />
              <span className="text-xs sm:text-sm font-mono font-bold leading-relaxed">
                {step.actionHint}
              </span>
            </div>

            {step.quickAction && (
              <button
                onClick={step.quickAction}
                className="w-full py-2 px-3 rounded-sm bg-stone-800 text-white dark:bg-stone-100 dark:text-stone-950 font-bold text-xs sm:text-sm hover:scale-[1.01] transition-transform cursor-pointer border border-stone-700 dark:border-stone-300"
              >
                Action: {step.quickActionLabel}
              </button>
            )}
          </div>

          {/* 5. Direct Arrow Direction Indicator */}
          <div className="flex justify-center pt-2">
            {renderArrowIndicator()}
          </div>
        </div>

        {/* Step Progress Bar, Numbers & Navigation Buttons */}
        <div className="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
          
          {/* Progress Bar */}
          <div className="w-full bg-stone-200 dark:bg-stone-800 h-2 rounded-none overflow-hidden">
            <div 
              className="bg-stone-900 dark:bg-white h-full transition-all duration-300"
              style={{ width: `${((currentStepIndex + 1) / tutorialSteps.length) * 100}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Step Number Buttons */}
            <div className="flex items-center gap-1.5">
              {tutorialSteps.map((s, idx) => (
                <button
                  key={s.stepNumber}
                  onClick={() => handleJumpToStep(idx)}
                  className={`w-8 h-8 rounded-sm text-xs font-mono font-black transition-all cursor-pointer ${
                    currentStepIndex === idx
                      ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-xs scale-105'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
                  }`}
                  title={`Go to Chapter ${s.stepNumber}`}
                >
                  {s.stepNumber}
                </button>
              ))}
            </div>

            {/* Previous & Next Buttons */}
            <div className="flex items-center gap-3">
              {!isFirst && (
                <TactileButton
                  onClick={handlePrev}
                  variant="secondary"
                  size="md"
                  className="text-xs sm:text-sm font-bold rounded-sm px-4 py-2.5"
                  icon={<ArrowLeft className="w-4 h-4" />}
                >
                  Previous
                </TactileButton>
              )}

              <TactileButton
                onClick={handleNext}
                variant="primary"
                size="md"
                className="text-xs sm:text-sm font-bold rounded-sm px-6 py-2.5"
                icon={isLast ? <CheckCircle2 className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              >
                {isLast ? 'Complete Tutorial' : 'Next Chapter'}
              </TactileButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
