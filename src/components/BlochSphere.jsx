import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Text } from '@react-three/drei';
import * as THREE from 'three';

// Bloch Sphere 3D Component
const BlochSphereScene = ({ theta, phi, isAnimating }) => {
  const arrowRef = useRef();
  const targetTheta = useRef(theta);
  const targetPhi = useRef(phi);
  const currentTheta = useRef(theta);
  const currentPhi = useRef(phi);

  useEffect(() => {
    targetTheta.current = theta;
    targetPhi.current = phi;
  }, [theta, phi]);

  useFrame(() => {
    if (isAnimating) {
      // Smooth interpolation
      currentTheta.current += (targetTheta.current - currentTheta.current) * 0.08;
      currentPhi.current += (targetPhi.current - currentPhi.current) * 0.08;
    } else {
      currentTheta.current = theta;
      currentPhi.current = phi;
    }

    if (arrowRef.current) {
      const t = currentTheta.current;
      const p = currentPhi.current;
      const x = Math.sin(t) * Math.cos(p);
      const y = Math.sin(t) * Math.sin(p);
      const z = Math.cos(t);
      
      // Arrow direction
      arrowRef.current.setDirection(new THREE.Vector3(x, z, y).normalize());
    }
  });

  // State vector position
  const stateVector = useMemo(() => {
    const t = theta;
    const p = phi;
    const x = Math.sin(t) * Math.cos(p);
    const y = Math.sin(t) * Math.sin(p);
    const z = Math.cos(t);
    return [x, z, y];
  }, [theta, phi]);

  // Wireframe circles for sphere
  const circlePoints = (axis, segments = 64) => {
    const points = [];
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      if (axis === 'xy') {
        points.push(new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)));
      } else if (axis === 'xz') {
        points.push(new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0));
      } else if (axis === 'yz') {
        points.push(new THREE.Vector3(0, Math.sin(angle), Math.cos(angle)));
      }
    }
    return points;
  };

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={0.8} />

      {/* Transparent Sphere */}
      <mesh>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial
          color="#4a90d9"
          transparent
          opacity={0.15}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>

      {/* Wireframe Circles */}
      <Line points={circlePoints('xy')} color="#64748b" lineWidth={1} />
      <Line points={circlePoints('xz')} color="#64748b" lineWidth={1} />
      <Line points={circlePoints('yz')} color="#64748b" lineWidth={1} />

      {/* Axes */}
      <Line points={[[0, -1.3, 0], [0, 1.3, 0]]} color="#94a3b8" lineWidth={2} />
      <Line points={[[-1.3, 0, 0], [1.3, 0, 0]]} color="#94a3b8" lineWidth={1} />
      <Line points={[[0, 0, -1.3], [0, 0, 1.3]]} color="#94a3b8" lineWidth={1} />

      {/* Axis Labels - Alle 6 Hauptzustände */}
      {/* Z-Achse: |0⟩ und |1⟩ */}
      <Text position={[0, 1.5, 0]} fontSize={0.18} color="#60a5fa" anchorX="center">
        |0⟩
      </Text>
      <Text position={[0, -1.5, 0]} fontSize={0.18} color="#f472b6" anchorX="center">
        |1⟩
      </Text>
      
      {/* X-Achse: |+⟩ = |0⟩+|1⟩ und |−⟩ = |0⟩−|1⟩ */}
      <Text position={[1.5, 0, 0]} fontSize={0.14} color="#10b981" anchorX="center">
        |+⟩
      </Text>
      <Text position={[1.5, -0.25, 0]} fontSize={0.09} color="#6ee7b7" anchorX="center">
        (|0⟩+|1⟩)
      </Text>
      <Text position={[-1.5, 0, 0]} fontSize={0.14} color="#f59e0b" anchorX="center">
        |−⟩
      </Text>
      <Text position={[-1.5, -0.25, 0]} fontSize={0.09} color="#fcd34d" anchorX="center">
        (|0⟩−|1⟩)
      </Text>
      
      {/* Y-Achse: |+i⟩ = |0⟩+i|1⟩ und |−i⟩ = |0⟩−i|1⟩ */}
      <Text position={[0, 0, 1.5]} fontSize={0.14} color="#8b5cf6" anchorX="center">
        |+i⟩
      </Text>
      <Text position={[0, -0.25, 1.5]} fontSize={0.09} color="#c4b5fd" anchorX="center">
        (|0⟩+i|1⟩)
      </Text>
      <Text position={[0, 0, -1.5]} fontSize={0.14} color="#ec4899" anchorX="center">
        |−i⟩
      </Text>
      <Text position={[0, -0.25, -1.5]} fontSize={0.09} color="#f9a8d4" anchorX="center">
        (|0⟩−i|1⟩)
      </Text>

      {/* State Vector Arrow */}
      <arrowHelper
        ref={arrowRef}
        args={[
          new THREE.Vector3(...stateVector).normalize(),
          new THREE.Vector3(0, 0, 0),
          1.1,
          '#22c55e',
          0.15,
          0.08
        ]}
      />

      {/* State Vector Line */}
      <Line
        points={[[0, 0, 0], stateVector]}
        color="#22c55e"
        lineWidth={3}
      />

      {/* State Point */}
      <mesh position={stateVector}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.5} />
      </mesh>

      {/* Camera Controls */}
      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={2}
        maxDistance={6}
        autoRotate={false}
      />
    </>
  );
};

// Main Bloch Sphere Component with Controls
const BlochSphere = ({ translations, language }) => {
  const [theta, setTheta] = useState(0); // |0⟩ state
  const [phi, setPhi] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentState, setCurrentState] = useState('|0⟩');
  const [gateHistory, setGateHistory] = useState([]);

  const t = translations;

  const applyGate = (gate) => {
    setIsAnimating(true);
    setGateHistory(prev => [...prev, gate]);

    setTimeout(() => {
      if (gate === 'H') {
        // Hadamard: |0⟩ → |+⟩, |1⟩ → |-⟩, |+⟩ → |0⟩, |-⟩ → |1⟩
        if (Math.abs(theta) < 0.1) {
          // |0⟩ → |+⟩
          setTheta(Math.PI / 2);
          setPhi(0);
          setCurrentState('|+⟩');
        } else if (Math.abs(theta - Math.PI) < 0.1) {
          // |1⟩ → |-⟩
          setTheta(Math.PI / 2);
          setPhi(Math.PI);
          setCurrentState('|-⟩');
        } else if (Math.abs(theta - Math.PI / 2) < 0.1 && Math.abs(phi) < 0.1) {
          // |+⟩ → |0⟩
          setTheta(0);
          setPhi(0);
          setCurrentState('|0⟩');
        } else if (Math.abs(theta - Math.PI / 2) < 0.1 && Math.abs(phi - Math.PI) < 0.1) {
          // |-⟩ → |1⟩
          setTheta(Math.PI);
          setPhi(0);
          setCurrentState('|1⟩');
        } else {
          // General case - rotate around Y+Z axis
          setTheta(prev => Math.PI / 2 - prev + Math.PI / 2);
          setCurrentState('ψ');
        }
      } else if (gate === 'X') {
        // Pauli-X: Flip |0⟩ ↔ |1⟩ (180° around X-axis)
        setTheta(prev => Math.PI - prev);
        if (Math.abs(theta) < 0.1) {
          setCurrentState('|1⟩');
        } else if (Math.abs(theta - Math.PI) < 0.1) {
          setCurrentState('|0⟩');
        } else {
          setCurrentState('ψ');
        }
      } else if (gate === 'Y') {
        // Pauli-Y: 180° rotation around Y-axis
        // |0⟩ → i|1⟩, |1⟩ → -i|0⟩
        setTheta(prev => Math.PI - prev);
        setPhi(prev => prev + Math.PI / 2);
        if (Math.abs(theta) < 0.1) {
          setCurrentState('|1⟩');
        } else if (Math.abs(theta - Math.PI) < 0.1) {
          setCurrentState('|0⟩');
        } else if (Math.abs(theta - Math.PI / 2) < 0.1) {
          // Am Äquator
          if (Math.abs(phi) < 0.1) {
            setCurrentState('|+i⟩');
          } else if (Math.abs(phi - Math.PI / 2) < 0.1) {
            setCurrentState('|−⟩');
          } else if (Math.abs(phi - Math.PI) < 0.1) {
            setCurrentState('|−i⟩');
          } else {
            setCurrentState('|+⟩');
          }
        } else {
          setCurrentState('ψ');
        }
      } else if (gate === 'S') {
        // S-Gate: 90° rotation around Z-axis (Phase Gate)
        // Adds i to |1⟩ component
        setPhi(prev => prev + Math.PI / 2);
        if (Math.abs(theta - Math.PI / 2) < 0.1) {
          if (Math.abs(phi) < 0.1) {
            setCurrentState('|+i⟩');
          } else if (Math.abs(phi - Math.PI / 2) < 0.1) {
            setCurrentState('|−⟩');
          } else if (Math.abs(phi - Math.PI) < 0.1) {
            setCurrentState('|−i⟩');
          } else {
            setCurrentState('|+⟩');
          }
        } else if (Math.abs(theta) < 0.1 || Math.abs(theta - Math.PI) < 0.1) {
          // |0⟩ and |1⟩ unchanged
        } else {
          setCurrentState('ψ');
        }
      } else if (gate === 'Z') {
        // Pauli-Z: Phase flip (180° around Z-axis)
        setPhi(prev => prev + Math.PI);
        if (Math.abs(theta - Math.PI / 2) < 0.1) {
          if (Math.abs(phi) < 0.1) {
            setCurrentState('|-⟩');
          } else {
            setCurrentState('|+⟩');
          }
        }
      }
      
      setTimeout(() => setIsAnimating(false), 500);
    }, 50);
  };

  const reset = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setTheta(0);
      setPhi(0);
      setCurrentState('|0⟩');
      setGateHistory([]);
      setTimeout(() => setIsAnimating(false), 500);
    }, 50);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-900">{t.blochSphere}</h3>
        <p className="text-xs text-gray-500 mt-0.5">{t.blochDescription}</p>
      </div>

      {/* 3D Canvas */}
      <div className="h-64 bg-gradient-to-b from-slate-50 to-white">
        <Canvas camera={{ position: [2.5, 2, 2.5], fov: 45 }}>
          <BlochSphereScene theta={theta} phi={phi} isAnimating={isAnimating} />
        </Canvas>
      </div>

      {/* Current State Display */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500">{t.currentState}:</span>
            <span className="ml-2 font-mono text-lg font-bold text-blue-600">{currentState}</span>
          </div>
          {gateHistory.length > 0 && (
            <div className="flex gap-1">
              {gateHistory.slice(-5).map((g, i) => (
                <span key={i} className="px-2 py-0.5 bg-gray-200 rounded text-xs font-mono">
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Gate Buttons */}
      <div className="px-4 py-3 border-t border-gray-100">
        <div className="grid grid-cols-3 gap-2 mb-2">
          <button
            onClick={() => applyGate('H')}
            disabled={isAnimating}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold rounded-lg transition-colors"
          >
            <span className="text-sm">H</span>
            <span className="block text-xs opacity-75">Hadamard</span>
          </button>
          <button
            onClick={() => applyGate('X')}
            disabled={isAnimating}
            className="px-3 py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-semibold rounded-lg transition-colors"
          >
            <span className="text-sm">X</span>
            <span className="block text-xs opacity-75">Flip</span>
          </button>
          <button
            onClick={() => applyGate('Y')}
            disabled={isAnimating}
            className="px-3 py-2 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-semibold rounded-lg transition-colors"
          >
            <span className="text-sm">Y</span>
            <span className="block text-xs opacity-75">Dreh Y</span>
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => applyGate('Z')}
            disabled={isAnimating}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-semibold rounded-lg transition-colors"
          >
            <span className="text-sm">Z</span>
            <span className="block text-xs opacity-75">Phase</span>
          </button>
          <button
            onClick={() => applyGate('S')}
            disabled={isAnimating}
            className="px-3 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-purple-300 text-white font-semibold rounded-lg transition-colors"
          >
            <span className="text-sm">S</span>
            <span className="block text-xs opacity-75">90° Phase</span>
          </button>
          <button
            onClick={reset}
            disabled={isAnimating}
            className="px-3 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 text-gray-700 font-semibold rounded-lg transition-colors"
          >
            <span className="text-sm">↺</span>
            <span className="block text-xs opacity-75">Reset</span>
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="px-4 py-2 bg-blue-50 border-t border-blue-100">
        <p className="text-xs text-blue-700">{t.blochHint}</p>
      </div>
    </div>
  );
};

export default BlochSphere;
