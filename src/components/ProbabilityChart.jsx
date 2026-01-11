import React, { useState } from 'react';

const ProbabilityChart = ({ probabilities, amplitudes, searchTarget, numQubits, translations }) => {
  const [hoveredState, setHoveredState] = useState(null);
  
  const t = translations;
  const numStates = Math.pow(2, numQubits);
  
  // Generate states
  const states = [];
  for (let i = 0; i < numStates; i++) {
    states.push(i.toString(2).padStart(numQubits, '0'));
  }

  // Layout based on qubit count
  const gridCols = numQubits === 2 ? 4 : numQubits === 3 ? 4 : 4;
  const barHeight = numQubits === 4 ? 24 : 32;

  return (
    <div className="space-y-4">
      {/* Probability Bars */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">{t.probabilities}</h3>
        
        <div className={`grid gap-2 ${numQubits === 4 ? 'grid-cols-4' : numQubits === 3 ? 'grid-cols-4' : 'grid-cols-2'}`}>
          {states.map((state, idx) => {
            const prob = probabilities[idx];
            const amp = amplitudes[idx];
            const isTarget = state === searchTarget;
            const isHovered = hoveredState === idx;
            
            return (
              <div
                key={state}
                className={`relative group cursor-pointer transition-all duration-200 ${
                  isHovered ? 'scale-105 z-10' : ''
                }`}
                onMouseEnter={() => setHoveredState(idx)}
                onMouseLeave={() => setHoveredState(null)}
              >
                {/* Bar Container */}
                <div className={`rounded-lg p-2 ${
                  isTarget 
                    ? 'bg-blue-50 border-2 border-blue-400' 
                    : 'bg-gray-50 border border-gray-200'
                }`}>
                  {/* State Label */}
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-mono text-xs ${isTarget ? 'text-blue-700 font-bold' : 'text-gray-600'}`}>
                      |{state}⟩
                    </span>
                    <span className={`text-xs font-medium ${
                      prob > 50 ? 'text-blue-600' : prob > 10 ? 'text-gray-700' : 'text-gray-400'
                    }`}>
                      {prob.toFixed(1)}%
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${
                        isTarget 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600' 
                          : 'bg-gray-400'
                      }`}
                      style={{ width: `${Math.max(prob, 0.5)}%` }}
                    />
                  </div>
                </div>

                {/* Tooltip */}
                {isHovered && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg whitespace-nowrap z-20">
                    <div className="font-mono font-bold">|{state}⟩</div>
                    <div>{t.probability}: {prob.toFixed(2)}%</div>
                    <div>{t.amplitude}: {amp.phase}{amp.value.toFixed(3)}</div>
                    {isTarget && <div className="text-blue-300 mt-1">{t.targetState}</div>}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Amplitudes Grid */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">{t.amplitudes}</h3>
        
        <div className={`grid gap-2 ${numQubits === 4 ? 'grid-cols-8' : numQubits === 3 ? 'grid-cols-4' : 'grid-cols-4'}`}>
          {states.map((state, idx) => {
            const amp = amplitudes[idx];
            const isTarget = state === searchTarget;
            const isNegative = amp.phase === '−';
            
            return (
              <div
                key={state}
                className={`text-center p-2 rounded-lg transition-all ${
                  isTarget
                    ? 'bg-blue-100 border border-blue-300'
                    : isNegative
                    ? 'bg-red-50 border border-red-200'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className={`font-mono text-xs ${isTarget ? 'text-blue-600' : 'text-gray-500'}`}>
                  |{state}⟩
                </div>
                <div className={`text-sm font-bold font-mono ${
                  isNegative ? 'text-red-600' : isTarget ? 'text-blue-700' : 'text-gray-700'
                }`}>
                  {amp.phase}{amp.value.toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Legend */}
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-blue-100 border border-blue-300" />
            <span className="text-xs text-gray-600">{t.targetState}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-red-50 border border-red-200" />
            <span className="text-xs text-gray-600">{t.negativePhase}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProbabilityChart;
