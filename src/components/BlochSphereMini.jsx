import React, { useRef, useMemo, memo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Text } from '@react-three/drei';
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
          ⚡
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
      ? (isDark ? 'bg-amber-900/30 border-amber-700' : 'bg-amber-50 border-amber-200')
      : (isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'),
    header: isEntangled
      ? (isDark ? 'bg-amber-900/50 border-amber-700' : 'bg-amber-100 border-amber-200')
      : (isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100'),
    headerText: isDark ? 'text-gray-200' : 'text-gray-700',
    stateText: isEntangled ? (isDark ? 'text-amber-400' : 'text-amber-600') : 'text-blue-500',
    entangledBg: isDark ? 'from-amber-900/30 to-amber-900/50' : 'from-amber-50 to-amber-100',
    entangledText: isDark ? 'text-amber-400' : 'text-amber-700',
    footer: isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100',
    footerText: isDark ? 'text-gray-400' : 'text-gray-500',
  };

  return (
    <div className={`rounded-xl border overflow-hidden ${theme.card}`}>
      {/* Header */}
      <div className={`px-2 sm:px-3 py-1 sm:py-1.5 border-b ${theme.header}`}>
        <div className="flex items-center justify-between">
          <span className={`text-xs font-semibold ${theme.headerText}`}>
            q{qubitIndex}
          </span>
          <span className={`text-xs font-mono ${theme.stateText}`}>
            {getStateLabel()}
          </span>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="h-24 sm:h-32 relative">
        {isEntangled ? (
          <div className={`absolute inset-0 flex items-center justify-center bg-gradient-to-b ${theme.entangledBg}`}>
            <div className="text-center px-2">
              <div className="text-xl sm:text-2xl mb-1">⚡</div>
              <p className={`text-xs ${theme.entangledText} leading-tight`}>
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
        <div className={`px-2 py-1 border-t ${theme.footer}`}>
          <div className={`flex justify-between text-xs ${theme.footerText} font-mono`}>
            <span>θ={((theta / Math.PI) * 180).toFixed(0)}°</span>
            <span>φ={((phi / Math.PI) * 180).toFixed(0)}°</span>
          </div>
        </div>
      )}
    </div>
  );
});

export default BlochSphereMini;
