import { blochVector, entangledQubits, probabilities, basisLabel, sameState, sameUpToGlobalPhase } from '../quantum/simulator.js';

// Describes what one gate did, from the states before and after it.
// Returns a list of { key, ...values }; the sentences are in src/i18n.

const near = (a, b) => Math.abs(a - b) < 1e-6;
const TURN = { Z: 180, S: 90, T: 45 };
const toDegrees = (angle) => Math.round((angle * 180) / Math.PI);

function explainGate({ gate, qubits, angle }, before) {
  const q = qubits[0];
  const { x, z } = blochVector(before, q);
  const bit = near(z, 1) ? 0 : near(z, -1) ? 1 : null; // q is certainly 0 or 1

  switch (gate) {
    case 'H':
      if (bit !== null) return { key: 'hSplit', q, bit };
      if (near(Math.abs(x), 1)) return { key: 'hMerge', q, bit: x > 0 ? 0 : 1 };
      return { key: 'hMix', q };
    case 'X':
    case 'Y':
      return bit !== null ? { key: 'flip', gate, q, bit } : { key: gate === 'X' ? 'xSwap' : 'ySwap', q };
    case 'Z':
    case 'S':
    case 'T':
      if (bit === 0) return { key: 'phaseNothing', gate, q };
      if (bit === 1) return { key: 'phaseGlobal', gate, q, bit };
      return { key: 'phaseTurn', gate, q, degrees: TURN[gate] };
    case 'RZ':
      return bit !== null ? { key: 'phaseGlobal', gate, q, bit } : { key: 'rzTurn', q, degrees: toDegrees(angle) };
    case 'RX':
    case 'RY':
      return { key: 'rotate', gate, q, axis: gate[1].toLowerCase(), degrees: toDegrees(angle) };
    case 'CNOT':
      if (bit === 0) return { key: 'cnotOff', control: q, target: qubits[1] };
      if (bit === 1) return { key: 'cnotOn', control: q, target: qubits[1] };
      return { key: 'cnotPartly', control: q, target: qubits[1] };
    case 'SWAP':
      return { key: 'swap', a: q, b: qubits[1] };
    default: {
      // CZ and MCZ change only the basis states in which all their qubits are 1
      const allOnes = probabilities(before).reduce(
        (sum, p, i) => (qubits.every((k) => basisLabel(i, before.n)[k] === '1') ? sum + p : sum),
        0
      );
      return { key: near(allOnes, 0) ? 'czNothing' : 'czFlip', gate, qubits };
    }
  }
}

function explainResult(before, after) {
  const wasEntangled = entangledQubits(before);
  const isEntangled = entangledQubits(after);
  const newlyEntangled = isEntangled.filter((q) => !wasEntangled.includes(q));
  if (newlyEntangled.length > 0) return { key: 'nowEntangled', qubits: isEntangled };
  if (wasEntangled.length > 0 && isEntangled.length === 0) return { key: 'noLongerEntangled' };

  if (sameState(before, after)) return { key: 'sameState' };
  if (sameUpToGlobalPhase(before, after)) return { key: 'sameMeasurements' };

  const old = probabilities(before);
  const now = probabilities(after);
  if (now.every((p, i) => near(p, old[i]))) return { key: 'phasesOnly' };

  const possible = now.filter((p) => p > 1e-9);
  if (possible.length === 1) return { key: 'certain', ket: basisLabel(now.findIndex((p) => p > 0.5), after.n) };
  if (possible.every((p) => near(p, possible[0]))) {
    return { key: 'uniform', count: possible.length, chance: possible[0] };
  }
  const best = Math.max(...now);
  if (now.filter((p) => near(p, best)).length === 1) {
    return { key: 'mostLikely', ket: basisLabel(now.indexOf(best), after.n), chance: best };
  }
  return null;
}

// These sentences already say that nothing measurable happened.
const COMPLETE = ['phaseNothing', 'phaseGlobal', 'czNothing', 'cnotOff'];

export function explainStep(op, before, after) {
  const gate = explainGate(op, before);
  const result = COMPLETE.includes(gate.key) ? null : explainResult(before, after);
  return result ? [gate, result] : [gate];
}
