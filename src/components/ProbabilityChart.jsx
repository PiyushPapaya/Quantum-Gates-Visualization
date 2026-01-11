import React, { useState } from 'react';

const ProbabilityChart = ({ probabilities, amplitudes, searchTarget, numQubits, translations, isDark = false }) => {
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

  // Theme classes
  const theme = {
    card: isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200',
    text: isDark ? 'text-gray-100' : 'text-gray-900',
    textMuted: isDark ? 'text-gray-400' : 'text-gray-500',
    textSubtle: isDark ? 'text-gray-500' : 'text-gray-600',
    border: isDark ? 'border-gray-700' : 'border-gray-100',
    barBg: isDark ? 'bg-gray-700' : 'bg-gray-200',
    stateBg: isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200',
    targetBg: isDark ? 'bg-blue-900/50 border-blue-500' : 'bg-blue-50 border-blue-400',
    negativeBg: isDark ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200',
    targetLegend: isDark ? 'bg-blue-900/50 border-blue-500' : 'bg-blue-100 border-blue-300',
    negativeLegend: isDark ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200',
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Probability Bars */}
      <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4`}>
        <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3`}>{t.probabilities}</h3>
        
        <div className={`grid gap-1.5 sm:gap-2 ${numQubits === 4 ? 'grid-cols-4' : numQubits === 3 ? 'grid-cols-4' : 'grid-cols-2'}`}>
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
                <div className={`rounded-lg p-1.5 sm:p-2 ${
                  isTarget 
                    ? theme.targetBg + ' border-2' 
                    : theme.stateBg + ' border'
                }`}>
                  {/* State Label */}
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-mono text-xs ${isTarget ? (isDark ? 'text-blue-300' : 'text-blue-700') + ' font-bold' : theme.textSubtle}`}>
                      |{state}⟩
                    </span>
                    <span className={`text-xs font-medium ${
                      prob > 50 ? (isDark ? 'text-blue-400' : 'text-blue-600') : prob > 10 ? theme.text : theme.textMuted
                    }`}>
                      {prob.toFixed(1)}%
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className={`h-1.5 sm:h-2 ${theme.barBg} rounded-full overflow-hidden`}>
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${
                        isTarget 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600' 
                          : isDark ? 'bg-gray-500' : 'bg-gray-400'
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
      <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm p-3 sm:p-4`}>
        <h3 className={`text-xs sm:text-sm font-semibold ${theme.text} mb-2 sm:mb-3`}>{t.amplitudes}</h3>
        
        <div className={`grid gap-1.5 sm:gap-2 ${numQubits === 4 ? 'grid-cols-8' : numQubits === 3 ? 'grid-cols-4' : 'grid-cols-4'}`}>
          {states.map((state, idx) => {
            const amp = amplitudes[idx];
            const isTarget = state === searchTarget;
            const isNegative = amp.phase === '−';
            
            return (
              <div
                key={state}
                className={`text-center p-1.5 sm:p-2 rounded-lg transition-all ${
                  isTarget
                    ? theme.targetLegend + ' border'
                    : isNegative
                    ? theme.negativeBg + ' border'
                    : theme.stateBg + ' border'
                }`}
              >
                <div className={`font-mono text-xs ${isTarget ? (isDark ? 'text-blue-400' : 'text-blue-600') : theme.textMuted}`}>
                  |{state}⟩
                </div>
                <div className={`text-xs sm:text-sm font-bold font-mono ${
                  isNegative ? (isDark ? 'text-red-400' : 'text-red-600') : isTarget ? (isDark ? 'text-blue-300' : 'text-blue-700') : theme.text
                }`}>
                  {amp.phase}{amp.value.toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Legend */}
        <div className={`flex items-center gap-3 sm:gap-4 mt-2 sm:mt-3 pt-2 sm:pt-3 border-t ${theme.border}`}>
          <div className="flex items-center gap-1.5">
            <div className={`w-3 h-3 rounded ${theme.targetLegend} border`} />
            <span className={`text-xs ${theme.textSubtle}`}>{t.targetState}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className={`w-3 h-3 rounded ${theme.negativeLegend} border`} />
            <span className={`text-xs ${theme.textSubtle}`}>{t.negativePhase}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProbabilityChart;
