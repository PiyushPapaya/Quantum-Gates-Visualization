import React, { useRef, useMemo, memo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Text } from '@react-three/drei';
import { Zap } from 'lucide-react';
import * as THREE from 'three';

// Optimized Bloch Sphere Scene for algorithm visualization
const BlochScene = memo(({ theta, phi, isEntangled, qubitLabel }) => {
  const arrowRef = useRef();
  
  // State vector position
  const stateVector = useMemo(() => {
    if (isEntangled) return [0, 0, 0];
    const x = Math.sin(theta) * Math.cos(phi);
    const y = Math.sin(theta) * Math.sin(phi);
    const z = Math.cos(theta);
    return [x, z, y];
  }, [theta, phi, isEntangled]);

  // Wireframe circle points
  const circlePoints = useMemo(() => {
    const points = [];
    for (let i = 0; i <= 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)));
    }
    return points;
  }, []);

  const circlePointsXZ = useMemo(() => {
    const points = [];
    for (let i = 0; i <= 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0));
    }
    return points;
  }, []);

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={0.6} />

      {/* Sphere */}
      <mesh>
        <sphereGeometry args={[1, 24, 24]} />
        <meshPhysicalMaterial
          color={isEntangled ? "#94a3b8" : "#60a5fa"}
          transparent
          opacity={isEntangled ? 0.1 : 0.15}
          roughness={0.3}
        />
      </mesh>

      {/* Wireframe circles */}
      <Line points={circlePoints} color="#94a3b8" lineWidth={1} />
      <Line points={circlePointsXZ} color="#94a3b8" lineWidth={1} />

      {/* Z-axis */}
      <Line points={[[0, -1.2, 0], [0, 1.2, 0]]} color="#64748b" lineWidth={1.5} />

      {/* Labels */}
      <Text position={[0, 1.35, 0]} fontSize={0.18} color="#3b82f6" anchorX="center">
        |0⟩
      </Text>
      <Text position={[0, -1.35, 0]} fontSize={0.18} color="#ec4899" anchorX="center">
        |1⟩
      </Text>

      {/* State vector (only if not entangled) */}
      {!isEntangled && (
        <>
          <Line
            points={[[0, 0, 0], stateVector]}
            color="#22c55e"
            lineWidth={3}
          />
          <mesh position={stateVector}>
            <sphereGeometry args={[0.1, 12, 12]} />
            <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.3} />
          </mesh>
        </>
      )}

      {/* Entanglement indicator */}
      {isEntangled && (
        <Text position={[0, 0, 0]} fontSize={0.25} color="#f59e0b" anchorX="center">
          E
        </Text>
      )}

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minDistance={3}
        maxDistance={3}
        autoRotate={false}
      />
    </>
  );
});

// Mini Bloch Sphere Component
const BlochSphereMini = memo(({ 
  qubitIndex, 
  theta = 0, 
  phi = 0, 
  isEntangled = false, 
  stepPhase,
  translations,
  isDark = false
}) => {
  const t = translations;
  
  // Determine state label
  const getStateLabel = () => {
    if (isEntangled) return t.entangled || 'Verschränkt';
    if (theta === 0) return '|0⟩';
    if (Math.abs(theta - Math.PI) < 0.1) return '|1⟩';
    if (Math.abs(theta - Math.PI / 2) < 0.1) return '|+⟩';
    return 'ψ';
  };

  // Theme classes
  const theme = {
    card: isEntangled 
      ? (isDark ? 'bg-amber-900/40 border-amber-700/60' : 'bg-amber-50 border-amber-200')
      : (isDark ? 'bg-slate-800/90 border-slate-700/60' : 'bg-white/95 border-gray-200/90'),
    header: isEntangled
      ? (isDark ? 'bg-amber-900/60 border-amber-700/60' : 'bg-amber-100 border-amber-200')
      : (isDark ? 'bg-slate-800/90 border-slate-700/60' : 'bg-gray-50 border-gray-100'),
    headerText: isDark ? 'text-white' : 'text-gray-800',
    stateText: isEntangled ? (isDark ? 'text-amber-300' : 'text-amber-700') : 'text-blue-500',
    entangledBg: isDark ? 'from-amber-900/40 to-amber-900/60' : 'from-amber-50 to-amber-100',
    entangledText: isDark ? 'text-amber-300' : 'text-amber-800',
    footer: isDark ? 'bg-slate-800/90 border-slate-700/60' : 'bg-gray-50 border-gray-100',
    footerText: isDark ? 'text-slate-300' : 'text-gray-600',
  };

  return (
    <div className={`rounded-2xl border overflow-hidden ${theme.card} transition-all duration-300 hover:scale-[1.02] shadow-md`}>
      {/* Header */}
      <div className={`px-3 sm:px-4 py-2 sm:py-2.5 border-b ${theme.header}`}>
        <div className="flex items-center justify-between">
          <span className={`text-sm font-semibold ${theme.headerText}`}>
            q{qubitIndex}
          </span>
          <span className={`text-sm font-mono font-semibold ${theme.stateText}`}>
            {getStateLabel()}
          </span>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="h-28 sm:h-36 relative">
        {isEntangled ? (
          <div className={`absolute inset-0 flex items-center justify-center bg-gradient-to-b ${theme.entangledBg}`}>
            <div className="text-center px-3">
              <Zap className="w-8 h-8 sm:w-10 sm:h-10 text-amber-500 mx-auto mb-2" />
              <p className={`text-xs sm:text-sm ${theme.entangledText} leading-tight font-medium`}>
                {t.entangledHint || 'Verschränkt'}
              </p>
            </div>
          </div>
        ) : (
          <Canvas camera={{ position: [2, 1.5, 2], fov: 40 }}>
            <BlochScene 
              theta={theta} 
              phi={phi} 
              isEntangled={isEntangled}
              qubitLabel={`q${qubitIndex}`}
            />
          </Canvas>
        )}
      </div>

      {/* Footer with angles */}
      {!isEntangled && (
        <div className={`px-3 py-2 border-t ${theme.footer}`}>
          <div className={`flex justify-between text-xs sm:text-sm ${theme.footerText} font-mono`}>
            <span>θ={((theta / Math.PI) * 180).toFixed(0)}°</span>
            <span>φ={((phi / Math.PI) * 180).toFixed(0)}°</span>
          </div>
        </div>
      )}
    </div>
  );
});

export default BlochSphereMini;
