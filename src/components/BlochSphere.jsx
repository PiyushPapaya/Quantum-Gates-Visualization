import { useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Quaternion, Vector3 } from 'three';
import { useTheme } from '../hooks/theme';

const ELEVATION = 0.35;
const RADIUS = 62; // pixels
const COLORS = {
  light: { grid: '#9aa8a0', arrow: '#18211d', ball: '#dfe6e1' },
  dark: { grid: '#6f8077', arrow: '#e8eeea', ball: '#2b3732' },
};
const LABELS = [
  ['|0⟩', 0, 0, 1], ['|1⟩', 0, 0, -1], ['x', 1, 0, 0], ['y', 0, 1, 0],
];

// Bloch axes in three.js axes, where y points up. The cyclic swap keeps the
// axes right-handed, so rotations turn the correct way.
const toScene = (x, y, z) => [y, z, x];

const cameraDirection = (azimuth) => [
  Math.sin(azimuth) * Math.cos(ELEVATION), Math.sin(ELEVATION), Math.cos(azimuth) * Math.cos(ELEVATION),
];

// Position on screen in units of the radius, for the orthographic camera below
function project([x, y, z], azimuth) {
  const [sin, cos] = [Math.sin(azimuth), Math.cos(azimuth)];
  return [x * cos - z * sin, y * Math.cos(ELEVATION) - (x * sin + z * cos) * Math.sin(ELEVATION)];
}

function Camera({ azimuth }) {
  const camera = useThree((three) => three.camera);
  camera.position.set(...cameraDirection(azimuth).map((c) => c * 5));
  camera.lookAt(0, 0, 0);
  return null;
}

function Circle({ rotation, color }) {
  return (
    <mesh rotation={rotation}>
      <torusGeometry args={[1, 0.008, 6, 72]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

// Transparent with a render order, so that the ball does not cover the arrow
function Arrow({ vector, color }) {
  const tip = new Vector3(...toScene(vector.x, vector.y, vector.z));
  const length = tip.length();
  const rotation = useMemo(() => new Quaternion(), []);
  if (length < 0.01) {
    return <mesh renderOrder={1}><sphereGeometry args={[0.07, 16, 16]} /><meshBasicMaterial color={color} transparent /></mesh>;
  }
  rotation.setFromUnitVectors(new Vector3(0, 1, 0), tip.clone().normalize());
  const head = Math.min(0.24, length);
  return (
    <group quaternion={rotation.clone()}>
      <mesh renderOrder={1} position={[0, (length - head) / 2, 0]} scale={[1, Math.max(length - head, 0.001), 1]}>
        <cylinderGeometry args={[0.035, 0.035, 1, 12]} />
        <meshBasicMaterial color={color} transparent />
      </mesh>
      <mesh renderOrder={1} position={[0, length - head / 2, 0]}>
        <coneGeometry args={[0.1, head, 20]} />
        <meshBasicMaterial color={color} transparent />
      </mesh>
    </group>
  );
}

export default function BlochSphere({ vector, azimuth, onTurn }) {
  const colors = COLORS[useTheme()];
  const lastX = useRef(null);
  return (
    <div
      className="relative h-full cursor-ew-resize touch-pan-y select-none"
      onPointerDown={(event) => {
        lastX.current = event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (lastX.current === null) return;
        onTurn((lastX.current - event.clientX) / RADIUS);
        lastX.current = event.clientX;
      }}
      onPointerUp={() => { lastX.current = null; }}
      onPointerCancel={() => { lastX.current = null; }}
    >
      <Canvas orthographic flat frameloop="demand" camera={{ zoom: RADIUS, near: 0.1, far: 10 }} style={{ pointerEvents: 'none' }}>
        <Camera azimuth={azimuth} />
        <mesh>
          <sphereGeometry args={[1, 40, 40]} />
          <meshBasicMaterial color={colors.ball} transparent opacity={0.55} depthWrite={false} />
        </mesh>
        <Circle rotation={[Math.PI / 2, 0, 0]} color={colors.grid} />
        <Circle rotation={[0, 0, 0]} color={colors.grid} />
        <Circle rotation={[0, Math.PI / 2, 0]} color={colors.grid} />
        <Arrow vector={vector} color={colors.arrow} />
      </Canvas>
      {LABELS.map(([text, x, y, z]) => {
        const [right, up] = project(toScene(x, y, z), azimuth);
        return (
          <span
            key={text}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 font-mono text-sm text-muted"
            style={{ left: `calc(50% + ${right * RADIUS * 1.22}px)`, top: `calc(50% - ${up * RADIUS * 1.24}px)` }}
          >
            {text}
          </span>
        );
      })}
    </div>
  );
}
