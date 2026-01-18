import React, { useState, memo } from 'react';
import { ChevronDown, ChevronUp, BookOpen, Atom, Zap, Waves, GitBranch, Target, HelpCircle } from 'lucide-react';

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
      icon: isDark ? 'text-amber-300' : 'text-amber-700',
      border: isDark ? 'border-amber-700/60' : 'border-amber-200',
    },
  };
  
  const color = colors[accentColor];
  const theme = {
    text: isDark ? 'text-white' : 'text-gray-900',
    textMuted: isDark ? 'text-slate-300' : 'text-gray-600',
    border: isDark ? 'border-slate-700/60' : 'border-gray-200/80',
    bg: isDark ? 'bg-slate-800/90' : 'bg-gray-50',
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

// Simple Info Card
const InfoCard = ({ children, isDark, variant = 'default' }) => {
  const variants = {
    default: isDark ? 'bg-gray-700/50 border-gray-600' : 'bg-white border-gray-200',
    highlight: isDark ? 'bg-blue-900/30 border-blue-700' : 'bg-blue-50 border-blue-200',
    success: isDark ? 'bg-green-900/30 border-green-700' : 'bg-green-50 border-green-200',
    warning: isDark ? 'bg-amber-900/30 border-amber-700' : 'bg-amber-50 border-amber-200',
  };
  
  return (
    <div className={`${variants[variant]} rounded-lg p-2 border`}>
      {children}
    </div>
  );
};

// Main Theory Panel Component
const TheoryPanel = memo(({ translations, language, isDark = false, currentPhase }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const t = translations;
  const isDE = language === 'de';

  const theme = {
    card: isDark ? 'bg-slate-900/90 border-slate-700/60 backdrop-blur-sm' : 'bg-white/95 border-gray-200/90 backdrop-blur-sm',
    text: isDark ? 'text-white' : 'text-gray-900',
    textMuted: isDark ? 'text-slate-300' : 'text-gray-600',
    textSubtle: isDark ? 'text-slate-400' : 'text-gray-700',
    border: isDark ? 'border-slate-700/60' : 'border-gray-200/80',
    header: isDark 
      ? 'from-indigo-900/60 to-purple-900/60 hover:from-indigo-900/80 hover:to-purple-900/80'
      : 'from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100',
    iconColor: isDark ? 'text-indigo-300' : 'text-indigo-600',
    badge: isDark ? 'text-indigo-300 bg-indigo-900/60' : 'text-indigo-700 bg-indigo-100',
    infoBg: isDark ? 'bg-slate-800/90' : 'bg-gray-50',
  };

  return (
    <div className={`${theme.card} rounded-2xl sm:rounded-3xl border shadow-lg overflow-hidden animate-fade-in`} style={{ animationDelay: '350ms' }}>
      {/* Toggle Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full px-4 sm:px-5 py-3 sm:py-4 flex items-center justify-between bg-gradient-to-r ${theme.header} transition-all duration-300`}
      >
        <div className="flex items-center gap-2.5">
          <BookOpen className={`w-4 h-4 sm:w-5 sm:h-5 ${theme.iconColor}`} />
          <span className={`text-sm sm:text-base font-semibold ${theme.text} tracking-tight`}>
            {isDE ? 'Theorie einfach erklärt' : 'Theory explained simply'}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className={`text-xs sm:text-sm ${theme.badge} px-2.5 py-1 rounded-full hidden sm:inline font-medium`}>
            {isDE ? 'Für Einsteiger' : 'For beginners'}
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
          
          {/* Was ist Grover - Immer oben */}
          <InfoCard isDark={isDark} variant="highlight">
            <h4 className={`text-sm font-semibold ${theme.text} mb-2`}>
              {t.groverIntro || (isDE ? 'Was macht dieser Algorithmus?' : 'What does this algorithm do?')}
            </h4>
            <p className={`text-xs ${theme.textSubtle} mb-2`}>
              {t.groverExplanation}
            </p>
            <p className={`text-xs ${theme.textSubtle}`}>
              {t.groverHowItWorks}
            </p>
          </InfoCard>

          {/* Schreibweise */}
          <CollapsibleSection 
            title={t.diracTitle || "Die Schreibweise"} 
            icon={BookOpen} 
            isDark={isDark}
            accentColor="blue"
            defaultOpen={currentPhase === 'init'}
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle}`}>{t.diracExplanation}</p>
              <div className="grid gap-2 mt-2">
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}>{t.ketExplanation}</p>
                </InfoCard>
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}>{t.braExplanation}</p>
                </InfoCard>
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}>{t.braketExplanation}</p>
                </InfoCard>
              </div>
              <InfoCard isDark={isDark} variant="success">
                <p className={`text-xs ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                  {t.normalizationRule}
                </p>
              </InfoCard>
            </div>
          </CollapsibleSection>

          {/* Polarisation */}
          <CollapsibleSection 
            title={t.jonesTitle || "Polarisation als Qubit"} 
            icon={Waves} 
            isDark={isDark}
            accentColor="purple"
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle}`}>{t.jonesExplanation}</p>
              <div className="grid gap-2 mt-2">
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}>{t.horizontalPol}</p>
                </InfoCard>
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}>{t.verticalPol}</p>
                </InfoCard>
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}>{t.diagonalPol}</p>
                </InfoCard>
              </div>
            </div>
          </CollapsibleSection>

          {/* Mehrere Qubits */}
          <CollapsibleSection 
            title={t.tensorTitle || "Mehrere Qubits"} 
            icon={GitBranch} 
            isDark={isDark}
            accentColor="green"
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle}`}>{t.tensorExplanation}</p>
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.tensorExample}</p>
              </InfoCard>
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.tensorDimension}</p>
              </InfoCard>
            </div>
          </CollapsibleSection>

          {/* Verschränkung */}
          <CollapsibleSection 
            title={t.bellTitle || "Verschränkung"} 
            icon={Atom} 
            isDark={isDark}
            accentColor="purple"
            defaultOpen={currentPhase === 'marking' || currentPhase === 'amplification'}
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle}`}>{t.bellExplanation}</p>
              <div className="grid gap-2 mt-2">
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}>{t.bellPhiPlus}</p>
                </InfoCard>
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}>{t.bellPsiPlus}</p>
                </InfoCard>
              </div>
              <InfoCard isDark={isDark} variant="warning">
                <p className={`text-xs ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                  {t.bellNonlocal}
                </p>
              </InfoCard>
            </div>
          </CollapsibleSection>

          {/* Wellen und Interferenz */}
          <CollapsibleSection 
            title={t.phaseTitle || "Wellen"} 
            icon={Zap} 
            isDark={isDark}
            accentColor="amber"
            defaultOpen={currentPhase === 'marking'}
          >
            <div className="space-y-2">
              <p className={`text-xs ${theme.textSubtle}`}>{t.phaseExplanation}</p>
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.phaseFormula}</p>
              </InfoCard>
              <div className="grid grid-cols-2 gap-2">
                <InfoCard isDark={isDark} variant="success">
                  <p className={`text-xs ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                    {t.constructiveInterference}
                  </p>
                </InfoCard>
                <InfoCard isDark={isDark} variant="warning">
                  <p className={`text-xs ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                    {t.destructiveInterference}
                  </p>
                </InfoCard>
              </div>
              <InfoCard isDark={isDark} variant="highlight">
                <p className={`text-xs ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                  {t.phaseGrover}
                </p>
              </InfoCard>
            </div>
          </CollapsibleSection>

          {/* Gatter */}
          <CollapsibleSection 
            title={t.pauliGatesTitle || "Operationen"} 
            icon={Target} 
            isDark={isDark}
            accentColor="blue"
          >
            <div className="space-y-2">
              <div className="grid gap-2">
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}><strong>I:</strong> {t.pauliIdentity?.split(':')[1]}</p>
                </InfoCard>
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}><strong>X:</strong> {t.pauliXDetail?.split(':')[1]}</p>
                </InfoCard>
                <InfoCard isDark={isDark}>
                  <p className={`text-xs ${theme.text}`}><strong>Z:</strong> {t.pauliZDetail?.split(':')[1]}</p>
                </InfoCard>
              </div>
            </div>
          </CollapsibleSection>

          {/* Hadamard */}
          <CollapsibleSection 
            title={t.hadamardTitle || "Hadamard"} 
            icon={Waves} 
            isDark={isDark}
            accentColor="green"
            defaultOpen={currentPhase === 'superposition'}
          >
            <div className="space-y-2">
              <InfoCard isDark={isDark} variant="highlight">
                <p className={`text-xs ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                  {t.hadamardMatrix}
                </p>
              </InfoCard>
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.hadamardAction}</p>
              </InfoCard>
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.hadamardSelfInverse}</p>
              </InfoCard>
            </div>
          </CollapsibleSection>

          {/* Bloch-Kugel */}
          <CollapsibleSection 
            title={t.blochDetails || "Bloch-Kugel"} 
            icon={Atom} 
            isDark={isDark}
            accentColor="amber"
          >
            <div className="space-y-2">
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.blochParametrization}</p>
              </InfoCard>
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.blochTheta}</p>
              </InfoCard>
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.blochPhi}</p>
              </InfoCard>
              <InfoCard isDark={isDark} variant="highlight">
                <p className={`text-xs ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                  {t.blochGates}
                </p>
              </InfoCard>
            </div>
          </CollapsibleSection>

          {/* Kohärenz */}
          <CollapsibleSection 
            title={t.coherenceTitle || "Kohärenz"} 
            icon={HelpCircle} 
            isDark={isDark}
            accentColor="green"
          >
            <div className="space-y-2">
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.coherenceExplanation}</p>
              </InfoCard>
              <InfoCard isDark={isDark}>
                <p className={`text-xs ${theme.text}`}>{t.decoherenceExplanation}</p>
              </InfoCard>
              <InfoCard isDark={isDark} variant="success">
                <p className={`text-xs ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                  {t.photonAdvantage}
                </p>
              </InfoCard>
            </div>
          </CollapsibleSection>

        </div>
      )}
    </div>
  );
});

export default TheoryPanel;
