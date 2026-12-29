import { describe, expect, it } from 'vitest';
import {
  circuitFromStages, createOp, decodeCircuit, encodeCircuit, moveOp, orderedOps, placeOp, removeOp, setQubitCount,
} from './circuit.js';
import { explainStep } from './explain.js';
import { groverStages } from '../quantum/grover.js';
import { runCircuit } from '../quantum/simulator.js';
import { de } from '../i18n/de.js';
import { en } from '../i18n/en.js';

const build = (text) => decodeCircuit(text);
const at = (circuit, index) => orderedOps(circuit)[index];

describe('editing', () => {
  it('pushes gates right when a slot is taken', () => {
    const circuit = placeOp(build('2~H0~CNOT01'), createOp('X', [0]), 1);
    expect(encodeCircuit(circuit)).toBe('2~H0~X0~CNOT01');
  });

  it('keeps gates off the wires between the ends of a wide gate', () => {
    const circuit = placeOp(build('3~CNOT02'), createOp('H', [1]), 0);
    expect(encodeCircuit(circuit)).toBe('3~H1~CNOT02');
  });

  it('moves a gate past its neighbour in both directions', () => {
    const circuit = build('1~H0~X0~Z0');
    expect(encodeCircuit(moveOp(circuit, at(circuit, 0), [0], 1))).toBe('1~X0~H0~Z0');
    expect(encodeCircuit(moveOp(circuit, at(circuit, 2), [0], 1))).toBe('1~H0~Z0~X0');
  });

  it('closes gaps after a removal and drops gates of removed qubits', () => {
    const circuit = build('2~H0~X1~CNOT01');
    expect(encodeCircuit(removeOp(circuit, at(circuit, 1).id))).toBe('2~H0~CNOT01');
    expect(encodeCircuit(setQubitCount(circuit, 1))).toBe('1~H0');
  });
});

describe('URL form', () => {
  it('survives a round trip', () => {
    for (const text of ['1', '1~H0~Z0~H0', '2~H0.H1~RX0@-45.RZ1@360', '4~MCZ0123~SWAP31']) {
      expect(encodeCircuit(build(text))).toBe(text);
    }
    const grover = circuitFromStages(4, groverStages('1010', 3));
    expect(encodeCircuit(build(encodeCircuit(grover)))).toBe(encodeCircuit(grover));
  });

  it.each(['', '5~H0', '2~H2', '2~CNOT00', '2~CNOT0', '2~H01', '2~MCZ0', '2~RX0', '2~RX0@999', '2~H0@90', '2~H0.X0', '3~CNOT02.H1', '2~<b>'])(
    'rejects %j',
    (text) => expect(build(text)).toBeNull()
  );
});

describe('explanations', () => {
  const keys = (text) => {
    const circuit = build(text);
    const ops = orderedOps(circuit);
    const states = runCircuit(circuit.n, ops);
    return explainStep(ops.at(-1), states.at(-2), states.at(-1)).map((part) => part.key);
  };

  it.each([
    ['1~H0', ['hSplit', 'uniform']],
    ['1~H0~H0', ['hMerge', 'certain']],
    ['1~H0~Z0', ['phaseTurn', 'phasesOnly']],
    ['1~Z0', ['phaseNothing']],
    ['1~X0~Z0', ['phaseGlobal']],
    ['1~H0~X0', ['xSwap', 'sameState']],
    ['1~X0', ['flip', 'certain']],
    ['1~RY0@60', ['rotate', 'mostLikely']],
    ['2~CNOT01', ['cnotOff']],
    ['2~X0~CNOT01', ['cnotOn', 'certain']],
    ['2~H0~CNOT01', ['cnotPartly', 'nowEntangled']],
    ['2~H0~CNOT01~CNOT01', ['cnotPartly', 'noLongerEntangled']],
    ['2~H0.H1~CNOT01', ['cnotPartly', 'sameState']],
    ['2~H0~CZ01', ['czNothing']],
    ['2~H0.H1~CZ01', ['czFlip', 'nowEntangled']],
  ])('%s gives %j', (text, expected) => expect(keys(text)).toEqual(expected));

  it('has a sentence in both languages for every gate and result', () => {
    expect(Object.keys(de.explain).sort()).toEqual(Object.keys(en.explain).sort());
  });
});

it('German and English texts have the same structure', () => {
  const shape = (value) => {
    if (Array.isArray(value)) return value.map(shape);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape(value[key])]));
    }
    return typeof value;
  };
  expect(shape(de)).toEqual(shape(en));
});
