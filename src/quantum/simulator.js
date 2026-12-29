import { gateMatrix } from './gates.js';

// State vector simulator for 1 to 4 qubits.
//
// A state is { n, re, im } with 2^n amplitudes. q0 is the leftmost bit of a
// basis state, so for 3 qubits index 4 = |100> means that q0 is 1.
//
// An operation is { gate, qubits, angle }:
//   H X Y Z S T    qubits: [target]
//   RX RY RZ       qubits: [target], angle in radians
//   CNOT           qubits: [control, target]
//   CZ SWAP        qubits: [a, b]
//   MCZ            qubits: two or more, all equivalent

const bitMask = (n, qubit) => 1 << (n - 1 - qubit);

export const basisLabel = (index, n) => index.toString(2).padStart(n, '0');

export function zeroState(n) {
  const re = new Float64Array(2 ** n);
  re[0] = 1;
  return { n, re, im: new Float64Array(2 ** n) };
}

// Applies a 2x2 matrix to `target`, only where all `controls` are 1.
function applyMatrix(state, [a, b, c, d], target, controls = []) {
  const { n } = state;
  const re = state.re.slice();
  const im = state.im.slice();
  const targetMask = bitMask(n, target);
  const controlMask = controls.reduce((mask, q) => mask | bitMask(n, q), 0);

  for (let i0 = 0; i0 < re.length; i0++) {
    if (i0 & targetMask || (i0 & controlMask) !== controlMask) continue;
    const i1 = i0 | targetMask;
    const [r0, m0, r1, m1] = [state.re[i0], state.im[i0], state.re[i1], state.im[i1]];
    re[i0] = a[0] * r0 - a[1] * m0 + b[0] * r1 - b[1] * m1;
    im[i0] = a[0] * m0 + a[1] * r0 + b[0] * m1 + b[1] * r1;
    re[i1] = c[0] * r0 - c[1] * m0 + d[0] * r1 - d[1] * m1;
    im[i1] = c[0] * m0 + c[1] * r0 + d[0] * m1 + d[1] * r1;
  }
  return { n, re, im };
}

export function applyOperation(state, { gate, qubits, angle }) {
  switch (gate) {
    case 'CNOT':
      return applyMatrix(state, gateMatrix('X'), qubits[1], [qubits[0]]);
    case 'CZ':
    case 'MCZ':
      return applyMatrix(state, gateMatrix('Z'), qubits[0], qubits.slice(1));
    case 'SWAP': {
      const [a, b] = qubits;
      return [[a, b], [b, a], [a, b]].reduce(
        (s, pair) => applyOperation(s, { gate: 'CNOT', qubits: pair }),
        state
      );
    }
    default:
      return applyMatrix(state, gateMatrix(gate, angle), qubits[0]);
  }
}

// Returns the state before the first operation and after each one.
export function runCircuit(n, operations) {
  const states = [zeroState(n)];
  for (const operation of operations) {
    states.push(applyOperation(states[states.length - 1], operation));
  }
  return states;
}

export const probabilities = ({ re, im }) => Array.from(re, (x, i) => x * x + im[i] * im[i]);

// Bloch vector of one qubit after tracing out all others. Its length is 1 if
// the qubit has a state of its own and shorter if it is entangled.
export function blochVector({ n, re, im }, qubit) {
  const mask = bitMask(n, qubit);
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i0 = 0; i0 < re.length; i0++) {
    if (i0 & mask) continue;
    const i1 = i0 | mask;
    // x + iy = 2 * sum of conj(amplitude with 0) * (amplitude with 1)
    x += 2 * (re[i0] * re[i1] + im[i0] * im[i1]);
    y += 2 * (re[i0] * im[i1] - im[i0] * re[i1]);
    z += re[i0] ** 2 + im[i0] ** 2 - re[i1] ** 2 - im[i1] ** 2;
  }
  return { x, y, z };
}

// Random source with a seed (mulberry32). Same seed, same measurement results.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

// Measures all qubits once and returns the index of the basis state found.
export function measure(state, random = Math.random) {
  let rest = random();
  let last = 0;
  const probs = probabilities(state);
  for (let i = 0; i < probs.length; i++) {
    if (probs[i] === 0) continue;
    if (rest < probs[i]) return i;
    rest -= probs[i];
    last = i;
  }
  return last; // only reached when rounding leaves the sum just below 1
}

// The state after only a fraction t (0 to 1) of an operation, for animations.
// This is real physics, not a visual tween: it applies U^t, so single-qubit
// gates move the Bloch vector along the rotation about the gate's own axis.
export function applyFraction(state, operation, t) {
  const { gate, qubits, angle } = operation;
  if (gate[0] === 'R') return applyOperation(state, { gate, qubits, angle: angle * t });
  if (gate === 'S' || gate === 'T') {
    const phase = (gate === 'S' ? Math.PI / 2 : Math.PI / 4) * t;
    return applyMatrix(state, [[1, 0], [0, 0], [0, 0], [Math.cos(phase), Math.sin(phase)]], qubits[0]);
  }
  return halfTurn(state, applyOperation(state, operation), t); // all other gates satisfy U^2 = 1
}

// The way from `state` to `full` = U * state for any U with U^2 = 1:
// U^t = (1 + w)/2 + (1 - w)/2 * U with w = exp(i*pi*t).
export function halfTurn(state, full, t) {
  const [c, s] = [Math.cos(Math.PI * t) / 2, Math.sin(Math.PI * t) / 2];
  return {
    n: state.n,
    re: state.re.map((x, i) => (0.5 + c) * x - s * state.im[i] + (0.5 - c) * full.re[i] + s * full.im[i]),
    im: state.im.map((y, i) => (0.5 + c) * y + s * state.re[i] + (0.5 - c) * full.im[i] - s * full.re[i]),
  };
}

export function sameState(a, b) {
  const close = (x, y) => Math.abs(x - y) < 1e-9;
  return a.n === b.n && a.re.every((x, i) => close(x, b.re[i])) && a.im.every((y, i) => close(y, b.im[i]));
}

// True if no measurement can tell the two states apart: |<a|b>| = 1.
export function sameUpToGlobalPhase(a, b) {
  let re = 0;
  let im = 0;
  a.re.forEach((x, i) => {
    re += x * b.re[i] + a.im[i] * b.im[i];
    im += x * b.im[i] - a.im[i] * b.re[i];
  });
  return Math.hypot(re, im) > 1 - 1e-9;
}

export const vectorLength = ({ x, y, z }) => Math.hypot(x, y, z);

// The state of all qubits together is always pure here, so a qubit is
// entangled exactly when its Bloch vector is shorter than 1.
export const entangledQubits = (state) =>
  Array.from({ length: state.n }, (_, q) => q).filter((q) => vectorLength(blochVector(state, q)) < 1 - 1e-6);
