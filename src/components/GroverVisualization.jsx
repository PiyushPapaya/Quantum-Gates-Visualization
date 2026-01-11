import React, { useState, useEffect, useMemo } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, ChevronLeft, Search } from 'lucide-react';
import { BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

import BlochSphereMini from './BlochSphereMini';
import QuantumCircuit from './QuantumCircuit';
import ProbabilityChart from './ProbabilityChart';
import LOQCPanel from './LOQCPanel';
import { translations } from '../translations';

// Flag components for language toggle
const FlagDE = () => (
  <svg className="w-6 h-4 rounded-sm overflow-hidden" viewBox="0 0 24 16">
    <rect width="24" height="5.33" fill="#000" />
    <rect y="5.33" width="24" height="5.33" fill="#DD0000" />
    <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
  </svg>
);

const FlagEN = () => (
  <svg className="w-6 h-4 rounded-sm overflow-hidden" viewBox="0 0 24 16">
    <rect width="24" height="16" fill="#012169" />
    <path d="M0,0 L24,16 M24,0 L0,16" stroke="#fff" strokeWidth="2" />
    <path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" strokeWidth="1" />
    <path d="M12,0 V16 M0,8 H24" stroke="#fff" strokeWidth="4" />
    <path d="M12,0 V16 M0,8 H24" stroke="#C8102E" strokeWidth="2" />
  </svg>
);

const GroverVisualization = () => {
  // Language state
  const [language, setLanguage] = useState('de');
  const t = translations[language];

  // Simulation state
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchTarget, setSearchTarget] = useState('11');
  const [numQubits, setNumQubits] = useState(2);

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
        // |0⟩ state - North pole
        states.push({ theta: 0, phi: 0, isEntangled: false });
      } else if (stepInfo.phase === 'superposition') {
        // |+⟩ state - Equator
        states.push({ theta: Math.PI / 2, phi: 0, isEntangled: false });
      } else if (stepInfo.phase === 'marking' || stepInfo.phase === 'amplification') {
        // Entangled - cannot represent on single Bloch sphere
        states.push({ theta: 0, phi: 0, isEntangled: true });
      } else if (stepInfo.phase === 'measurement') {
        // Collapsed to |0⟩ or |1⟩ based on target bit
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

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="max-w-[1800px] mx-auto space-y-4">
        
        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{t.title}</h1>
                <p className="text-sm text-gray-500">{t.subtitle}</p>
              </div>
            </div>
            
            {/* Language Toggle */}
            <button
              onClick={() => setLanguage(language === 'de' ? 'en' : 'de')}
              className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              title={language === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln'}
            >
              {language === 'de' ? <FlagEN /> : <FlagDE />}
              <span className="text-sm font-medium text-gray-700">
                {language === 'de' ? 'EN' : 'DE'}
              </span>
            </button>
          </div>
        </div>

        {/* Configuration */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">{t.configuration}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Qubit Count */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">{t.numQubits}</label>
              <div className="flex gap-2">
                {[2, 3, 4].map(n => (
                  <button
                    key={n}
                    onClick={() => setNumQubits(n)}
                    className={`flex-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
                      numQubits === n
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {n} Qubits
                    <span className="block text-xs opacity-75">{Math.pow(2, n)} {t.states}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Target State */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">{t.searchTarget}</label>
              <div className={`grid gap-1.5 ${numQubits === 4 ? 'grid-cols-8' : numQubits === 3 ? 'grid-cols-8' : 'grid-cols-4'}`}>
                {targets.map(target => (
                  <button
                    key={target}
                    onClick={() => handleTargetChange(target)}
                    className={`px-2 py-1.5 rounded-lg font-mono text-xs transition-all ${
                      searchTarget === target
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    |{target}⟩
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Step Progress */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900">{t.steps}</h2>
            <div className="text-sm text-gray-600">
              {t.currentStep}: <span className="font-semibold text-blue-600">{stepInfo.title}</span>
            </div>
          </div>
          
          <div className="flex gap-1">
            {Array.from({ length: totalSteps }, (_, i) => {
              let label = '';
              if (i === 0) label = 'Init';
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
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                    i === step
                      ? 'bg-blue-600 text-white shadow-md'
                      : i < step
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Left: Bloch Sphere Grid */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-900">{t.qubitStates || 'Qubit-Zustände'}</h3>
                <span className="text-xs text-gray-500">{t.blochGridDescription || 'Bloch-Kugeln pro Qubit'}</span>
              </div>
              <div className={`grid gap-2 ${numQubits <= 2 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {qubitStates.map((state, idx) => (
                  <BlochSphereMini
                    key={idx}
                    qubitIndex={idx}
                    theta={state.theta}
                    phi={state.phi}
                    isEntangled={state.isEntangled}
                    stepPhase={stepInfo.phase}
                    translations={t}
                  />
                ))}
              </div>
              {(stepInfo.phase === 'marking' || stepInfo.phase === 'amplification') && (
                <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-xs text-amber-700 text-center">
                    ⚡ {t.entangledHint || 'Qubits sind verschränkt – Einzelzustände nicht definiert'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Middle: Circuit + Explanation + LOQC */}
          <div className="lg:col-span-5 space-y-4">
            {/* Quantum Circuit */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">{t.circuit}</h3>
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                <QuantumCircuit
                  numQubits={numQubits}
                  step={step}
                  totalSteps={totalSteps}
                  searchTarget={searchTarget}
                  optimalIterations={optimalIterations}
                />
              </div>
            </div>

            {/* Explanation */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">{stepInfo.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{explanation.description}</p>
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <BlockMath math={explanation.formula} />
              </div>
            </div>

            {/* Gate Legend */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">{t.gateLegend}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center text-white font-bold text-sm">H</div>
                  <span className="text-xs text-gray-600">{t.hadamardGate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center text-white font-bold text-sm">X</div>
                  <span className="text-xs text-gray-600">{t.pauliXGate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xs">CZ</div>
                  <span className="text-xs text-gray-600">{t.controlledZ}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-pink-500 rounded flex items-center justify-center text-white font-bold text-sm">M</div>
                  <span className="text-xs text-gray-600">{t.measurementGate}</span>
                </div>
              </div>
            </div>

            {/* LOQC Panel */}
            <LOQCPanel
              stepPhase={stepInfo.phase}
              currentGates={[]}
              translations={t}
              language={language}
            />
          </div>

          {/* Right: Probabilities */}
          <div className="lg:col-span-4">
            <ProbabilityChart
              probabilities={probabilities}
              amplitudes={amplitudes}
              searchTarget={searchTarget}
              numQubits={numQubits}
              translations={t}
            />

            {/* Comparison */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 mt-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">{t.comparison}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-red-50 rounded-xl border border-red-100">
                  <div className="text-xs text-red-600 mb-1">{t.classicalSearch}</div>
                  <div className="text-2xl font-bold text-red-700">~{Math.floor(numStates / 2)}</div>
                  <div className="text-xs text-red-500">{t.attempts}</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-xl border border-green-100">
                  <div className="text-xs text-green-600 mb-1">{t.quantumSearch}</div>
                  <div className="text-2xl font-bold text-green-700">{optimalIterations}</div>
                  <div className="text-xs text-green-500">{t.rounds}</div>
                </div>
              </div>
              <div className="text-center mt-3 pt-3 border-t border-gray-100">
                <span className="text-lg font-bold text-blue-600">
                  {(numStates / (2 * optimalIterations)).toFixed(1)}× {t.fasterBy}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
          <div className="flex justify-center items-center gap-3">
            <button
              onClick={() => { setStep(Math.max(0, step - 1)); setIsPlaying(false); }}
              disabled={step === 0}
              className={`flex items-center gap-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
                step === 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              <ChevronLeft className="w-4 h-4" /> {t.back}
            </button>
            
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium text-sm transition-all ${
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
              className={`flex items-center gap-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
                step >= totalSteps - 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {t.forward} <ChevronRight className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => { setStep(0); setIsPlaying(false); }}
              className="flex items-center gap-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium text-sm transition-all"
            >
              <RotateCcw className="w-4 h-4" /> {t.reset}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroverVisualization;
