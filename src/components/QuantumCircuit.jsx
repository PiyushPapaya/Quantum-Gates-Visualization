import React from 'react';

const QuantumCircuit = ({ numQubits, step, totalSteps, searchTarget, optimalIterations, isDark = false }) => {
  const lineSpacing = 50;
  const startY = 40;
  const gateSize = 36;
  const startX = 70;
  
  // Theme colors
  const lineColor = isDark ? '#475569' : '#cbd5e1';
  const labelColor = isDark ? '#94a3b8' : '#64748b';
  
  const gates = [];
  let currentX = startX;

  // Hadamard for superposition
  if (step >= 1) {
    for (let i = 0; i < numQubits; i++) {
      gates.push({ type: 'H', qubit: i, x: currentX, active: step === 1 });
    }
    currentX += 55;
  }

  // Iterations
  for (let iter = 0; iter < optimalIterations; iter++) {
    const markStep = 2 + iter * 2;
    const ampStep = 3 + iter * 2;

    // MARKING: X-gates for 0-bits + Multi-Controlled-Z
    if (step >= markStep) {
      const targetBits = searchTarget.split('');
      
      // X gates for 0-bits in target
      for (let i = 0; i < numQubits; i++) {
        if (targetBits[i] === '0') {
          gates.push({ type: 'X', qubit: i, x: currentX, active: step === markStep, variant: 'mark' });
        }
      }
      currentX += 45;

      // CZ or MCZ
      gates.push({
        type: numQubits === 2 ? 'CZ' : 'MCZ',
        qubits: Array.from({ length: numQubits }, (_, i) => i),
        x: currentX,
        active: step === markStep
      });
      currentX += 45;

      // X gates back
      for (let i = 0; i < numQubits; i++) {
        if (targetBits[i] === '0') {
          gates.push({ type: 'X', qubit: i, x: currentX, active: step === markStep, variant: 'mark' });
        }
      }
      currentX += 55;
    }

    // AMPLIFICATION: H - X - MCZ - X - H
    if (step >= ampStep) {
      // H on all
      for (let i = 0; i < numQubits; i++) {
        gates.push({ type: 'H', qubit: i, x: currentX, active: step === ampStep });
      }
      currentX += 45;

      // X on all
      for (let i = 0; i < numQubits; i++) {
        gates.push({ type: 'X', qubit: i, x: currentX, active: step === ampStep, variant: 'amp' });
      }
      currentX += 45;

      // MCZ
      gates.push({
        type: numQubits === 2 ? 'CZ' : 'MCZ',
        qubits: Array.from({ length: numQubits }, (_, i) => i),
        x: currentX,
        active: step === ampStep
      });
      currentX += 45;

      // X on all
      for (let i = 0; i < numQubits; i++) {
        gates.push({ type: 'X', qubit: i, x: currentX, active: step === ampStep, variant: 'amp' });
      }
      currentX += 45;

      // H on all
      for (let i = 0; i < numQubits; i++) {
        gates.push({ type: 'H', qubit: i, x: currentX, active: step === ampStep });
      }
      currentX += 55;
    }
  }

  // Measurement
  if (step === totalSteps - 1) {
    for (let i = 0; i < numQubits; i++) {
      gates.push({ type: 'M', qubit: i, x: currentX, active: true });
    }
    currentX += 50;
  }

  const svgWidth = Math.max(400, currentX + 30);
  const svgHeight = startY * 2 + (numQubits - 1) * lineSpacing + 20;

  return (
    <div className="overflow-x-auto">
      <svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="min-w-full">
        {/* Background gradient for dark mode */}
        {isDark && (
          <defs>
            <linearGradient id="gateGradientH" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <linearGradient id="gateGradientX" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="gateGradientM" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
        )}
        
        {/* Qubit lines */}
        {Array.from({ length: numQubits }, (_, i) => {
          const y = startY + i * lineSpacing;
          return (
            <g key={`qubit-${i}`}>
              <line
                x1="30"
                y1={y}
                x2={svgWidth - 20}
                y2={y}
                stroke={lineColor}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <text
                x="12"
                y={y + 5}
                fill={labelColor}
                fontSize="13"
                fontFamily="'JetBrains Mono', ui-monospace, monospace"
                fontWeight="500"
              >
                q{i}
              </text>
            </g>
          );
        })}

        {/* Gates */}
        {gates.map((gate, idx) => {
          if (gate.type === 'H') {
            const y = startY + gate.qubit * lineSpacing;
            return (
              <g key={`gate-${idx}`} className={gate.active ? 'animate-pulse' : ''}>
                <rect
                  x={gate.x - gateSize / 2}
                  y={y - gateSize / 2}
                  width={gateSize}
                  height={gateSize}
                  fill={isDark ? 'url(#gateGradientH)' : (gate.active ? '#6366f1' : '#818cf8')}
                  stroke={gate.active ? '#4338ca' : '#6366f1'}
                  strokeWidth="2"
                  rx="8"
                  filter={gate.active ? 'url(#glow)' : undefined}
                />
                <text
                  x={gate.x}
                  y={y + 5}
                  fill="#ffffff"
                  fontSize="15"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="'Inter', system-ui, sans-serif"
                >
                  H
                </text>
              </g>
            );
          } else if (gate.type === 'X') {
            const y = startY + gate.qubit * lineSpacing;
            const color = gate.variant === 'mark' ? '#f59e0b' : '#10b981';
            const darkColor = gate.variant === 'mark' ? '#d97706' : '#059669';
            return (
              <g key={`gate-${idx}`} className={gate.active ? 'animate-pulse' : ''}>
                <rect
                  x={gate.x - gateSize / 2}
                  y={y - gateSize / 2}
                  width={gateSize}
                  height={gateSize}
                  fill={isDark && gate.variant === 'mark' ? 'url(#gateGradientX)' : color}
                  stroke={gate.active ? darkColor : color}
                  strokeWidth="2"
                  rx="8"
                  filter={gate.active ? 'url(#glow)' : undefined}
                />
                <text
                  x={gate.x}
                  y={y + 5}
                  fill="#ffffff"
                  fontSize="15"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="'Inter', system-ui, sans-serif"
                >
                  X
                </text>
              </g>
            );
          } else if (gate.type === 'CZ' || gate.type === 'MCZ') {
            const qubits = gate.qubits;
            const minY = startY + Math.min(...qubits) * lineSpacing;
            const maxY = startY + Math.max(...qubits) * lineSpacing;
            return (
              <g key={`gate-${idx}`} className={gate.active ? 'animate-pulse' : ''}>
                <line
                  x1={gate.x}
                  y1={minY}
                  x2={gate.x}
                  y2={maxY}
                  stroke={gate.active ? '#3b82f6' : '#60a5fa'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  filter={gate.active ? 'url(#glow)' : undefined}
                />
                {qubits.map((q, i) => (
                  <circle
                    key={i}
                    cx={gate.x}
                    cy={startY + q * lineSpacing}
                    r="8"
                    fill={gate.active ? '#3b82f6' : '#60a5fa'}
                    stroke={gate.active ? '#1d4ed8' : '#3b82f6'}
                    strokeWidth="2"
                  />
                ))}
                <text
                  x={gate.x}
                  y={minY - 15}
                  fill={labelColor}
                  fontSize="10"
                  fontWeight="500"
                  textAnchor="middle"
                  fontFamily="'Inter', system-ui, sans-serif"
                >
                  {gate.type}
                </text>
              </g>
            );
          } else if (gate.type === 'M') {
            const y = startY + gate.qubit * lineSpacing;
            return (
              <g key={`gate-${idx}`} className={gate.active ? 'animate-pulse' : ''}>
                <rect
                  x={gate.x - gateSize / 2}
                  y={y - gateSize / 2}
                  width={gateSize}
                  height={gateSize}
                  fill={isDark ? 'url(#gateGradientM)' : '#ec4899'}
                  stroke="#db2777"
                  strokeWidth="2"
                  rx="8"
                  filter={gate.active ? 'url(#glow)' : undefined}
                />
                <path
                  d={`M ${gate.x - 9} ${y + 6} Q ${gate.x} ${y - 6} ${gate.x + 9} ${y + 6}`}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />
                <line
                  x1={gate.x}
                  y1={y - 6}
                  x2={gate.x + 6}
                  y2={y - 12}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </g>
            );
          }
          return null;
        })}
      </svg>
    </div>
  );
};

export default QuantumCircuit;
