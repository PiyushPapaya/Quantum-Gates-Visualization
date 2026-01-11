import React, { useState, memo } from 'react';
import { ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';

// SVG Components for optical elements
const WavePlate = ({ x, y, angle, label, active }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Plate body */}
    <rect 
      x="-20" y="-30" 
      width="40" height="60" 
      fill={active ? "#dbeafe" : "#f1f5f9"}
      stroke={active ? "#3b82f6" : "#94a3b8"}
      strokeWidth="2"
      rx="4"
    />
    {/* Wave pattern */}
    <path 
      d="M -12 -15 Q -6 -25 0 -15 T 12 -15" 
      stroke={active ? "#3b82f6" : "#64748b"}
      strokeWidth="2" 
      fill="none"
    />
    <path 
      d="M -12 0 Q -6 -10 0 0 T 12 0" 
      stroke={active ? "#3b82f6" : "#64748b"}
      strokeWidth="2" 
      fill="none"
    />
    <path 
      d="M -12 15 Q -6 5 0 15 T 12 15" 
      stroke={active ? "#3b82f6" : "#64748b"}
      strokeWidth="2" 
      fill="none"
    />
    {/* Angle indicator */}
    <text 
      x="0" y="45" 
      textAnchor="middle" 
      fontSize="10" 
      fill="#64748b"
      fontWeight="500"
    >
      {angle}°
    </text>
    {/* Label */}
    <text 
      x="0" y="58" 
      textAnchor="middle" 
      fontSize="9" 
      fill={active ? "#3b82f6" : "#94a3b8"}
    >
      {label}
    </text>
  </g>
);

const BeamSplitter = ({ x, y, label, active }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Cube body */}
    <polygon 
      points="0,-35 35,0 0,35 -35,0"
      fill={active ? "#fef3c7" : "#f8fafc"}
      stroke={active ? "#f59e0b" : "#94a3b8"}
      strokeWidth="2"
    />
    {/* Diagonal interface */}
    <line 
      x1="-25" y1="-25" 
      x2="25" y2="25" 
      stroke={active ? "#f59e0b" : "#94a3b8"}
      strokeWidth="1.5"
      strokeDasharray="4,3"
    />
    {/* Input beam (horizontal) */}
    <line x1="-60" y1="0" x2="-35" y2="0" stroke="#ef4444" strokeWidth="3"/>
    {/* Output beams */}
    <line x1="35" y1="0" x2="60" y2="0" stroke="#ef4444" strokeWidth="3" opacity="0.6"/>
    <line x1="0" y1="-35" x2="0" y2="-60" stroke="#3b82f6" strokeWidth="3" opacity="0.6"/>
    {/* Arrows */}
    <polygon points="55,0 48,-4 48,4" fill="#ef4444" opacity="0.6"/>
    <polygon points="0,-55 -4,-48 4,-48" fill="#3b82f6" opacity="0.6"/>
    {/* Label */}
    <text x="0" y="50" textAnchor="middle" fontSize="10" fill={active ? "#d97706" : "#64748b"}>
      {label}
    </text>
  </g>
);

const Polarizer = ({ x, y, angle, active }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Polarizer body */}
    <rect 
      x="-5" y="-25" 
      width="10" height="50" 
      fill={active ? "#c4b5fd" : "#e2e8f0"}
      stroke={active ? "#8b5cf6" : "#94a3b8"}
      strokeWidth="2"
      rx="2"
    />
    {/* Polarization direction */}
    <line 
      x1="0" y1="-20" 
      x2="0" y2="20" 
      stroke={active ? "#7c3aed" : "#64748b"}
      strokeWidth="2"
      transform={`rotate(${angle})`}
    />
    {/* Arrows showing transmission axis */}
    <polygon 
      points="0,-18 -3,-12 3,-12" 
      fill={active ? "#7c3aed" : "#64748b"}
      transform={`rotate(${angle})`}
    />
    <polygon 
      points="0,18 -3,12 3,12" 
      fill={active ? "#7c3aed" : "#64748b"}
      transform={`rotate(${angle})`}
    />
    <text x="0" y="40" textAnchor="middle" fontSize="9" fill="#64748b">
      Pol {angle}°
    </text>
  </g>
);

const NonlinearCrystal = ({ x, y, active }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Crystal shape */}
    <polygon 
      points="0,-30 20,0 0,30 -20,0"
      fill={active ? "#f5d0fe" : "#faf5ff"}
      stroke={active ? "#a855f7" : "#94a3b8"}
      strokeWidth="2"
    />
    {/* Chi-2 symbol */}
    <text x="0" y="5" textAnchor="middle" fontSize="12" fill={active ? "#9333ea" : "#64748b"} fontWeight="bold">
      χ²
    </text>
    {/* Label */}
    <text x="0" y="45" textAnchor="middle" fontSize="9" fill={active ? "#9333ea" : "#94a3b8"}>
      BBO/KDP
    </text>
  </g>
);

const Detector = ({ x, y, label, active }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Detector housing */}
    <rect 
      x="-15" y="-20" 
      width="30" height="40" 
      fill={active ? "#1f2937" : "#4b5563"}
      stroke="#111827"
      strokeWidth="2"
      rx="3"
    />
    {/* Sensitive area */}
    <circle 
      cx="0" cy="-5" 
      r="8" 
      fill={active ? "#fbbf24" : "#6b7280"}
      stroke={active ? "#f59e0b" : "#4b5563"}
      strokeWidth="2"
    />
    {/* Input arrow */}
    <line x1="-30" y1="0" x2="-15" y2="0" stroke="#ef4444" strokeWidth="2"/>
    <polygon points="-18,0 -24,-3 -24,3" fill="#ef4444"/>
    {/* Label */}
    <text x="0" y="35" textAnchor="middle" fontSize="9" fill="#64748b">
      {label}
    </text>
  </g>
);

const PhotonSource = ({ x, y, active }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Laser source */}
    <ellipse 
      cx="0" cy="0" 
      rx="25" ry="15" 
      fill={active ? "#fee2e2" : "#fef2f2"}
      stroke={active ? "#ef4444" : "#fca5a5"}
      strokeWidth="2"
    />
    {/* Beam output */}
    <line x1="25" y1="0" x2="50" y2="0" stroke="#ef4444" strokeWidth="3"/>
    <polygon points="45,0 38,-4 38,4" fill="#ef4444"/>
    {/* Label */}
    <text x="0" y="4" textAnchor="middle" fontSize="8" fill={active ? "#dc2626" : "#94a3b8"} fontWeight="500">
      LASER
    </text>
    <text x="0" y="30" textAnchor="middle" fontSize="9" fill="#64748b">
      Photon
    </text>
  </g>
);

// Gate to LOQC mapping
const gateToLOQC = {
  H: {
    name: 'Hadamard',
    optical: 'λ/2-Wellenplatte @ 22.5°',
    opticalEN: 'λ/2 Wave Plate @ 22.5°',
    component: (x, y, active) => <WavePlate x={x} y={y} angle="22.5" label="λ/2 (H)" active={active} />,
    description: 'Dreht die Polarisationsebene um 45°, erzeugt Superposition aus |H⟩ und |V⟩',
    descriptionEN: 'Rotates polarization by 45°, creates superposition of |H⟩ and |V⟩'
  },
  X: {
    name: 'Pauli-X',
    optical: 'λ/2-Wellenplatte @ 45°',
    opticalEN: 'λ/2 Wave Plate @ 45°',
    component: (x, y, active) => <WavePlate x={x} y={y} angle="45" label="λ/2 (X)" active={active} />,
    description: 'Dreht Polarisation um 90°, tauscht |H⟩ ↔ |V⟩',
    descriptionEN: 'Rotates polarization by 90°, swaps |H⟩ ↔ |V⟩'
  },
  Z: {
    name: 'Pauli-Z',
    optical: 'λ/2-Wellenplatte @ 0°',
    opticalEN: 'λ/2 Wave Plate @ 0°',
    component: (x, y, active) => <WavePlate x={x} y={y} angle="0" label="λ/2 (Z)" active={active} />,
    description: 'Fügt π-Phasenverschiebung zu |V⟩ hinzu',
    descriptionEN: 'Adds π phase shift to |V⟩ component'
  },
  CZ: {
    name: 'Controlled-Z',
    optical: 'Polarisierender Strahlteiler',
    opticalEN: 'Polarizing Beam Splitter',
    component: (x, y, active) => <BeamSplitter x={x} y={y} label="PBS (CZ)" active={active} />,
    description: 'Trennt H/V-Polarisationen, ermöglicht bedingte Phase durch Pfadinterferenz',
    descriptionEN: 'Separates H/V polarizations, enables conditional phase via path interference'
  },
  MCZ: {
    name: 'Multi-Controlled-Z',
    optical: 'Nichtlinearer Kristall + PBS',
    opticalEN: 'Nonlinear Crystal + PBS',
    component: (x, y, active) => (
      <g>
        <NonlinearCrystal x={x - 40} y={y} active={active} />
        <BeamSplitter x={x + 40} y={y} label="PBS" active={active} />
        <line x1={x - 20} y1={y} x2={x + 5} y2={y} stroke="#a855f7" strokeWidth="2" strokeDasharray="4,2"/>
      </g>
    ),
    description: 'Nutzt χ²-Nichtlinearität für Multi-Photon-Wechselwirkung',
    descriptionEN: 'Uses χ² nonlinearity for multi-photon interaction'
  }
};

// LOQC Panel Component
const LOQCPanel = memo(({ stepPhase, currentGates, translations, language }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const t = translations;
  const isDE = language === 'de';

  // Determine active gates based on step phase
  const getActiveGates = () => {
    if (stepPhase === 'init') return [];
    if (stepPhase === 'superposition') return ['H'];
    if (stepPhase === 'marking') return ['X', 'CZ', 'X'];
    if (stepPhase === 'amplification') return ['H', 'X', 'MCZ', 'X', 'H'];
    if (stepPhase === 'measurement') return [];
    return [];
  };

  const activeGates = getActiveGates();

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Toggle Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between bg-gradient-to-r from-purple-50 to-indigo-50 hover:from-purple-100 hover:to-indigo-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-semibold text-gray-900">
            {t.loqcTitle || 'Optische Implementierung (LOQC)'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">
            {t.loqcLabel || 'Linear Optical QC'}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-4 border-t border-gray-100">
          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4">
            <p className="text-xs text-blue-800 leading-relaxed">
              {isDE 
                ? '💡 In LOQC werden Qubits durch Photonen-Polarisation kodiert: |0⟩ = |H⟩ (horizontal), |1⟩ = |V⟩ (vertikal). Quantengatter werden durch optische Elemente realisiert.'
                : '💡 In LOQC, qubits are encoded in photon polarization: |0⟩ = |H⟩ (horizontal), |1⟩ = |V⟩ (vertical). Quantum gates are realized using optical elements.'
              }
            </p>
          </div>

          {/* Active Gates Visualization */}
          {activeGates.length > 0 ? (
            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                {isDE ? 'Aktive Gatter in diesem Schritt' : 'Active Gates in This Step'}
              </h4>
              
              {/* SVG Optical Circuit */}
              <div className="bg-gray-50 rounded-xl p-4 overflow-x-auto">
                <svg width={Math.max(400, activeGates.length * 120 + 100)} height="140" viewBox={`0 0 ${Math.max(400, activeGates.length * 120 + 100)} 140`}>
                  {/* Photon beam line */}
                  <line 
                    x1="20" y1="70" 
                    x2={activeGates.length * 120 + 80} y2="70" 
                    stroke="#fca5a5" 
                    strokeWidth="2" 
                    strokeDasharray="8,4"
                  />
                  
                  {/* Source */}
                  <PhotonSource x={50} y={70} active={true} />
                  
                  {/* Gates */}
                  {activeGates.map((gate, idx) => {
                    const gateInfo = gateToLOQC[gate];
                    if (!gateInfo) return null;
                    const x = 140 + idx * 100;
                    return (
                      <g key={idx}>
                        {gateInfo.component(x, 70, true)}
                      </g>
                    );
                  })}
                  
                  {/* Detector */}
                  <Detector x={activeGates.length * 100 + 160} y={70} label="D" active={true} />
                </svg>
              </div>

              {/* Gate Descriptions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[...new Set(activeGates)].map((gate, idx) => {
                  const gateInfo = gateToLOQC[gate];
                  if (!gateInfo) return null;
                  return (
                    <div key={idx} className="bg-white border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded flex items-center justify-center text-xs font-bold">
                          {gate}
                        </span>
                        <span className="text-sm font-medium text-gray-900">
                          {gateInfo.name}
                        </span>
                      </div>
                      <p className="text-xs text-indigo-600 mb-1">
                        → {isDE ? gateInfo.optical : gateInfo.opticalEN}
                      </p>
                      <p className="text-xs text-gray-600">
                        {isDE ? gateInfo.description : gateInfo.descriptionEN}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <p className="text-sm">
                {stepPhase === 'init' 
                  ? (isDE ? 'Initialisierung: Photon wird erzeugt' : 'Initialization: Photon is generated')
                  : (isDE ? 'Messung: Photon wird detektiert' : 'Measurement: Photon is detected')
                }
              </p>
            </div>
          )}

          {/* Legend */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">
              {t.loqcLegend || 'Optische Komponenten'}
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-6 h-4 bg-blue-100 border border-blue-300 rounded" />
                <span className="text-gray-600">λ/2 {isDE ? 'Wellenplatte' : 'Wave Plate'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-amber-100 border border-amber-400 rotate-45" />
                <span className="text-gray-600">{isDE ? 'Strahlteiler' : 'Beam Splitter'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-100 border border-purple-400 rounded-sm rotate-45" />
                <span className="text-gray-600">{isDE ? 'Kristall' : 'Crystal'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-800 rounded-sm" />
                <span className="text-gray-600">{isDE ? 'Detektor' : 'Detector'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default LOQCPanel;
