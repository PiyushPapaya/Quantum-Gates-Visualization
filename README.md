# Quantum Gates Visualization

A site for learning Grover's search algorithm by playing with it. You step through the algorithm, see what every gate does to the state, and take the circuit apart in a playground. It runs in the browser, in German and English.

Live: https://piyushpapaya.github.io/Quantum-Gates-Visualization/

![The Grover page after the first round, with Bloch spheres, circuit and amplitudes](docs/screenshot.png)

## What is on it

- Grover: the search with 2 to 4 qubits, one step at a time. Each step has a sketch, and the theory follows below, up to how photons could do the job.
- Playground: up to 4 qubits and 13 gates. Drag gates onto the wires, or use taps or the keyboard. The circuit is stored in the address, so you can share it as a link.
- Lessons: six short ones, from a single amplitude to Grover. In each you make a prediction, let the simulator answer it, and solve a task.

## How the simulator works

`src/quantum/simulator.js` keeps the full state vector, 2^n complex amplitudes for n qubits, and multiplies it with each gate. q0 is the leftmost digit in |q0 q1 q2⟩. Probabilities, measurements and Bloch vectors are all computed from that vector. The Bloch vector of a qubit comes from its reduced density matrix, so its arrow gets shorter when the qubit is entangled.

Animations apply a fraction of the gate, which means that the states in between are real quantum states too. There is no noise in the simulation, and measurements happen only at the chosen position in the circuit.

`src/quantum/grover.js` builds the Grover circuit from H, X and multi-controlled Z gates. With 3 qubits and 2 rounds it finds the entry with 94.5 %, with 4 qubits and 3 rounds with 96.1 %. The tests check these numbers.

## Run it

You need Node.js 20 or newer.

```
npm ci
npm run dev
npm test
npm run build
```

## Where things are

| Folder | Content |
| --- | --- |
| `src/quantum` | simulator and Grover circuit |
| `src/circuit` | editing, link format and the explanation of each gate |
| `src/pages` | Grover page, playground, lessons |
| `src/sketches` | the drawings for the Grover steps |
| `src/i18n` | all texts, `de.js` and `en.js` |

The fonts, Atkinson Hyperlegible Next and Mono, are in `public/fonts` under the SIL Open Font License.
