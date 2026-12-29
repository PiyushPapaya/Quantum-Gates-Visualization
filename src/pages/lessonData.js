import { decodeCircuit, orderedOps } from '../circuit/circuit.js';
import { groverStages, runGrover } from '../quantum/grover.js';
import { measure, probabilities, runCircuit } from '../quantum/simulator.js';

const near = (a, b) => Math.abs(a - b) < 1e-3;

const finalState = (text) => {
  const circuit = decodeCircuit(text);
  return runCircuit(circuit.n, orderedOps(circuit)).at(-1);
};
const chances = (text) => probabilities(finalState(text));

const countOnes = (state, shots) => {
  let ones = 0;
  for (let i = 0; i < shots; i++) ones += measure(state);
  return ones;
};

const groverChance = (target, rounds) =>
  probabilities(runGrover(target.length, groverStages(target, rounds)).at(-1))[parseInt(target, 2)];

// The texts are in src/i18n, in the same order.
//   start    circuit the task begins with
//   goal     true once the task is solved
//   ask      runs the experiment of the question on the simulator and returns
//            the index of the right option, plus values for the answer text
export const LESSONS = [
  {
    start: '1',
    gates: ['RY'],
    goal: ({ state }) => near(probabilities(state)[1], 0.25),
    ask: () => {
      const angle = 2 * Math.asin(-0.6); // RY(angle)|0> has the amplitude sin(angle/2) for |1>
      const p = probabilities(runCircuit(1, [{ gate: 'RY', qubits: [0], angle }]).at(-1))[1];
      return { correct: [0.36, 0.6, 0].findIndex((option) => near(option, p)) };
    },
    maths: [
      '|\\psi\\rangle = \\alpha\\,|0\\rangle + \\beta\\,|1\\rangle, \\qquad |\\alpha|^2 + |\\beta|^2 = 1',
      'P(0) = |\\alpha|^2, \\qquad P(1) = |\\beta|^2',
      'R_y(\\theta)\\,|0\\rangle = \\cos\\tfrac{\\theta}{2}\\,|0\\rangle + \\sin\\tfrac{\\theta}{2}\\,|1\\rangle',
    ],
  },
  {
    start: '1',
    gates: ['H'],
    goal: ({ state, shots }) => near(probabilities(state)[1], 0.5) && shots >= 100,
    ask: () => {
      const state = finalState('1~H0');
      const runs = Array.from({ length: 20 }, () => countOnes(state, 1000));
      const always = runs.every((ones) => ones === 0 || ones === 1000);
      return { correct: runs.every((ones) => ones === 500) ? 0 : always ? 2 : 1, values: runs.slice(0, 2) };
    },
    maths: [
      'H = \\frac{1}{\\sqrt2}\\begin{pmatrix}1 & 1\\\\ 1 & -1\\end{pmatrix}',
      'H\\,|0\\rangle = \\tfrac{1}{\\sqrt2}\\big(|0\\rangle + |1\\rangle\\big), \\qquad P(0) = P(1) = \\tfrac12',
    ],
  },
  {
    start: '1',
    gates: ['H', 'Z'],
    goal: ({ state }) => near(probabilities(state)[1], 1),
    ask: () => ({ correct: [0, 0.5, 1].findIndex((option) => near(option, chances('1~H0~Z0')[1])) }),
    maths: [
      'Z\\,\\big(\\alpha\\,|0\\rangle + \\beta\\,|1\\rangle\\big) = \\alpha\\,|0\\rangle - \\beta\\,|1\\rangle',
      'H\\,\\big(\\alpha\\,|0\\rangle + \\beta\\,|1\\rangle\\big) = \\tfrac{\\alpha+\\beta}{\\sqrt2}\\,|0\\rangle + \\tfrac{\\alpha-\\beta}{\\sqrt2}\\,|1\\rangle',
      'HZH = X',
    ],
  },
  {
    start: '2',
    gates: ['X', 'CNOT'],
    goal: ({ state }) => near(probabilities(state)[0b11], 1),
    ask: () => ({ correct: [0b11, 0b10, 0b01].findIndex((option) => near(chances('2~X0.X1~CNOT01')[option], 1)) }),
    maths: [
      '|\\psi\\rangle = a_{00}|00\\rangle + a_{01}|01\\rangle + a_{10}|10\\rangle + a_{11}|11\\rangle',
      '\\text{CNOT}\\,|c, t\\rangle = |c,\\; t \\oplus c\\rangle',
    ],
  },
  {
    start: '2',
    gates: ['H', 'X', 'CNOT'],
    goal: ({ state }) => {
      const p = probabilities(state);
      return near(p[0b00], 0.5) && near(p[0b11], 0.5);
    },
    ask: () => {
      const p = chances('2~H0~CNOT01~H0.H1');
      const agree = near(p[0b00] + p[0b11], 1);
      return { correct: !agree ? 1 : near(p[0b00], 1) ? 2 : 0 };
    },
    maths: [
      '|\\Phi^+\\rangle = \\tfrac{1}{\\sqrt2}\\big(|00\\rangle + |11\\rangle\\big)',
      '|\\Phi^+\\rangle \\neq |a\\rangle \\otimes |b\\rangle',
      '(H \\otimes H)\\,|\\Phi^+\\rangle = |\\Phi^+\\rangle',
    ],
  },
  {
    // Lesson 6 has its own view, see GroverLab
    ask: () => {
      const change = groverChance('101', 3) - groverChance('101', 2);
      return { correct: Math.abs(change) < 0.05 ? 1 : change > 0 ? 0 : 2 };
    },
    maths: [
      'a_x \\;\\to\\; 2\\bar a - a_x, \\qquad \\bar a = \\frac1N\\sum_x a_x',
      'P_k = \\sin^2\\big((2k+1)\\,\\theta\\big), \\qquad \\sin\\theta = \\frac{1}{\\sqrt N}',
      'k_{\\text{opt}} \\approx \\frac{\\pi}{4}\\sqrt N',
    ],
  },
];
