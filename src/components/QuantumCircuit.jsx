import React from 'react';

const QuantumCircuit = ({ numQubits, step, totalSteps, searchTarget, optimalIterations, isDark = false }) => {
  const lineSpacing = 45;
  const startY = 35;
  const gateSize = 32;
  const startX = 60;
  
  // Theme colors
  const lineColor = isDark ? '#4b5563' : '#cbd5e1';
  const labelColor = isDark ? '#9ca3af' : '#64748b';
  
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
        {/* Qubit lines */}
        {Array.from({ length: numQubits }, (_, i) => {
          const y = startY + i * lineSpacing;
          return (
            <g key={`qubit-${i}`}>
              <line
                x1="25"
                y1={y}
                x2={svgWidth - 15}
                y2={y}
                stroke={lineColor}
                strokeWidth="2"
              />
              <text
                x="8"
                y={y + 4}
                fill={labelColor}
                fontSize="11"
                fontFamily="ui-monospace, monospace"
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
              <g key={`gate-${idx}`}>
                <rect
                  x={gate.x - gateSize / 2}
                  y={y - gateSize / 2}
                  width={gateSize}
                  height={gateSize}
                  fill={gate.active ? '#6366f1' : '#818cf8'}
                  stroke={gate.active ? '#4338ca' : '#6366f1'}
                  strokeWidth="2"
                  rx="4"
                  className={gate.active ? 'animate-pulse' : ''}
                />
                <text
                  x={gate.x}
                  y={y + 5}
                  fill="#ffffff"
                  fontSize="14"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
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
              <g key={`gate-${idx}`}>
                <rect
                  x={gate.x - gateSize / 2}
                  y={y - gateSize / 2}
                  width={gateSize}
                  height={gateSize}
                  fill={gate.active ? color : color}
                  stroke={gate.active ? darkColor : color}
                  strokeWidth="2"
                  rx="4"
                  className={gate.active ? 'animate-pulse' : ''}
                />
                <text
                  x={gate.x}
                  y={y + 5}
                  fill="#ffffff"
                  fontSize="14"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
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
              <g key={`gate-${idx}`}>
                <line
                  x1={gate.x}
                  y1={minY}
                  x2={gate.x}
                  y2={maxY}
                  stroke={gate.active ? '#3b82f6' : '#60a5fa'}
                  strokeWidth="2"
                />
                {qubits.map((q, i) => (
                  <circle
                    key={i}
                    cx={gate.x}
                    cy={startY + q * lineSpacing}
                    r="6"
                    fill={gate.active ? '#3b82f6' : '#60a5fa'}
                    stroke={gate.active ? '#1d4ed8' : '#3b82f6'}
                    strokeWidth="2"
                  />
                ))}
                <text
                  x={gate.x}
                  y={minY - 12}
                  fill={labelColor}
                  fontSize="9"
                  textAnchor="middle"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
                >
                  {gate.type}
                </text>
              </g>
            );
          } else if (gate.type === 'M') {
            const y = startY + gate.qubit * lineSpacing;
            return (
              <g key={`gate-${idx}`}>
                <rect
                  x={gate.x - gateSize / 2}
                  y={y - gateSize / 2}
                  width={gateSize}
                  height={gateSize}
                  fill="#ec4899"
                  stroke="#db2777"
                  strokeWidth="2"
                  rx="4"
                />
                <path
                  d={`M ${gate.x - 8} ${y + 5} Q ${gate.x} ${y - 5} ${gate.x + 8} ${y + 5}`}
                  stroke="#ffffff"
                  strokeWidth="2"
                  fill="none"
                />
                <line
                  x1={gate.x}
                  y1={y - 5}
                  x2={gate.x + 5}
                  y2={y - 10}
                  stroke="#ffffff"
                  strokeWidth="2"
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
