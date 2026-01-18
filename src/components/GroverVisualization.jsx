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
  const [isDark, setIsDark] = useState(false);
  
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
    bg: isDark ? 'bg-gray-950' : 'bg-gray-50',
    card: isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200',
    cardHover: isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100',
    text: isDark ? 'text-gray-100' : 'text-gray-900',
    textMuted: isDark ? 'text-gray-400' : 'text-gray-500',
    textSubtle: isDark ? 'text-gray-500' : 'text-gray-600',
    border: isDark ? 'border-gray-800' : 'border-gray-200',
    borderLight: isDark ? 'border-gray-700' : 'border-gray-100',
    btnSecondary: isDark ? 'bg-gray-800 hover:bg-gray-700 text-gray-200' : 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    btnDisabled: isDark ? 'bg-gray-800 text-gray-600' : 'bg-gray-100 text-gray-400',
    input: isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100',
    stepActive: 'bg-blue-600 text-white shadow-md',
    stepDone: isDark ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700',
    stepPending: isDark ? 'bg-gray-800 text-gray-500 hover:bg-gray-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
  };

  return (
    <div className={`min-h-screen ${theme.bg} p-2 sm:p-4 lg:p-6 transition-colors duration-300`}>
      <div className="max-w-[1800px] mx-auto space-y-3 sm:space-y-4">
        
        {/* Header */}
        <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                <Search className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className={`text-lg sm:text-2xl font-bold ${theme.text} truncate`}>{t.title}</h1>
                <p className={`text-xs sm:text-sm ${theme.textMuted} hidden sm:block`}>{t.subtitle}</p>
              </div>
            </div>
            
            {/* Controls */}
            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              {/* Dark Mode Toggle */}
              <button
                onClick={() => setIsDark(!isDark)}
                className={`p-2 sm:p-2.5 ${theme.btnSecondary} rounded-lg transition-colors`}
                title={isDark ? 'Light Mode' : 'Dark Mode'}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              
              {/* Language Toggle */}
              <button
                onClick={() => setLanguage(language === 'de' ? 'en' : 'de')}
                className={`flex items-center gap-1.5 px-2 sm:px-3 py-2 ${theme.btnSecondary} rounded-lg transition-colors`}
                title={language === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln'}
              >
                {language === 'de' ? <FlagEN /> : <FlagDE />}
                <span className={`text-xs sm:text-sm font-medium hidden sm:inline`}>
                  {language === 'de' ? 'EN' : 'DE'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Configuration - Responsive */}
        <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4`}>
          <h2 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3`}>{t.configuration}</h2>
          
          <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-4">
            {/* Qubit Count */}
            <div>
              <label className={`block text-xs font-medium ${theme.textMuted} mb-1.5 sm:mb-2`}>{t.numQubits}</label>
              <div className="flex gap-1.5 sm:gap-2">
                {[2, 3, 4].map(n => (
                  <button
                    key={n}
                    onClick={() => setNumQubits(n)}
                    className={`flex-1 px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                      numQubits === n
                        ? 'bg-blue-600 text-white shadow-md'
                        : theme.btnSecondary
                    }`}
                  >
                    {n}
                    <span className="block text-xs opacity-75">{Math.pow(2, n)} {t.states}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Target State */}
            <div>
              <label className={`block text-xs font-medium ${theme.textMuted} mb-1.5 sm:mb-2`}>{t.searchTarget}</label>
              <div className={`grid gap-1 ${numQubits === 4 ? 'grid-cols-8' : numQubits === 3 ? 'grid-cols-8' : 'grid-cols-4'}`}>
                {targets.map(target => (
                  <button
                    key={target}
                    onClick={() => handleTargetChange(target)}
                    className={`px-1 sm:px-2 py-1 sm:py-1.5 rounded font-mono text-xs transition-all ${
                      searchTarget === target
                        ? 'bg-blue-600 text-white shadow-md'
                        : theme.btnSecondary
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
        <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4`}>
          <div className="flex items-center justify-between mb-2 sm:mb-3 gap-2">
            <h2 className={`text-xs sm:text-sm font-semibold ${theme.text}`}>{t.steps}</h2>
            <div className={`text-xs sm:text-sm ${theme.textSubtle} truncate`}>
              <span className="font-semibold text-blue-500">{stepInfo.title}</span>
            </div>
          </div>
          
          <div className="flex gap-0.5 sm:gap-1 overflow-x-auto pb-1">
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
                  className={`flex-1 min-w-[32px] py-1.5 sm:py-2 rounded-lg text-xs font-medium transition-all ${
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
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              showBloch ? 'bg-blue-600 text-white' : theme.btnSecondary
            }`}
          >
            {t.qubitStates || 'Bloch'}
          </button>
          <button
            onClick={() => setShowBloch(false)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              !showBloch ? 'bg-blue-600 text-white' : theme.btnSecondary
            }`}
          >
            {t.probabilities}
          </button>
        </div>

        {/* Main Content Grid - Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
          
          {/* Left: Bloch Sphere Grid */}
          <div className={`lg:col-span-3 ${!showBloch ? 'hidden lg:block' : ''}`}>
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4`}>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <h3 className={`text-xs sm:text-sm font-semibold ${theme.text}`}>{t.qubitStates || 'Qubit-Zustände'}</h3>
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
                <div className={`mt-2 sm:mt-3 p-2 ${isDark ? 'bg-amber-900/30 border-amber-700' : 'bg-amber-50 border-amber-200'} border rounded-lg`}>
                  <p className={`text-xs ${isDark ? 'text-amber-300' : 'text-amber-700'} text-center`}>
                    ⚡ {t.entangledHint || 'Verschränkt'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Middle: Circuit + Explanation + LOQC */}
          <div className="lg:col-span-5 space-y-3 sm:space-y-4">
            {/* Quantum Circuit */}
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4`}>
              <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3`}>{t.circuit}</h3>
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
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4`}>
              <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-1.5 sm:mb-2`}>{stepInfo.title}</h3>
              <p className={`text-xs sm:text-sm ${theme.textSubtle} mb-3 sm:mb-4`}>{explanation.description}</p>
              <div className={`${theme.input} rounded-lg sm:rounded-xl p-3 sm:p-4 border overflow-x-auto`}>
                <div className={isDark ? 'dark-katex' : ''}>
                  <BlockMath math={explanation.formula} />
                </div>
              </div>
            </div>

            {/* Gate Legend - Compact on mobile */}
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4`}>
              <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3`}>{t.gateLegend}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-indigo-500 rounded flex items-center justify-center text-white font-bold text-xs sm:text-sm">H</div>
                  <span className={`text-xs ${theme.textSubtle} hidden sm:inline`}>{t.hadamardGate}</span>
                  <span className={`text-xs ${theme.textSubtle} sm:hidden`}>H</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-amber-500 rounded flex items-center justify-center text-white font-bold text-xs sm:text-sm">X</div>
                  <span className={`text-xs ${theme.textSubtle} hidden sm:inline`}>{t.pauliXGate}</span>
                  <span className={`text-xs ${theme.textSubtle} sm:hidden`}>X</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xs">CZ</div>
                  <span className={`text-xs ${theme.textSubtle} hidden sm:inline`}>{t.controlledZ}</span>
                  <span className={`text-xs ${theme.textSubtle} sm:hidden`}>CZ</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-pink-500 rounded flex items-center justify-center text-white font-bold text-xs sm:text-sm">M</div>
                  <span className={`text-xs ${theme.textSubtle} hidden sm:inline`}>{t.measurementGate}</span>
                  <span className={`text-xs ${theme.textSubtle} sm:hidden`}>M</span>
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

            {/* Comparison */}
            <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4 mt-3 sm:mt-4`}>
              <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3`}>{t.comparison}</h3>
              <div className="grid grid-cols-2 gap-2 sm:gap-4">
                <div className={`text-center p-2 sm:p-3 ${isDark ? 'bg-red-900/30 border-red-800' : 'bg-red-50 border-red-100'} rounded-lg sm:rounded-xl border`}>
                  <div className={`text-xs ${isDark ? 'text-red-400' : 'text-red-600'} mb-0.5 sm:mb-1`}>{t.classicalSearch}</div>
                  <div className={`text-xl sm:text-2xl font-bold ${isDark ? 'text-red-300' : 'text-red-700'}`}>~{Math.floor(numStates / 2)}</div>
                  <div className={`text-xs ${isDark ? 'text-red-400' : 'text-red-500'}`}>{t.attempts}</div>
                </div>
                <div className={`text-center p-2 sm:p-3 ${isDark ? 'bg-green-900/30 border-green-800' : 'bg-green-50 border-green-100'} rounded-lg sm:rounded-xl border`}>
                  <div className={`text-xs ${isDark ? 'text-green-400' : 'text-green-600'} mb-0.5 sm:mb-1`}>{t.quantumSearch}</div>
                  <div className={`text-xl sm:text-2xl font-bold ${isDark ? 'text-green-300' : 'text-green-700'}`}>{optimalIterations}</div>
                  <div className={`text-xs ${isDark ? 'text-green-400' : 'text-green-500'}`}>{t.rounds}</div>
                </div>
              </div>
              <div className={`text-center mt-2 sm:mt-3 pt-2 sm:pt-3 border-t ${theme.borderLight}`}>
                <span className="text-base sm:text-lg font-bold text-blue-500">
                  {(numStates / (2 * optimalIterations)).toFixed(1)}× {t.fasterBy}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Controls - Fixed on mobile */}
        <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4 sticky bottom-2 sm:static`}>
          <div className="flex justify-center items-center gap-1.5 sm:gap-3">
            <button
              onClick={() => { setStep(Math.max(0, step - 1)); setIsPlaying(false); }}
              disabled={step === 0}
              className={`flex items-center gap-0.5 sm:gap-1 px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                step === 0 ? theme.btnDisabled + ' cursor-not-allowed' : theme.btnSecondary
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{t.back}</span>
            </button>
            
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                isPlaying
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? t.pause : t.play}
            </button>
            
            <button
              onClick={() => { setStep(Math.min(totalSteps - 1, step + 1)); setIsPlaying(false); }}
              disabled={step >= totalSteps - 1}
              className={`flex items-center gap-0.5 sm:gap-1 px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-all ${
                step >= totalSteps - 1 ? theme.btnDisabled + ' cursor-not-allowed' : theme.btnSecondary
              }`}
            >
              <span className="hidden sm:inline">{t.forward}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => { setStep(0); setIsPlaying(false); }}
              className={`flex items-center gap-0.5 sm:gap-1 px-2 sm:px-4 py-2 sm:py-2.5 ${theme.btnSecondary} rounded-lg font-medium text-xs sm:text-sm transition-all`}
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">{t.reset}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroverVisualization;
