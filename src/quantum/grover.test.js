import { describe, expect, it } from 'vitest';
import { groverStages, optimalRounds, runGrover } from './grover.js';
import { basisLabel, blochVector } from './simulator.js';

describe.each([2, 3, 4])('Grover with %i qubits', (n) => {
  const N = 2 ** n;
  const theta = Math.asin(1 / Math.sqrt(N));

  // Past the optimum too, where the success chance drops again.
  it('matches the closed formula, signs included, for every target', () => {
    for (let target = 0; target < N; target++) {
      const states = runGrover(n, groverStages(basisLabel(target, n), 6));
      for (let k = 0; k <= 6; k++) {
        const { re, im } = states[1 + 2 * k];
        const other = Math.cos((2 * k + 1) * theta) / Math.sqrt(N - 1);
        re.forEach((x, i) => {
          expect(x).toBeCloseTo(i === target ? Math.sin((2 * k + 1) * theta) : other, 10);
          expect(im[i]).toBeCloseTo(0, 10);
        });
      }
    }
  });

  it('marking only flips the sign of the target', () => {
    for (let target = 0; target < N; target++) {
      const states = runGrover(n, groverStages(basisLabel(target, n), 2));
      for (const before of [1, 3]) {
        states[before].re.forEach((x, i) => {
          expect(states[before + 1].re[i]).toBeCloseTo(i === target ? -x : x, 10);
        });
      }
    }
  });
});

it('uses 1, 2 and 3 rounds', () => {
  expect([2, 3, 4].map(optimalRounds)).toEqual([1, 2, 3]);
});

it('two qubits end in the target itself, which is not entangled', () => {
  const final = runGrover(2, groverStages('10', 1)).at(-1);
  expect(blochVector(final, 0).z).toBeCloseTo(-1, 10);
  expect(blochVector(final, 1).z).toBeCloseTo(1, 10);
});
