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
    optical: 'λ/2 Wellenplatte bei 22.5°',
    opticalEN: 'λ/2 Wave Plate at 22.5°',
    component: (x, y, active) => <WavePlate x={x} y={y} angle="22.5" label="λ/2 (H)" active={active} />,
    description: 'Bringt das Photon in einen Überlagerungszustand (halb 0, halb 1)',
    descriptionEN: 'Puts the photon into a superposition state (half 0, half 1)'
  },
  X: {
    name: 'Pauli X',
    optical: 'λ/2 Wellenplatte bei 45°',
    opticalEN: 'λ/2 Wave Plate at 45°',
    component: (x, y, active) => <WavePlate x={x} y={y} angle="45" label="λ/2 (X)" active={active} />,
    description: 'Kippt den Zustand um: 0 wird zu 1, 1 wird zu 0',
    descriptionEN: 'Flips the state: 0 becomes 1, 1 becomes 0'
  },
  Z: {
    name: 'Pauli Z',
    optical: 'λ/2 Wellenplatte bei 0°',
    opticalEN: 'λ/2 Wave Plate at 0°',
    component: (x, y, active) => <WavePlate x={x} y={y} angle="0" label="λ/2 (Z)" active={active} />,
    description: 'Ändert das Vorzeichen der 1 Komponente (wichtig für Interferenz)',
    descriptionEN: 'Changes the sign of the 1 component (important for interference)'
  },
  CZ: {
    name: 'Controlled Z',
    optical: 'Polarisierender Strahlteiler',
    opticalEN: 'Polarizing Beam Splitter',
    component: (x, y, active) => <BeamSplitter x={x} y={y} label="PBS (CZ)" active={active} />,
    description: 'Lässt zwei Photonen miteinander wechselwirken',
    descriptionEN: 'Makes two photons interact with each other'
  },
  MCZ: {
    name: 'Multi Controlled Z',
    optical: 'Nichtlinearer Kristall und PBS',
    opticalEN: 'Nonlinear Crystal and PBS',
    component: (x, y, active) => (
      <g>
        <NonlinearCrystal x={x - 40} y={y} active={active} />
        <BeamSplitter x={x + 40} y={y} label="PBS" active={active} />
        <line x1={x - 20} y1={y} x2={x + 5} y2={y} stroke="#a855f7" strokeWidth="2" strokeDasharray="4,2"/>
      </g>
    ),
    description: 'Ermöglicht Wechselwirkung zwischen mehreren Photonen gleichzeitig',
    descriptionEN: 'Enables interaction between multiple photons at once'
  }
};

// LOQC Panel Component
const LOQCPanel = memo(({ stepPhase, currentGates, translations, language, isDark = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const t = translations;
  const isDE = language === 'de';

  // Theme classes
  const theme = {
    card: isDark ? 'bg-slate-900/90 border-slate-700/60 backdrop-blur-sm' : 'bg-white/95 border-gray-200/90 backdrop-blur-sm',
    header: isDark 
      ? 'from-purple-900/60 to-indigo-900/60 hover:from-purple-900/80 hover:to-indigo-900/80'
      : 'from-purple-50 to-indigo-50 hover:from-purple-100 hover:to-indigo-100',
    text: isDark ? 'text-white' : 'text-gray-900',
    textMuted: isDark ? 'text-slate-300' : 'text-gray-600',
    textSubtle: isDark ? 'text-slate-400' : 'text-gray-700',
    border: isDark ? 'border-slate-700/60' : 'border-gray-200/80',
    badge: isDark ? 'text-purple-300 bg-purple-900/60' : 'text-purple-700 bg-purple-100',
    iconColor: isDark ? 'text-purple-300' : 'text-purple-600',
    infoBox: isDark ? 'bg-blue-900/40 border-blue-700/60' : 'bg-blue-50 border-blue-200/80',
    infoText: isDark ? 'text-blue-200' : 'text-blue-900',
    svgBg: isDark ? 'bg-slate-800/90' : 'bg-gray-50',
    gateCard: isDark ? 'bg-slate-800/90 border-slate-700/60' : 'bg-white border-gray-200/90',
    gateTag: isDark ? 'bg-indigo-900/60 text-indigo-200' : 'bg-indigo-100 text-indigo-800',
  };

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
    <div className={`${theme.card} rounded-2xl sm:rounded-3xl border shadow-lg overflow-hidden animate-fade-in`} style={{ animationDelay: '300ms' }}>
      {/* Toggle Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full px-4 sm:px-5 py-3 sm:py-4 flex items-center justify-between bg-gradient-to-r ${theme.header} transition-all duration-300`}
      >
        <div className="flex items-center gap-2.5">
          <Lightbulb className={`w-4 h-4 sm:w-5 sm:h-5 ${theme.iconColor}`} />
          <span className={`text-sm sm:text-base font-semibold ${theme.text} tracking-tight`}>
            {t.loqcTitle || 'Optische Implementierung (LOQC)'}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className={`text-xs sm:text-sm ${theme.badge} px-2.5 py-1 rounded-full hidden sm:inline font-medium`}>
            {t.loqcLabel || 'Linear Optical QC'}
          </span>
          {isExpanded ? (
            <ChevronUp className={`w-4 h-4 ${theme.textMuted}`} />
          ) : (
            <ChevronDown className={`w-4 h-4 ${theme.textMuted}`} />
          )}
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className={`p-4 sm:p-5 border-t ${theme.border}`}>
          {/* Info Box */}
          <div className={`${theme.infoBox} border rounded-xl p-3 sm:p-4 mb-4 sm:mb-5`}>
            <p className={`text-xs sm:text-sm ${theme.infoText} leading-relaxed`}>
              {isDE 
                ? 'Hier siehst du, wie man Quanten-Operationen mit Licht umsetzt. Das Photon schwingt entweder waagerecht (0) oder senkrecht (1). Die optischen Bauteile verändern diese Schwingungsrichtung.'
                : 'Here you can see how quantum operations work with light. A photon vibrates either horizontally (0) or vertically (1). The optical components change this vibration direction.'
              }
            </p>
          </div>

          {/* Active Gates Visualization */}
          {activeGates.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              <h4 className={`text-xs font-semibold ${theme.textSubtle} uppercase tracking-wide`}>
                {isDE ? 'Aktive Gatter in diesem Schritt' : 'Active Gates in This Step'}
              </h4>
              
              {/* SVG Optical Circuit */}
              <div className={`${theme.svgBg} rounded-lg sm:rounded-xl p-3 sm:p-4 overflow-x-auto`}>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {[...new Set(activeGates)].map((gate, idx) => {
                  const gateInfo = gateToLOQC[gate];
                  if (!gateInfo) return null;
                  return (
                    <div key={idx} className={`${theme.gateCard} border rounded-lg p-2 sm:p-3`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`w-5 h-5 sm:w-6 sm:h-6 ${theme.gateTag} rounded flex items-center justify-center text-xs font-bold`}>
                          {gate}
                        </span>
                        <span className={`text-xs sm:text-sm font-medium ${theme.text}`}>
                          {gateInfo.name}
                        </span>
                      </div>
                      <p className={`text-xs ${isDark ? 'text-indigo-400' : 'text-indigo-600'} mb-1`}>
                        → {isDE ? gateInfo.optical : gateInfo.opticalEN}
                      </p>
                      <p className={`text-xs ${theme.textSubtle}`}>
                        {isDE ? gateInfo.description : gateInfo.descriptionEN}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className={`text-center py-4 sm:py-6 ${theme.textMuted}`}>
              <p className="text-xs sm:text-sm">
                {stepPhase === 'init' 
                  ? (isDE ? 'Initialisierung: Photon wird erzeugt' : 'Initialization: Photon is generated')
                  : (isDE ? 'Messung: Photon wird detektiert' : 'Measurement: Photon is detected')
                }
              </p>
            </div>
          )}

          {/* Detailed Component Explanations - NEU */}
          <div className={`mt-2 sm:mt-3 pt-2 sm:pt-3 border-t ${theme.border}`}>
            <h4 className={`text-xs font-semibold ${theme.textSubtle} uppercase tracking-wide mb-2`}>
              {isDE ? 'Bauteile erklärt' : 'Components explained'}
            </h4>
            
            <div className="grid gap-2">
              {/* BBO/KDP Kristalle */}
              <div className={`${theme.gateCard} border rounded-lg p-2`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-5 h-5 bg-purple-500 rounded flex items-center justify-center text-white text-xs font-bold`}>
                    χ²
                  </span>
                  <span className={`text-xs font-medium ${theme.text}`}>
                    {isDE ? 'BBO und KDP Kristalle' : 'BBO and KDP Crystals'}
                  </span>
                </div>
                <p className={`text-xs ${theme.textSubtle} mb-1`}>
                  {isDE 
                    ? 'BBO (Beta-Bariumborat) und KDP (Kaliumdihydrogenphosphat) sind spezielle Kristalle mit nichtlinearen optischen Eigenschaften. Wenn starkes Licht durch sie hindurchgeht, kann ein Photon in zwei Photonen mit halber Energie aufgespalten werden.'
                    : 'BBO (Beta-Barium Borate) and KDP (Potassium Dihydrogen Phosphate) are special crystals with nonlinear optical properties. When strong light passes through, one photon can split into two photons with half the energy.'}
                </p>
                <div className={`text-xs ${isDark ? 'text-purple-400' : 'text-purple-600'} font-medium`}>
                  {isDE ? 'Die entstehenden Photonenpaare sind automatisch verschränkt!' : 'The resulting photon pairs are automatically entangled!'}
                </div>
              </div>

              {/* SPDC - Photonenquelle */}
              <div className={`${theme.gateCard} border rounded-lg p-2`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-5 h-5 bg-red-500 rounded flex items-center justify-center text-white text-xs font-bold`}>
                    S
                  </span>
                  <span className={`text-xs font-medium ${theme.text}`}>
                    {isDE ? 'SPDC Photonenquelle' : 'SPDC Photon Source'}
                  </span>
                </div>
                <p className={`text-xs ${theme.textSubtle} mb-1`}>
                  {isDE 
                    ? 'SPDC steht für "Spontane Parametrische Abwärtskonversion". Ein Laser schickt Photonen durch einen BBO-Kristall. Zufällig spaltet sich manchmal ein Photon in zwei auf. Diese zwei sind dann verschränkt und können für Quantenberechnungen genutzt werden.'
                    : 'SPDC stands for "Spontaneous Parametric Down-Conversion". A laser sends photons through a BBO crystal. Randomly, one photon sometimes splits into two. These two are then entangled and can be used for quantum computations.'}
                </p>
                <div className={`text-xs ${isDark ? 'text-amber-400' : 'text-amber-600'} italic font-medium`}>
                  {isDE ? 'Hinweis: Nur etwa 1 von 10 Milliarden Photonen spaltet sich auf!' : 'Note: Only about 1 in 10 billion photons splits!'}
                </div>
              </div>

              {/* Beam Splitter */}
              <div className={`${theme.gateCard} border rounded-lg p-2`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-5 h-5 bg-amber-500 rounded flex items-center justify-center text-white text-xs font-bold`}>
                    BS
                  </span>
                  <span className={`text-xs font-medium ${theme.text}`}>
                    {isDE ? 'Strahlteiler' : 'Beam Splitter'}
                  </span>
                </div>
                <p className={`text-xs ${theme.textSubtle}`}>
                  {isDE 
                    ? 'Ein halbdurchlässiger Spiegel. Das Photon geht gleichzeitig beide Wege, solange niemand misst. Das erzeugt Superposition.'
                    : 'A half-transparent mirror. The photon takes both paths at once, as long as no one measures. This creates superposition.'}
                </p>
              </div>

              {/* Wellenplatten */}
              <div className={`${theme.gateCard} border rounded-lg p-2`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-5 h-5 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold`}>
                    λ
                  </span>
                  <span className={`text-xs font-medium ${theme.text}`}>
                    {isDE ? 'Wellenplatten' : 'Wave Plates'}
                  </span>
                </div>
                <p className={`text-xs ${theme.textSubtle} mb-1`}>
                  {isDE 
                    ? 'Dünne Kristallplättchen, die die Schwingungsrichtung des Lichts drehen. Damit kann man den Zustand des Qubits gezielt verändern.'
                    : 'Thin crystal plates that rotate the vibration direction of light. They let you deliberately change the qubit\'s state.'}
                </p>
                <div className={`text-xs ${theme.textMuted} space-y-0.5`}>
                  <p>• <strong>λ/2:</strong> {isDE ? 'Dreht die Polarisation (z.B. von waagerecht nach senkrecht)' : 'Rotates the polarization (e.g., from horizontal to vertical)'}</p>
                  <p>• <strong>λ/4:</strong> {isDE ? 'Macht aus gerader Schwingung eine kreisförmige' : 'Turns straight vibration into circular'}</p>
                </div>
              </div>

              {/* SNSPDs */}
              <div className={`${theme.gateCard} border rounded-lg p-2`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-5 h-5 bg-gray-700 rounded flex items-center justify-center text-yellow-400 text-xs font-bold`}>
                    D
                  </span>
                  <span className={`text-xs font-medium ${theme.text}`}>
                    {isDE ? 'SNSPD Detektoren' : 'SNSPD Detectors'}
                  </span>
                </div>
                <p className={`text-xs ${theme.textSubtle} mb-1`}>
                  {isDE 
                    ? 'SNSPD steht für "Supraleitender Nanodraht Einzelphotonendetektor". Hauchdünne supraleitende Drähte bei fast absolutem Nullpunkt (etwa minus 270°C). Wenn ein Photon auftrifft, wird der Draht kurz warm und verliert die Supraleitung, was ein messbares Signal erzeugt.'
                    : 'SNSPD stands for "Superconducting Nanowire Single-Photon Detector". Hair-thin superconducting wires at near absolute zero (about minus 270°C). When a photon hits, the wire briefly warms up and loses superconductivity, creating a measurable signal.'}
                </p>
                <div className={`text-xs ${isDark ? 'text-green-400' : 'text-green-600'} font-medium`}>
                  {isDE ? 'Erkennen über 95% aller Photonen mit Nanosekunden Reaktionszeit' : 'Detect over 95% of all photons with nanosecond response time'}
                </div>
              </div>

              {/* PBS erklärt */}
              <div className={`${theme.gateCard} border rounded-lg p-2`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-5 h-5 bg-amber-600 rounded flex items-center justify-center text-white text-xs font-bold`}>
                    P
                  </span>
                  <span className={`text-xs font-medium ${theme.text}`}>
                    {isDE ? 'PBS (Polarisierender Strahlteiler)' : 'PBS (Polarizing Beam Splitter)'}
                  </span>
                </div>
                <p className={`text-xs ${theme.textSubtle}`}>
                  {isDE 
                    ? 'Trennt Licht nach seiner Schwingungsrichtung: Horizontal schwingendes Licht geht geradeaus durch, vertikal schwingendes wird nach oben abgelenkt. So kann man die zwei Qubit-Zustände auf verschiedene Pfade schicken.'
                    : 'Separates light by its oscillation direction: Horizontally oscillating light passes straight through, vertically oscillating is deflected upward. This sends the two qubit states to different paths.'}
                </p>
              </div>
            </div>
          </div>

          {/* Legend - Kompakter */}
          <div className={`mt-2 pt-2 border-t ${theme.border}`}>
            <div className="grid grid-cols-4 gap-1 text-xs">
              <div className="flex items-center gap-1">
                <div className={`w-4 h-3 ${isDark ? 'bg-blue-900/50 border-blue-500' : 'bg-blue-100 border-blue-300'} border rounded`} />
                <span className={theme.textSubtle}>λ/2</span>
              </div>
              <div className="flex items-center gap-1">
                <div className={`w-3 h-3 ${isDark ? 'bg-amber-900/50 border-amber-500' : 'bg-amber-100 border-amber-400'} border rotate-45`} />
                <span className={theme.textSubtle}>PBS</span>
              </div>
              <div className="flex items-center gap-1">
                <div className={`w-3 h-3 ${isDark ? 'bg-purple-900/50 border-purple-500' : 'bg-purple-100 border-purple-400'} border rounded-sm rotate-45`} />
                <span className={theme.textSubtle}>BBO</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-gray-800 rounded-sm" />
                <span className={theme.textSubtle}>Det</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default LOQCPanel;
