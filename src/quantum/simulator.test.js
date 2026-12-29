import { describe, expect, it } from 'vitest';
import {
  applyFraction, applyOperation, blochVector, measure, probabilities, runCircuit, sameUpToGlobalPhase, seededRandom,
  zeroState,
} from './simulator.js';

const op = (gate, qubits, angle) => ({ gate, qubits, angle });
const norm = (state) => probabilities(state).reduce((a, b) => a + b, 0);
const length = ({ x, y, z }) => Math.hypot(x, y, z);

function randomState(n, random) {
  const state = zeroState(n);
  for (let i = 0; i < 2 ** n; i++) {
    state.re[i] = random() - 0.5;
    state.im[i] = random() - 0.5;
  }
  const scale = 1 / Math.sqrt(norm(state));
  return { n, re: state.re.map((x) => x * scale), im: state.im.map((x) => x * scale) };
}

function expectSameState(a, b) {
  a.re.forEach((x, i) => expect(x).toBeCloseTo(b.re[i], 10));
  a.im.forEach((x, i) => expect(x).toBeCloseTo(b.im[i], 10));
}

function expectVector(actual, [x, y, z]) {
  expect(actual.x).toBeCloseTo(x, 10);
  expect(actual.y).toBeCloseTo(y, 10);
  expect(actual.z).toBeCloseTo(z, 10);
}

const apply = (state, ...operations) => operations.reduce(applyOperation, state);

const ALL_GATES = [
  ...['H', 'X', 'Y', 'Z', 'S', 'T'].map((g) => op(g, [1])),
  ...['RX', 'RY', 'RZ'].map((g) => op(g, [2], 1.234)),
  op('CNOT', [2, 0]), op('CZ', [0, 3]), op('SWAP', [1, 3]), op('MCZ', [0, 1, 2, 3]),
];

describe('gates', () => {
  it.each(ALL_GATES)('$gate keeps the norm at 1', (operation) => {
    expect(norm(apply(randomState(4, seededRandom(1)), operation))).toBeCloseTo(1, 12);
  });

  it('H H = I and H X H = Z on every qubit', () => {
    const state = randomState(3, seededRandom(2));
    for (const q of [0, 1, 2]) {
      expectSameState(apply(state, op('H', [q]), op('H', [q])), state);
      expectSameState(apply(state, op('H', [q]), op('X', [q]), op('H', [q])), apply(state, op('Z', [q])));
    }
  });

  it('T T = S and S S = Z', () => {
    const state = randomState(1, seededRandom(3));
    expectSameState(apply(state, op('T', [0]), op('T', [0])), apply(state, op('S', [0])));
    expectSameState(apply(state, op('S', [0]), op('S', [0])), apply(state, op('Z', [0])));
  });

  it('q0 is the leftmost bit', () => {
    expect(probabilities(apply(zeroState(3), op('X', [0])))[0b100]).toBe(1);
  });

  it('CNOT, SWAP and MCZ act on the right basis states', () => {
    const run = (...operations) => apply(zeroState(3), ...operations);
    expect(probabilities(run(op('X', [2]), op('CNOT', [2, 0])))[0b101]).toBe(1);
    expect(probabilities(run(op('CNOT', [2, 0])))[0b000]).toBe(1);
    expect(probabilities(run(op('X', [0]), op('SWAP', [0, 2])))[0b001]).toBe(1);

    const state = randomState(3, seededRandom(4));
    const flipped = apply(state, op('MCZ', [0, 1, 2]));
    state.re[7] *= -1;
    state.im[7] *= -1;
    expectSameState(flipped, state);
  });
});

describe('Bloch vector', () => {
  const random = seededRandom(5);
  const samples = Array.from({ length: 20 }, () => randomState(1, random));

  it.each([
    ['X', ({ x, y, z }) => [x, -y, -z]],
    ['Y', ({ x, y, z }) => [-x, y, -z]],
    ['Z', ({ x, y, z }) => [-x, -y, z]],
    ['H', ({ x, y, z }) => [z, -y, x]],
    ['S', ({ x, y, z }) => [-y, x, z]],
  ])('%s rotates random states correctly', (gate, expected) => {
    for (const state of samples) {
      const before = blochVector(state, 0);
      expect(length(before)).toBeCloseTo(1, 10);
      expectVector(blochVector(apply(state, op(gate, [0])), 0), expected(before));
    }
  });

  it('RX, RY and RZ turn counterclockwise about their axis', () => {
    const angle = 0.7;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    for (const state of samples) {
      const { x, y, z } = blochVector(state, 0);
      const after = (gate) => blochVector(apply(state, op(gate, [0], angle)), 0);
      expectVector(after('RX'), [x, c * y - s * z, s * y + c * z]);
      expectVector(after('RY'), [c * x + s * z, y, c * z - s * x]);
      expectVector(after('RZ'), [c * x - s * y, s * x + c * y, z]);
    }
  });

  it('Bell state: equal chance for 00 and 11, both vectors have length 0', () => {
    const bell = runCircuit(2, [op('H', [0]), op('CNOT', [0, 1])]).at(-1);
    const probs = probabilities(bell);
    [0.5, 0, 0, 0.5].forEach((p, i) => expect(probs[i]).toBeCloseTo(p, 12));
    expect(length(blochVector(bell, 0))).toBeCloseTo(0, 12);
    expect(length(blochVector(bell, 1))).toBeCloseTo(0, 12);
  });

  it('finds the right qubit in a product state', () => {
    const state = runCircuit(3, [op('X', [0]), op('H', [1])]).at(-1);
    expectVector(blochVector(state, 0), [0, 0, -1]);
    expectVector(blochVector(state, 1), [1, 0, 0]);
    expectVector(blochVector(state, 2), [0, 0, 1]);
  });
});

describe('running and measuring', () => {
  it('returns the state before and after every gate', () => {
    const states = runCircuit(1, [op('H', [0]), op('Z', [0]), op('H', [0])]);
    expect(states).toHaveLength(4);
    expect(probabilities(states[0])[0]).toBe(1);
    expect(probabilities(states[3])[1]).toBeCloseTo(1, 12);
  });

  it('same seed, same results', () => {
    const state = randomState(3, seededRandom(6));
    const shots = (seed) => {
      const random = seededRandom(seed);
      return Array.from({ length: 50 }, () => measure(state, random));
    };
    expect(shots(7)).toEqual(shots(7));
    expect(shots(7)).not.toEqual(shots(8));
  });

  it('results follow the probabilities', () => {
    const state = randomState(3, seededRandom(9));
    const random = seededRandom(10);
    const shots = 100000;
    const counts = Array(8).fill(0);
    for (let i = 0; i < shots; i++) counts[measure(state, random)]++;
    probabilities(state).forEach((p, i) => {
      const sigma = Math.sqrt((p * (1 - p)) / shots);
      expect(Math.abs(counts[i] / shots - p)).toBeLessThan(4 * sigma);
    });
  });

  it('never returns an impossible result, even at the edge of rounding', () => {
    const state = apply(zeroState(2), op('H', [0])); // only 00 and 10 are possible
    expect(measure(state, () => 0)).toBe(0b00);
    expect(measure(state, () => 1 - 2 ** -53)).toBe(0b10);
  });
});

describe('applyFraction', () => {
  it.each(ALL_GATES)('$gate starts at the old state, ends at the new one and keeps the norm', (operation) => {
    const state = randomState(4, seededRandom(11));
    expectSameState(applyFraction(state, operation, 0), state);
    expectSameState(applyFraction(state, operation, 1), apply(state, operation));
    expect(norm(applyFraction(state, operation, 0.3))).toBeCloseTo(1, 12);
  });

  it('turns the Bloch vector about the axis of the gate', () => {
    const state = randomState(1, seededRandom(12));
    const start = blochVector(state, 0);
    for (const t of [0.25, 0.5, 0.75]) {
      const h = blochVector(applyFraction(state, op('H', [0]), t), 0);
      expect(h.x + h.z).toBeCloseTo(start.x + start.z, 10); // the H axis is x + z
      expect(length(h)).toBeCloseTo(1, 10);
      expect(blochVector(applyFraction(state, op('X', [0]), t), 0).x).toBeCloseTo(start.x, 10);
    }
    // Half an X is a quarter turn counterclockwise: z goes to -y
    expectVector(blochVector(applyFraction(zeroState(1), op('X', [0]), 0.5), 0), [0, -1, 0]);
  });
});

it('sameUpToGlobalPhase ignores a common phase only', () => {
  const state = randomState(2, seededRandom(13));
  const xzxz = apply(state, op('X', [0]), op('Z', [0]), op('X', [0]), op('Z', [0])); // equals -1
  expect(sameUpToGlobalPhase(state, xzxz)).toBe(true);
  expect(sameUpToGlobalPhase(state, apply(state, op('Z', [0])))).toBe(false);
});
