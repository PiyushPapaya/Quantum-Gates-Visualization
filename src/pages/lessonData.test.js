import { expect, it } from 'vitest';
import katex from 'katex';
import { LESSONS } from './lessonData.js';
import { decodeCircuit, orderedOps } from '../circuit/circuit.js';
import { runCircuit } from '../quantum/simulator.js';
import { de } from '../i18n/de.js';

it('the simulator picks the option that the answer text explains', () => {
  expect(LESSONS.map((lesson) => lesson.ask().correct)).toEqual([0, 1, 1, 1, 0, 2]);
});

it.each([
  [0, '1~RY0@60'], [1, '1~H0'], [2, '1~H0~Z0~H0'], [3, '2~X0~CNOT01'], [4, '2~H0~CNOT01'],
])('lesson index %i is solved by %s with its own gates, but not by the start circuit', (index, text) => {
  const { goal, gates, start } = LESSONS[index];
  const solved = (code) => {
    const circuit = decodeCircuit(code);
    return goal({ circuit, state: runCircuit(circuit.n, orderedOps(circuit)).at(-1), shots: 100 });
  };
  expect(solved(text)).toBe(true);
  expect(solved(start)).toBe(false);
  decodeCircuit(text).ops.forEach((op) => expect(gates).toContain(op.gate));
});

it('all formulas are valid and every lesson has a text', () => {
  LESSONS.flatMap((lesson) => lesson.maths).forEach((line) => katex.renderToString(line, { throwOnError: true }));
  expect(de.lessons.items).toHaveLength(LESSONS.length);
});
