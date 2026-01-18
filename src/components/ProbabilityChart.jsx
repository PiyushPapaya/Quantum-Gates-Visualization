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
    card: isDark ? 'bg-slate-900/90 border-slate-700/60 backdrop-blur-sm' : 'bg-white/95 border-gray-200/90 backdrop-blur-sm',
    text: isDark ? 'text-white' : 'text-gray-900',
    textMuted: isDark ? 'text-slate-300' : 'text-gray-600',
    textSubtle: isDark ? 'text-slate-400' : 'text-gray-700',
    border: isDark ? 'border-slate-700/60' : 'border-gray-200/80',
    barBg: isDark ? 'bg-slate-700/90' : 'bg-gray-200',
    stateBg: isDark ? 'bg-slate-800/90 border-slate-700/60' : 'bg-gray-50/95 border-gray-200/90',
    targetBg: isDark ? 'bg-blue-900/50 border-blue-500/70' : 'bg-blue-50/95 border-blue-400/90',
    negativeBg: isDark ? 'bg-red-900/40 border-red-700/60' : 'bg-red-50 border-red-200',
    targetLegend: isDark ? 'bg-blue-900/50 border-blue-500/70' : 'bg-blue-100 border-blue-300',
    negativeLegend: isDark ? 'bg-red-900/40 border-red-700/60' : 'bg-red-50 border-red-200',
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Probability Bars */}
      <div className={`${theme.card} rounded-2xl sm:rounded-3xl border shadow-lg p-4 sm:p-5 animate-fade-in`} style={{ animationDelay: '350ms' }}>
        <h3 className={`text-sm sm:text-base font-semibold ${theme.text} mb-3 sm:mb-4 tracking-tight`}>{t.probabilities}</h3>
        
        <div className={`grid gap-2 sm:gap-3 ${numQubits === 4 ? 'grid-cols-4' : numQubits === 3 ? 'grid-cols-4' : 'grid-cols-2'}`}>
          {states.map((state, idx) => {
            const prob = probabilities[idx];
            const amp = amplitudes[idx];
            const isTarget = state === searchTarget;
            const isHovered = hoveredState === idx;
            
            return (
              <div
                key={state}
                className={`relative group cursor-pointer transition-all duration-300 ${
                  isHovered ? 'scale-[1.03] z-10' : 'hover:scale-[1.02]'
                }`}
                onMouseEnter={() => setHoveredState(idx)}
                onMouseLeave={() => setHoveredState(null)}
              >
                {/* Bar Container */}
                <div className={`rounded-xl p-2.5 sm:p-3 transition-all duration-300 ${
                  isTarget 
                    ? theme.targetBg + ' border-2 shadow-md shadow-blue-500/20' 
                    : theme.stateBg + ' border'
                }`}>
                  {/* State Label */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`font-mono text-xs sm:text-sm ${isTarget ? (isDark ? 'text-blue-300' : 'text-blue-700') + ' font-bold' : theme.textSubtle}`}>
                      |{state}⟩
                    </span>
                    <span className={`text-xs sm:text-sm font-semibold tabular-nums ${
                      prob > 50 ? (isDark ? 'text-blue-400' : 'text-blue-600') : prob > 10 ? theme.text : theme.textMuted
                    }`}>
                      {prob.toFixed(1)}%
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className={`h-2 sm:h-2.5 ${theme.barBg} rounded-full overflow-hidden`}>
                    <div
                      className={`h-full transition-all duration-700 ease-out rounded-full ${
                        isTarget 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-400 shadow-inner' 
                          : isDark ? 'bg-slate-500' : 'bg-gray-400'
                      }`}
                      style={{ width: `${Math.max(prob, 1)}%` }}
                    />
                  </div>
                </div>

                {/* Tooltip */}
                {isHovered && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 px-4 py-3 bg-slate-900/95 backdrop-blur-sm text-white text-xs rounded-xl shadow-xl whitespace-nowrap z-20 border border-slate-700/50">
                    <div className="font-mono font-bold text-sm">|{state}⟩</div>
                    <div className="mt-1.5 text-slate-300">{t.probability}: <span className="text-white font-semibold">{prob.toFixed(2)}%</span></div>
                    <div className="text-slate-300">{t.amplitude}: <span className="text-white font-semibold font-mono">{amp.phase}{amp.value.toFixed(3)}</span></div>
                    {isTarget && <div className="text-blue-400 mt-2 font-medium">{t.targetState}</div>}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900/95" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Amplitudes Grid */}
      <div className={`${theme.card} rounded-2xl sm:rounded-3xl border shadow-lg p-4 sm:p-5`}>
        <h3 className={`text-sm sm:text-base font-semibold ${theme.text} mb-3 sm:mb-4 tracking-tight`}>{t.amplitudes}</h3>
        
        <div className={`grid gap-2 sm:gap-2.5 ${numQubits === 4 ? 'grid-cols-8' : numQubits === 3 ? 'grid-cols-4' : 'grid-cols-4'}`}>
          {states.map((state, idx) => {
            const amp = amplitudes[idx];
            const isTarget = state === searchTarget;
            const isNegative = amp.phase === '−';
            
            return (
              <div
                key={state}
                className={`text-center p-2 sm:p-2.5 rounded-xl transition-all duration-300 hover:scale-[1.03] ${
                  isTarget
                    ? theme.targetLegend + ' border shadow-md shadow-blue-500/15'
                    : isNegative
                    ? theme.negativeBg + ' border shadow-md shadow-red-500/15'
                    : theme.stateBg + ' border'
                }`}
              >
                <div className={`font-mono text-xs ${isTarget ? (isDark ? 'text-blue-400' : 'text-blue-600') : theme.textMuted}`}>
                  |{state}⟩
                </div>
                <div className={`text-xs sm:text-sm font-bold font-mono mt-0.5 ${
                  isNegative ? (isDark ? 'text-red-400' : 'text-red-600') : isTarget ? (isDark ? 'text-blue-300' : 'text-blue-700') : theme.text
                }`}>
                  {amp.phase}{amp.value.toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Legend */}
        <div className={`flex items-center gap-4 sm:gap-6 mt-3 sm:mt-4 pt-3 sm:pt-4 border-t ${theme.border}`}>
          <div className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded-lg ${theme.targetLegend} border`} />
            <span className={`text-xs sm:text-sm ${theme.textSubtle} font-medium`}>{t.targetState}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded-lg ${theme.negativeLegend} border`} />
            <span className={`text-xs sm:text-sm ${theme.textSubtle} font-medium`}>{t.negativePhase}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProbabilityChart;
