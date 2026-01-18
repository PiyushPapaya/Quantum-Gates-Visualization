import React, { useState, useEffect, useMemo } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, ChevronLeft, Search, Moon, Sun } from 'lucide-react';
import { BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

import BlochSphereMini from './BlochSphereMini';
import QuantumCircuit from './QuantumCircuit';
import ProbabilityChart from './ProbabilityChart';
import LOQCPanel from './LOQCPanel';
import TheoryPanel from './TheoryPanel';
import { translations } from '../translations';

// Flag components for language toggle
const FlagDE = () => (
  <svg className="w-5 h-3.5 rounded-sm overflow-hidden" viewBox="0 0 24 16">
    <rect width="24" height="5.33" fill="#000" />
    <rect y="5.33" width="24" height="5.33" fill="#DD0000" />
    <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
  </svg>
);

const FlagEN = () => (
  <svg className="w-5 h-3.5 rounded-sm overflow-hidden" viewBox="0 0 24 16">
    <rect width="24" height="16" fill="#012169" />
    <path d="M0,0 L24,16 M24,0 L0,16" stroke="#fff" strokeWidth="2" />
    <path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" strokeWidth="1" />
    <path d="M12,0 V16 M0,8 H24" stroke="#fff" strokeWidth="4" />
    <path d="M12,0 V16 M0,8 H24" stroke="#C8102E" strokeWidth="2" />
  </svg>
);

const GroverVisualization = () => {
  // Theme state
  const [isDark, setIsDark] = useState(true);
  
  // Language state
  const [language, setLanguage] = useState('de');
  const t = translations[language];

  // Simulation state
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchTarget, setSearchTarget] = useState('11');
  const [numQubits, setNumQubits] = useState(2);

  // Mobile menu state
  const [showBloch, setShowBloch] = useState(true);

  // Generate states
  const generateStates = (n) => {
    const states = [];
    for (let i = 0; i < Math.pow(2, n); i++) {
      states.push(i.toString(2).padStart(n, '0'));
    }
    return states;
  };

  const targets = generateStates(numQubits);
  const numStates = Math.pow(2, numQubits);
  
  // Optimal iterations per Grover's algorithm
  const optimalIterations = Math.max(1, Math.floor((Math.PI / 4) * Math.sqrt(numStates)));
  
  // Steps: Init + Superposition + (Marking + Amplification) * Iterations + Measurement
  const totalSteps = 2 + (optimalIterations * 2) + 1;

  // Auto-play
  useEffect(() => {
    let interval;
    if (isPlaying && step < totalSteps - 1) {
      interval = setInterval(() => {
        setStep(prev => {
          if (prev >= totalSteps - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2000);
    } else if (step >= totalSteps - 1) {
      setIsPlaying(false);
    }
    return () => clearInterval(interval);
  }, [isPlaying, step, totalSteps]);

  // Reset on qubit change
  useEffect(() => {
    setStep(0);
    setIsPlaying(false);
    const defaultTargets = { 2: '11', 3: '101', 4: '1010' };
    setSearchTarget(defaultTargets[numQubits] || targets[Math.floor(targets.length / 2)]);
  }, [numQubits]);

  const handleTargetChange = (newTarget) => {
    setSearchTarget(newTarget);
    setStep(0);
    setIsPlaying(false);
  };

  // Get step info
  const getStepInfo = () => {
    if (step === 0) {
      return { title: t.initialization, phase: 'init' };
    } else if (step === 1) {
      return { title: t.superposition, phase: 'superposition' };
    } else if (step === totalSteps - 1) {
      return { title: t.measurement, phase: 'measurement' };
    } else {
      const iterationStep = (step - 2) % 2;
      const iteration = Math.floor((step - 2) / 2) + 1;
      
      if (iterationStep === 0) {
        return { title: `${t.marking} #${iteration}`, phase: 'marking' };
      } else {
        return { title: `${t.amplification} #${iteration}`, phase: 'amplification' };
      }
    }
  };

  const stepInfo = getStepInfo();

  // Calculate probabilities
  const getProbabilities = () => {
    const probs = new Array(numStates).fill(0);
    const targetIndex = parseInt(searchTarget, 2);
    
    if (step === 0) {
      probs[0] = 100;
    } else if (step === 1) {
      probs.fill(100 / numStates);
    } else if (step === totalSteps - 1) {
      const theta = (2 * optimalIterations + 1) * Math.asin(1 / Math.sqrt(numStates));
      const successProb = Math.min(100, Math.pow(Math.sin(theta), 2) * 100);
      const failProb = Math.max(0, (100 - successProb) / (numStates - 1));
      probs.fill(failProb);
      probs[targetIndex] = successProb;
    } else {
      const iterationStep = (step - 2) % 2;
      const completedIterations = Math.floor((step - 2) / 2);
      
      if (iterationStep === 0) {
        if (completedIterations === 0) {
          probs.fill(100 / numStates);
        } else {
          const theta = (2 * completedIterations + 1) * Math.asin(1 / Math.sqrt(numStates));
          const successProb = Math.pow(Math.sin(theta), 2) * 100;
          const failProb = (100 - successProb) / (numStates - 1);
          probs.fill(failProb);
          probs[targetIndex] = successProb;
        }
      } else {
        const currentIteration = completedIterations + 1;
        const theta = (2 * currentIteration + 1) * Math.asin(1 / Math.sqrt(numStates));
        const successProb = Math.pow(Math.sin(theta), 2) * 100;
        const failProb = (100 - successProb) / (numStates - 1);
        probs.fill(failProb);
        probs[targetIndex] = successProb;
      }
    }
    
    return probs.map(p => Math.max(0, Math.min(100, p)));
  };

  const probabilities = getProbabilities();

  // Calculate amplitudes
  const getAmplitudes = () => {
    const targetIndex = parseInt(searchTarget, 2);
    
    if (step === 0) {
      return targets.map((_, i) => ({ value: i === 0 ? 1 : 0, phase: '+' }));
    } else if (step === 1) {
      const amp = 1 / Math.sqrt(numStates);
      return targets.map(() => ({ value: amp, phase: '+' }));
    } else {
      const iterationStep = (step - 2) % 2;
      
      if (iterationStep === 0 && step < totalSteps - 1) {
        return targets.map((_, i) => ({
          value: Math.sqrt(probabilities[i] / 100),
          phase: i === targetIndex ? '−' : '+'
        }));
      } else {
        return targets.map((_, i) => ({
          value: Math.sqrt(probabilities[i] / 100),
          phase: '+'
        }));
      }
    }
  };

  const amplitudes = getAmplitudes();

  // Compute Bloch sphere states for each qubit
  const qubitStates = useMemo(() => {
    const states = [];
    for (let i = 0; i < numQubits; i++) {
      if (stepInfo.phase === 'init') {
        states.push({ theta: 0, phi: 0, isEntangled: false });
      } else if (stepInfo.phase === 'superposition') {
        states.push({ theta: Math.PI / 2, phi: 0, isEntangled: false });
      } else if (stepInfo.phase === 'marking' || stepInfo.phase === 'amplification') {
        states.push({ theta: 0, phi: 0, isEntangled: true });
      } else if (stepInfo.phase === 'measurement') {
        const bit = searchTarget[i];
        states.push({ 
          theta: bit === '0' ? 0 : Math.PI, 
          phi: 0, 
          isEntangled: false 
        });
      } else {
        states.push({ theta: 0, phi: 0, isEntangled: false });
      }
    }
    return states;
  }, [numQubits, stepInfo.phase, searchTarget]);

  // Get explanation based on current step
  const getExplanation = () => {
    if (stepInfo.phase === 'init') {
      return {
        description: t.initDescription,
        formula: `\\ket{\\psi_0} = \\ket{${'0'.repeat(numQubits)}}`
      };
    } else if (stepInfo.phase === 'superposition') {
      return {
        description: t.superpositionDescription,
        formula: `\\ket{\\psi} = \\frac{1}{\\sqrt{${numStates}}} \\sum_{x=0}^{${numStates - 1}} \\ket{x}`
      };
    } else if (stepInfo.phase === 'marking') {
      return {
        description: t.markingDescription,
        formula: `\\ket{${searchTarget}} \\rightarrow -\\ket{${searchTarget}}`
      };
    } else if (stepInfo.phase === 'amplification') {
      const prob = probabilities[parseInt(searchTarget, 2)];
      return {
        description: t.amplificationDescription,
        formula: `P(\\ket{${searchTarget}}) = ${prob.toFixed(1)}\\%`
      };
    } else {
      const prob = probabilities[parseInt(searchTarget, 2)];
      return {
        description: t.measurementDescription,
        formula: `\\text{P(${searchTarget})} = ${prob.toFixed(1)}\\%`
      };
    }
  };

  const explanation = getExplanation();

  // Theme classes
  const theme = {
    bg: isDark ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' : 'bg-gradient-to-br from-gray-50 via-white to-gray-100',
    card: isDark ? 'bg-slate-900/90 border-slate-700/60 backdrop-blur-sm' : 'bg-white/95 border-gray-200/90 backdrop-blur-sm',
    cardHover: isDark ? 'hover:bg-slate-800/90' : 'hover:bg-gray-50/90',
    text: isDark ? 'text-white' : 'text-gray-900',
    textMuted: isDark ? 'text-slate-300' : 'text-gray-600',
    textSubtle: isDark ? 'text-slate-400' : 'text-gray-700',
    border: isDark ? 'border-slate-700/60' : 'border-gray-200/90',
    borderLight: isDark ? 'border-slate-800' : 'border-gray-100',
    btnSecondary: isDark ? 'bg-slate-800/90 hover:bg-slate-700 text-white border border-slate-700/60' : 'bg-gray-100/95 hover:bg-gray-200 text-gray-800 border border-gray-200/90',
    btnDisabled: isDark ? 'bg-slate-800/50 text-slate-500 border border-slate-700/30' : 'bg-gray-100/50 text-gray-400 border border-gray-200/50',
    input: isDark ? 'bg-slate-800/70 border-slate-700/60' : 'bg-gray-50/90 border-gray-200/80',
    stepActive: 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/25',
    stepDone: isDark ? 'bg-blue-900/60 text-blue-200 border border-blue-700/60' : 'bg-blue-100 text-blue-800 border border-blue-200/90',
    stepPending: isDark ? 'bg-slate-800/70 text-slate-400 hover:bg-slate-700/80 border border-slate-700/40' : 'bg-gray-100/90 text-gray-600 hover:bg-gray-200/90 border border-gray-200/70',
  };

  return (
    <div className={`min-h-screen ${theme.bg} transition-all duration-500`} style={{ fontSize: '0.85rem' }}>
      {/* Fixierte Steuerungsleiste am unteren Rand */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 ${theme.card} border-t shadow-2xl p-2 sm:p-3`}>
        <div className="max-w-[1600px] mx-auto flex justify-center items-center gap-2 sm:gap-3">
          <button
            onClick={() => { setStep(Math.max(0, step - 1)); setIsPlaying(false); }}
            disabled={step === 0}
            className={`flex items-center gap-1 px-3 py-2 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-300 ${
              step === 0 ? theme.btnDisabled + ' cursor-not-allowed' : theme.btnSecondary + ' hover:scale-[1.02]'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{t.back}</span>
          </button>
          
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-2 px-5 sm:px-6 py-2 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-300 hover:scale-[1.03] ${
              isPlaying
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30'
                : 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? t.pause : t.play}
          </button>
          
          <button
            onClick={() => { setStep(Math.min(totalSteps - 1, step + 1)); setIsPlaying(false); }}
            disabled={step >= totalSteps - 1}
            className={`flex items-center gap-1 px-3 py-2 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-300 ${
              step >= totalSteps - 1 ? theme.btnDisabled + ' cursor-not-allowed' : theme.btnSecondary + ' hover:scale-[1.02]'
            }`}
          >
            <span className="hidden sm:inline">{t.forward}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => { setStep(0); setIsPlaying(false); }}
            className={`flex items-center gap-1 px-3 py-2 ${theme.btnSecondary} rounded-lg font-semibold text-xs sm:text-sm transition-all duration-300 hover:scale-[1.02]`}
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">{t.reset}</span>
          </button>

          {/* Step indicator */}
          <div className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg ${isDark ? 'bg-blue-900/40' : 'bg-blue-50'}`}>
            <span className={`text-xs ${theme.textMuted}`}>{t.step}:</span>
            <span className="font-bold text-blue-500 text-sm">{step + 1}/{totalSteps}</span>
            <span className={`text-xs font-medium ${theme.textSubtle}`}>({stepInfo.title})</span>
          </div>
        </div>
      </div>

      {/* Hauptinhalt mit Padding für fixierte Leiste */}
      <div className="p-2 sm:p-3 lg:p-4 pb-24 sm:pb-28 lg:pb-24">
      <div className="max-w-[1600px] mx-auto space-y-2 sm:space-y-3">
        
        {/* Header */}
        <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-lg p-3 sm:p-4 animate-fade-in`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
              <img src="/quantum-logo.png" alt="Quantum Logo" className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl flex-shrink-0 shadow-lg object-contain" />
              <div className="min-w-0">
                <h1 className={`text-base sm:text-lg lg:text-xl font-bold ${theme.text} tracking-tight truncate`}>{t.title}</h1>
                <p className={`text-xs ${theme.textMuted} hidden sm:block`}>{t.subtitle}</p>
              </div>
            </div>
            
            {/* Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              {/* Dark Mode Toggle */}
              <button
                onClick={() => setIsDark(!isDark)}
                className={`p-2 ${theme.btnSecondary} rounded-lg transition-all duration-300 hover:scale-105`}
                title={isDark ? 'Light Mode' : 'Dark Mode'}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              
              {/* Language Toggle */}
              <button
                onClick={() => setLanguage(language === 'de' ? 'en' : 'de')}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 ${theme.btnSecondary} rounded-lg transition-all duration-300 hover:scale-105`}
                title={language === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln'}
              >
                {language === 'de' ? <FlagEN /> : <FlagDE />}
                <span className={`text-xs font-semibold hidden sm:inline`}>
                  {language === 'de' ? 'EN' : 'DE'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Configuration - Responsive */}
        <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-lg p-3 sm:p-4 animate-fade-in`} style={{ animationDelay: '50ms' }}>
          <h2 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3 tracking-tight`}>{t.configuration}</h2>
          
          <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-4">
            {/* Qubit Count */}
            <div>
              <label className={`block text-xs font-medium ${theme.textMuted} mb-1.5 sm:mb-2 uppercase tracking-wider`}>{t.numQubits}</label>
              <div className="flex gap-1.5 sm:gap-2">
                {[2, 3, 4].map(n => (
                  <button
                    key={n}
                    onClick={() => setNumQubits(n)}
                    className={`flex-1 px-2 sm:px-4 py-2 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-300 ${
                      numQubits === n
                        ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30 scale-[1.02]'
                        : theme.btnSecondary + ' hover:scale-[1.02]'
                    }`}
                  >
                    {n}
                    <span className="block text-xs opacity-80">{Math.pow(2, n)} {t.states}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Target State */}
            <div>
              <label className={`block text-xs font-medium ${theme.textMuted} mb-1.5 sm:mb-2 uppercase tracking-wider`}>{t.searchTarget}</label>
              <div className={`grid gap-1 ${numQubits === 4 ? 'grid-cols-8' : numQubits === 3 ? 'grid-cols-8' : 'grid-cols-4'}`}>
                {targets.map(target => (
                  <button
                    key={target}
                    onClick={() => handleTargetChange(target)}
                    className={`px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-md font-mono text-xs transition-all duration-200 ${
                      searchTarget === target
                        ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/25 scale-105'
                        : theme.btnSecondary + ' hover:scale-105'
                    }`}
                  >
                    |{target}⟩
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Step Progress - Mobile Optimized */}
        <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-lg p-3 sm:p-4 animate-fade-in`} style={{ animationDelay: '100ms' }}>
          <div className="flex items-center justify-between mb-2 sm:mb-3 gap-2">
            <h2 className={`text-xs sm:text-sm font-semibold ${theme.text} tracking-tight`}>{t.steps}</h2>
            <div className={`text-xs sm:text-sm ${theme.textSubtle} truncate px-2 py-1 rounded-md ${isDark ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
              <span className="font-semibold text-blue-500">{stepInfo.title}</span>
            </div>
          </div>
          
          <div className="flex gap-1 overflow-x-auto pb-1">
            {Array.from({ length: totalSteps }, (_, i) => {
              let label = '';
              if (i === 0) label = 'I';
              else if (i === 1) label = 'H';
              else if (i === totalSteps - 1) label = 'M';
              else {
                const iterStep = (i - 2) % 2;
                const iter = Math.floor((i - 2) / 2) + 1;
                label = iterStep === 0 ? `O${iter}` : `D${iter}`;
              }
              
              return (
                <button
                  key={i}
                  onClick={() => { setStep(i); setIsPlaying(false); }}
                  className={`flex-1 min-w-[28px] py-1.5 sm:py-2 rounded-lg text-xs font-semibold transition-all duration-300 ${
                    i === step
                      ? theme.stepActive
                      : i < step
                      ? theme.stepDone
                      : theme.stepPending
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Tab Toggle */}
        <div className="lg:hidden flex gap-2">
          <button
            onClick={() => setShowBloch(true)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              showBloch ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/25' : theme.btnSecondary
            }`}
          >
            {t.qubitStates || 'Bloch'}
          </button>
          <button
            onClick={() => setShowBloch(false)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              !showBloch ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/25' : theme.btnSecondary
            }`}
          >
            {t.probabilities}
          </button>
        </div>

        {/* Main Content Grid - Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 sm:gap-3">
          
          {/* Left: Bloch Sphere Grid */}
          <div className={`lg:col-span-3 ${!showBloch ? 'hidden lg:block' : ''}`}>
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-lg p-3 sm:p-4 animate-fade-in`} style={{ animationDelay: '150ms' }}>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} tracking-tight`}>{t.qubitStates || 'Qubitzustände'}</h3>
              </div>
              <div className={`grid gap-2 ${numQubits <= 2 ? 'grid-cols-2 lg:grid-cols-1' : 'grid-cols-2'}`}>
                {qubitStates.map((state, idx) => (
                  <BlochSphereMini
                    key={idx}
                    qubitIndex={idx}
                    theta={state.theta}
                    phi={state.phi}
                    isEntangled={state.isEntangled}
                    stepPhase={stepInfo.phase}
                    translations={t}
                    isDark={isDark}
                  />
                ))}
              </div>
              {(stepInfo.phase === 'marking' || stepInfo.phase === 'amplification') && (
                <div className={`mt-2 sm:mt-3 p-2 ${isDark ? 'bg-amber-900/30 border-amber-700/50' : 'bg-amber-50 border-amber-200'} border rounded-lg`}>
                  <p className={`text-xs ${isDark ? 'text-amber-300' : 'text-amber-700'} text-center font-medium`}>
                  {t.entangledHint || 'Verschränkt'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Middle: Circuit + Explanation + LOQC */}
          <div className="lg:col-span-5 space-y-2 sm:space-y-3">
            {/* Quantum Circuit */}
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-lg p-3 sm:p-4 animate-fade-in`} style={{ animationDelay: '200ms' }}>
              <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3 tracking-tight`}>{t.circuit}</h3>
              <div className={`${theme.input} rounded-lg sm:rounded-xl p-2 sm:p-3 border overflow-x-auto`}>
                <QuantumCircuit
                  numQubits={numQubits}
                  step={step}
                  totalSteps={totalSteps}
                  searchTarget={searchTarget}
                  optimalIterations={optimalIterations}
                  isDark={isDark}
                />
              </div>
            </div>

            {/* Explanation */}
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-lg p-3 sm:p-4 animate-fade-in`} style={{ animationDelay: '250ms' }}>
              <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-1.5 sm:mb-2 tracking-tight`}>{stepInfo.title}</h3>
              <p className={`text-xs ${theme.textSubtle} mb-3 sm:mb-4 leading-relaxed`}>{explanation.description}</p>
              <div className={`${theme.input} rounded-lg sm:rounded-xl p-3 sm:p-4 border overflow-x-auto`}>
                <div className={isDark ? 'dark-katex' : ''} style={{ fontSize: '0.85em' }}>
                  <BlockMath math={explanation.formula} />
                </div>
              </div>
            </div>

            {/* Gate Legend - Compact */}
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-lg p-3 sm:p-4 animate-fade-in`} style={{ animationDelay: '300ms' }}>
              <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3 tracking-tight`}>{t.gateLegend}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-md flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/30">H</div>
                  <span className={`text-xs ${theme.textSubtle} hidden sm:inline font-medium`}>{t.hadamardGate}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-amber-500 to-amber-600 rounded-md flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-md shadow-amber-500/30">X</div>
                  <span className={`text-xs ${theme.textSubtle} hidden sm:inline font-medium`}>{t.pauliXGate}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-md shadow-blue-500/30">CZ</div>
                  <span className={`text-xs ${theme.textSubtle} hidden sm:inline font-medium`}>{t.controlledZ}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-pink-500 to-pink-600 rounded-md flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-md shadow-pink-500/30">M</div>
                  <span className={`text-xs ${theme.textSubtle} hidden sm:inline font-medium`}>{t.measurementGate}</span>
                </div>
              </div>
            </div>

            {/* LOQC Panel */}
            <LOQCPanel
              stepPhase={stepInfo.phase}
              currentGates={[]}
              translations={t}
              language={language}
              isDark={isDark}
            />

            {/* Theory Panel - Erweiterte theoretische Grundlagen */}
            <TheoryPanel
              translations={t}
              language={language}
              isDark={isDark}
              currentPhase={stepInfo.phase}
            />
          </div>

          {/* Right: Probabilities */}
          <div className={`lg:col-span-4 ${showBloch ? 'hidden lg:block' : ''}`}>
            <ProbabilityChart
              probabilities={probabilities}
              amplitudes={amplitudes}
              searchTarget={searchTarget}
              numQubits={numQubits}
              translations={t}
              isDark={isDark}
            />

            {/* Comparison - Kompakter */}
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-lg p-3 sm:p-4 mt-2 sm:mt-3 animate-fade-in`} style={{ animationDelay: '400ms' }}>
              <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3 tracking-tight`}>{t.comparison}</h3>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div className={`text-center p-2 sm:p-3 ${isDark ? 'bg-red-900/30 border-red-800/50' : 'bg-red-50 border-red-100'} rounded-lg border transition-all duration-300`}>
                  <div className={`text-xs ${isDark ? 'text-red-400' : 'text-red-600'} font-medium`}>{t.classicalSearch}</div>
                  <div className={`text-xl sm:text-2xl font-bold ${isDark ? 'text-red-300' : 'text-red-700'} tabular-nums`}>~{Math.floor(numStates / 2)}</div>
                  <div className={`text-xs ${isDark ? 'text-red-400' : 'text-red-500'}`}>{t.attempts}</div>
                </div>
                <div className={`text-center p-2 sm:p-3 ${isDark ? 'bg-green-900/30 border-green-800/50' : 'bg-green-50 border-green-100'} rounded-lg border transition-all duration-300`}>
                  <div className={`text-xs ${isDark ? 'text-green-400' : 'text-green-600'} font-medium`}>{t.quantumSearch}</div>
                  <div className={`text-xl sm:text-2xl font-bold ${isDark ? 'text-green-300' : 'text-green-700'} tabular-nums`}>{optimalIterations}</div>
                  <div className={`text-xs ${isDark ? 'text-green-400' : 'text-green-500'}`}>{t.rounds}</div>
                </div>
              </div>
              <div className={`text-center mt-2 sm:mt-3 pt-2 sm:pt-3 border-t ${theme.borderLight}`}>
                <span className="text-base sm:text-lg font-bold bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">
                  {(numStates / (2 * optimalIterations)).toFixed(1)}× {t.fasterBy}
                </span>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default GroverVisualization;
