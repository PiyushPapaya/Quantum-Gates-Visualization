import React, { useState, memo } from 'react';
import { ChevronDown, ChevronUp, BookOpen, Atom, Zap, Waves, GitBranch, Target } from 'lucide-react';
import { BlockMath, InlineMath } from 'react-katex';

// Collapsible Section Component
const CollapsibleSection = memo(({ title, icon: Icon, children, defaultOpen = false, isDark, accentColor = 'blue' }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  const colors = {
    blue: {
      gradient: isDark ? 'from-blue-900/50 to-indigo-900/50' : 'from-blue-50 to-indigo-50',
      hover: isDark ? 'hover:from-blue-900/70 hover:to-indigo-900/70' : 'hover:from-blue-100 hover:to-indigo-100',
      icon: isDark ? 'text-blue-400' : 'text-blue-600',
      border: isDark ? 'border-blue-800' : 'border-blue-200',
    },
    purple: {
      gradient: isDark ? 'from-purple-900/50 to-pink-900/50' : 'from-purple-50 to-pink-50',
      hover: isDark ? 'hover:from-purple-900/70 hover:to-pink-900/70' : 'hover:from-purple-100 hover:to-pink-100',
      icon: isDark ? 'text-purple-400' : 'text-purple-600',
      border: isDark ? 'border-purple-800' : 'border-purple-200',
    },
    green: {
      gradient: isDark ? 'from-green-900/50 to-teal-900/50' : 'from-green-50 to-teal-50',
      hover: isDark ? 'hover:from-green-900/70 hover:to-teal-900/70' : 'hover:from-green-100 hover:to-teal-100',
      icon: isDark ? 'text-green-400' : 'text-green-600',
      border: isDark ? 'border-green-800' : 'border-green-200',
    },
    amber: {
      gradient: isDark ? 'from-amber-900/50 to-orange-900/50' : 'from-amber-50 to-orange-50',
      hover: isDark ? 'hover:from-amber-900/70 hover:to-orange-900/70' : 'hover:from-amber-100 hover:to-orange-100',
      icon: isDark ? 'text-amber-400' : 'text-amber-600',
      border: isDark ? 'border-amber-800' : 'border-amber-200',
    },
  };
  
  const color = colors[accentColor];
  const theme = {
    text: isDark ? 'text-gray-100' : 'text-gray-900',
    textMuted: isDark ? 'text-gray-400' : 'text-gray-500',
    border: isDark ? 'border-gray-700' : 'border-gray-200',
    bg: isDark ? 'bg-gray-800/50' : 'bg-gray-50',
  };

  return (
    <div className={`rounded-lg overflow-hidden border ${color.border}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-3 py-2 flex items-center justify-between bg-gradient-to-r ${color.gradient} ${color.hover} transition-colors`}
      >
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${color.icon}`} />
          <span className={`text-sm font-medium ${theme.text}`}>{title}</span>
        </div>
        {isOpen ? (
          <ChevronUp className={`w-4 h-4 ${theme.textMuted}`} />
        ) : (
          <ChevronDown className={`w-4 h-4 ${theme.textMuted}`} />
        )}
      </button>
      
      {isOpen && (
        <div className={`p-3 ${theme.bg} border-t ${theme.border}`}>
          {children}
        </div>
      )}
    </div>
  );
});

// Info Item Component
const InfoItem = ({ label, formula, isDark }) => {
  const theme = {
    text: isDark ? 'text-gray-300' : 'text-gray-700',
    bg: isDark ? 'bg-gray-700/50' : 'bg-white',
    border: isDark ? 'border-gray-600' : 'border-gray-200',
  };
  
  return (
    <div className={`${theme.bg} rounded-lg p-2 border ${theme.border}`}>
      <p className={`text-xs ${theme.text} mb-1`}>{label}</p>
      {formula && (
        <div className="text-sm font-mono overflow-x-auto">
          <InlineMath math={formula} />
        </div>
      )}
    </div>
  );
};

// Main Theory Panel Component
const TheoryPanel = memo(({ translations, language, isDark = false, currentPhase }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const t = translations;
  const isDE = language === 'de';

  const theme = {
    card: isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200',
    text: isDark ? 'text-gray-100' : 'text-gray-900',
    textMuted: isDark ? 'text-gray-400' : 'text-gray-500',
    textSubtle: isDark ? 'text-gray-500' : 'text-gray-600',
    border: isDark ? 'border-gray-700' : 'border-gray-200',
    header: isDark 
      ? 'from-indigo-900/50 to-purple-900/50 hover:from-indigo-900/70 hover:to-purple-900/70'
      : 'from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100',
    iconColor: isDark ? 'text-indigo-400' : 'text-indigo-600',
    badge: isDark ? 'text-indigo-400 bg-indigo-900/50' : 'text-indigo-600 bg-indigo-100',
    infoBg: isDark ? 'bg-gray-800' : 'bg-gray-50',
  };

  return (
    <div className={`${theme.card} rounded-xl sm:rounded-2xl border shadow-sm overflow-hidden`}>
      {/* Toggle Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center justify-between bg-gradient-to-r ${theme.header} transition-colors`}
      >
        <div className="flex items-center gap-2">
          <BookOpen className={`w-4 h-4 ${theme.iconColor}`} />
          <span className={`text-xs sm:text-sm font-semibold ${theme.text}`}>
            {isDE ? 'Theoretische Grundlagen' : 'Theoretical Foundations'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs ${theme.badge} px-2 py-0.5 rounded-full hidden sm:inline`}>
            {isDE ? 'GFS-Ergänzung' : 'Extended Theory'}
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
        <div className={`p-3 sm:p-4 border-t ${theme.border} space-y-3`}>
          
          {/* Dirac Notation */}
          <CollapsibleSection 
            title={t.diracTitle || "Dirac-Notation"} 
            icon={BookOpen} 
            isDark={isDark}
            accentColor="blue"
            defaultOpen={currentPhase === 'init'}
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle} mb-2`}>{t.diracExplanation}</p>
              <div className="grid gap-2">
                <InfoItem label={t.ketExplanation} formula="\\ket{\\psi} = \\begin{pmatrix} \\alpha \\\\ \\beta \\end{pmatrix}" isDark={isDark} />
                <InfoItem label={t.braExplanation} formula="\\bra{\\phi} = (\\alpha^* \\quad \\beta^*)" isDark={isDark} />
                <InfoItem label={t.braketExplanation} formula="\\braket{\\phi|\\psi} = \\alpha^*_\\phi \\alpha_\\psi + \\beta^*_\\phi \\beta_\\psi" isDark={isDark} />
                <InfoItem label={t.normalizationRule} formula="|\\alpha|^2 + |\\beta|^2 = 1" isDark={isDark} />
              </div>
              <div className={`mt-2 p-2 ${theme.infoBg} rounded-lg`}>
                <p className={`text-xs ${theme.textMuted}`}>
                  {isDE 
                    ? '📐 Orthogonalität: ⟨0|1⟩ = 0, ⟨0|0⟩ = 1, ⟨1|1⟩ = 1'
                    : '📐 Orthogonality: ⟨0|1⟩ = 0, ⟨0|0⟩ = 1, ⟨1|1⟩ = 1'}
                </p>
              </div>
            </div>
          </CollapsibleSection>

          {/* Jones Vectors / Polarization */}
          <CollapsibleSection 
            title={t.jonesTitle || "Jones-Vektoren"} 
            icon={Waves} 
            isDark={isDark}
            accentColor="purple"
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle} mb-2`}>{t.jonesExplanation}</p>
              <div className="grid grid-cols-2 gap-2">
                <InfoItem label={t.horizontalPol} formula="\\ket{H} = \\ket{0} = \\begin{pmatrix} 1 \\\\ 0 \\end{pmatrix}" isDark={isDark} />
                <InfoItem label={t.verticalPol} formula="\\ket{V} = \\ket{1} = \\begin{pmatrix} 0 \\\\ 1 \\end{pmatrix}" isDark={isDark} />
                <InfoItem label={t.diagonalPol} formula="\\ket{D} = \\frac{1}{\\sqrt{2}}\\begin{pmatrix} 1 \\\\ 1 \\end{pmatrix}" isDark={isDark} />
                <InfoItem label={t.antidiagonalPol} formula="\\ket{A} = \\frac{1}{\\sqrt{2}}\\begin{pmatrix} 1 \\\\ -1 \\end{pmatrix}" isDark={isDark} />
              </div>
              <div className={`mt-2 p-2 ${theme.infoBg} rounded-lg`}>
                <p className={`text-xs ${theme.textMuted}`}>
                  {isDE 
                    ? '💡 Photonische QC: |0⟩ = horizontal, |1⟩ = vertikal polarisiert'
                    : '💡 Photonic QC: |0⟩ = horizontal, |1⟩ = vertical polarization'}
                </p>
              </div>
            </div>
          </CollapsibleSection>

          {/* Tensor Product */}
          <CollapsibleSection 
            title={t.tensorTitle || "Tensorprodukt"} 
            icon={GitBranch} 
            isDark={isDark}
            accentColor="green"
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle} mb-2`}>{t.tensorExplanation}</p>
              <div className={`${theme.infoBg} rounded-lg p-3 overflow-x-auto`}>
                <BlockMath math="\\ket{\\psi_1} \\otimes \\ket{\\psi_2} = (a_1\\ket{0} + b_1\\ket{1}) \\otimes (a_2\\ket{0} + b_2\\ket{1})" />
                <BlockMath math="= a_1 a_2 \\ket{00} + a_1 b_2 \\ket{01} + b_1 a_2 \\ket{10} + b_1 b_2 \\ket{11}" />
              </div>
              <p className={`text-xs ${theme.textSubtle}`}>{t.tensorDimension}</p>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {['00', '01', '10', '11'].map(state => (
                  <div key={state} className={`text-center p-1.5 rounded ${theme.infoBg} font-mono text-xs`}>
                    |{state}⟩
                  </div>
                ))}
              </div>
            </div>
          </CollapsibleSection>

          {/* Bell States */}
          <CollapsibleSection 
            title={t.bellTitle || "Bell-Zustände"} 
            icon={Atom} 
            isDark={isDark}
            accentColor="purple"
            defaultOpen={currentPhase === 'marking' || currentPhase === 'amplification'}
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle} mb-2`}>{t.bellExplanation}</p>
              <div className="grid gap-2">
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <BlockMath math="\\ket{\\Phi^+} = \\frac{1}{\\sqrt{2}}(\\ket{00} + \\ket{11})" />
                  <p className={`text-xs ${theme.textMuted} text-center mt-1`}>{t.bellPhiPlus?.split('—')[1]}</p>
                </div>
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <BlockMath math="\\ket{\\Phi^-} = \\frac{1}{\\sqrt{2}}(\\ket{00} - \\ket{11})" />
                  <p className={`text-xs ${theme.textMuted} text-center mt-1`}>{t.bellPhiMinus?.split('—')[1]}</p>
                </div>
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <BlockMath math="\\ket{\\Psi^+} = \\frac{1}{\\sqrt{2}}(\\ket{01} + \\ket{10})" />
                  <p className={`text-xs ${theme.textMuted} text-center mt-1`}>{t.bellPsiPlus?.split('—')[1]}</p>
                </div>
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <BlockMath math="\\ket{\\Psi^-} = \\frac{1}{\\sqrt{2}}(\\ket{01} - \\ket{10})" />
                  <p className={`text-xs ${theme.textMuted} text-center mt-1`}>{t.bellPsiMinus?.split('—')[1]}</p>
                </div>
              </div>
              <div className={`mt-2 p-2 ${isDark ? 'bg-amber-900/30 border-amber-700' : 'bg-amber-50 border-amber-200'} border rounded-lg`}>
                <p className={`text-xs ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                  ⚡ {t.bellNonlocal}
                </p>
              </div>
            </div>
          </CollapsibleSection>

          {/* Phase & Interference */}
          <CollapsibleSection 
            title={t.phaseTitle || "Phasenverschiebung"} 
            icon={Zap} 
            isDark={isDark}
            accentColor="amber"
            defaultOpen={currentPhase === 'marking'}
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle} mb-2`}>{t.phaseExplanation}</p>
              <div className={`${theme.infoBg} rounded-lg p-3 overflow-x-auto`}>
                <BlockMath math="\\ket{\\psi} = \\alpha\\ket{0} + e^{i\\phi}\\beta\\ket{1}" />
              </div>
              <div className="grid gap-2 mt-2">
                <div className={`p-2 ${isDark ? 'bg-green-900/30 border-green-700' : 'bg-green-50 border-green-200'} border rounded-lg`}>
                  <p className={`text-xs ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                    ✓ {t.constructiveInterference}
                  </p>
                </div>
                <div className={`p-2 ${isDark ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200'} border rounded-lg`}>
                  <p className={`text-xs ${isDark ? 'text-red-300' : 'text-red-700'}`}>
                    ✗ {t.destructiveInterference}
                  </p>
                </div>
              </div>
              <div className={`${theme.infoBg} rounded-lg p-3 mt-2 overflow-x-auto`}>
                <p className={`text-xs ${theme.textMuted} mb-1`}>{t.eulerFormula?.split('—')[0]}</p>
                <BlockMath math="e^{i\\phi} = \\cos(\\phi) + i\\sin(\\phi)" />
              </div>
              <p className={`text-xs ${theme.textSubtle} mt-2`}>
                🎯 {t.phaseGrover}
              </p>
            </div>
          </CollapsibleSection>

          {/* Pauli Gates */}
          <CollapsibleSection 
            title={t.pauliGatesTitle || "Pauli-Gatter"} 
            icon={Target} 
            isDark={isDark}
            accentColor="blue"
          >
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <p className={`text-xs font-bold ${theme.text} mb-1`}>I (Identität)</p>
                  <BlockMath math="I = \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}" />
                </div>
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <p className={`text-xs font-bold ${theme.text} mb-1`}>X (NOT)</p>
                  <BlockMath math="X = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}" />
                </div>
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <p className={`text-xs font-bold ${theme.text} mb-1`}>Y</p>
                  <BlockMath math="Y = \\begin{pmatrix} 0 & -i \\\\ i & 0 \\end{pmatrix}" />
                </div>
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <p className={`text-xs font-bold ${theme.text} mb-1`}>Z (Phase)</p>
                  <BlockMath math="Z = \\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix}" />
                </div>
              </div>
              <div className={`mt-2 p-2 ${theme.infoBg} rounded-lg`}>
                <p className={`text-xs ${theme.textMuted}`}>
                  {isDE 
                    ? '📐 Alle Pauli-Matrizen sind selbst-invers: X² = Y² = Z² = I'
                    : '📐 All Pauli matrices are self-inverse: X² = Y² = Z² = I'}
                </p>
              </div>
            </div>
          </CollapsibleSection>

          {/* Hadamard Gate */}
          <CollapsibleSection 
            title={t.hadamardTitle || "Hadamard-Gatter"} 
            icon={Waves} 
            isDark={isDark}
            accentColor="green"
            defaultOpen={currentPhase === 'superposition'}
          >
            <div className="space-y-2">
              <div className={`${theme.infoBg} rounded-lg p-3 overflow-x-auto`}>
                <BlockMath math="H = \\frac{1}{\\sqrt{2}}\\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}" />
              </div>
              <div className="grid gap-2 mt-2">
                <InfoItem 
                  label={t.hadamardAction} 
                  formula="H\\ket{0} = \\ket{+}, \\quad H\\ket{1} = \\ket{-}" 
                  isDark={isDark} 
                />
                <InfoItem 
                  label={t.hadamardSelfInverse} 
                  formula="H^2 = I" 
                  isDark={isDark} 
                />
              </div>
              <p className={`text-xs ${theme.textSubtle} mt-2`}>
                🔄 {t.hadamardBloch}
              </p>
            </div>
          </CollapsibleSection>

          {/* Bloch Sphere Details */}
          <CollapsibleSection 
            title={t.blochDetails || "Bloch-Kugel Details"} 
            icon={Atom} 
            isDark={isDark}
            accentColor="amber"
          >
            <div className="space-y-2">
              <div className={`${theme.infoBg} rounded-lg p-3 overflow-x-auto`}>
                <BlockMath math="\\ket{\\psi} = \\cos\\left(\\frac{\\theta}{2}\\right)\\ket{0} + e^{i\\phi}\\sin\\left(\\frac{\\theta}{2}\\right)\\ket{1}" />
              </div>
              <div className="grid gap-2 mt-2">
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <p className={`text-xs ${theme.text}`}><strong>θ (Theta):</strong> {t.blochTheta?.split('—')[1]}</p>
                </div>
                <div className={`${theme.infoBg} rounded-lg p-2`}>
                  <p className={`text-xs ${theme.text}`}><strong>φ (Phi):</strong> {t.blochPhi?.split('—')[1]}</p>
                </div>
              </div>
              <div className={`mt-2 p-2 ${isDark ? 'bg-blue-900/30 border-blue-700' : 'bg-blue-50 border-blue-200'} border rounded-lg`}>
                <p className={`text-xs ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                  🌐 {t.blochGates}
                </p>
              </div>
            </div>
          </CollapsibleSection>

          {/* Coherence */}
          <CollapsibleSection 
            title={t.coherenceTitle || "Kohärenz"} 
            icon={Zap} 
            isDark={isDark}
            accentColor="green"
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle}`}>{t.coherenceExplanation}</p>
              <p className={`text-xs ${theme.textSubtle}`}>{t.decoherenceExplanation}</p>
              <div className={`mt-2 p-2 ${isDark ? 'bg-green-900/30 border-green-700' : 'bg-green-50 border-green-200'} border rounded-lg`}>
                <p className={`text-xs ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                  ✨ {t.photonAdvantage}
                </p>
              </div>
              <div className={`${theme.infoBg} rounded-lg p-2 mt-2`}>
                <p className={`text-xs font-medium ${theme.text} mb-1`}>
                  {isDE ? 'Typische Kohärenzzeiten:' : 'Typical coherence times:'}
                </p>
                <ul className={`text-xs ${theme.textMuted} space-y-0.5`}>
                  <li>• {isDE ? 'Supraleitend:' : 'Superconducting:'} ~100 µs</li>
                  <li>• {isDE ? 'Ionenfallen:' : 'Ion traps:'} ~10 s</li>
                  <li>• {isDE ? 'Photonen:' : 'Photons:'} ms - s ⭐</li>
                </ul>
              </div>
            </div>
          </CollapsibleSection>

        </div>
      )}
    </div>
  );
});

export default TheoryPanel;
