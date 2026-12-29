<p align="center"><img src="docs/images/icon.svg" width="96" height="96" alt=""></p>
<h1 align="center">Quantum Gates Visualization</h1>

<p align="center">
  <b>Step through Grover's search algorithm, then take the circuit apart yourself.</b><br>
  A quantum playground with a real simulator that runs in your browser. In English and German.
</p>

<p align="center">
  <a href="https://github.com/PiyushPapaya/Quantum-Gates-Visualization/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/PiyushPapaya/Quantum-Gates-Visualization/actions/workflows/test.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <img alt="React 18" src="https://img.shields.io/badge/React-18-149eca">
  <img alt="three.js" src="https://img.shields.io/badge/three.js-Bloch%20spheres-333333">
</p>

<p align="center">
  <a href="https://piyushpapaya.github.io/Quantum-Gates-Visualization/"><b>Open the site</b></a> ·
  <a href="#what-you-can-do">What you can do</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#run-it-yourself">Run it yourself</a> ·
  <a href="#questions">Questions</a>
</p>

![Screen recording: Grover's search with 3 qubits, step by step, until the measurement finds the entry 101](docs/images/demo-grover.gif)

Grover's algorithm finds one entry in an unsorted list with far fewer queries than trying them one by one. Most explanations stop at the formula. Here you can watch every amplitude while it happens: the wanted entry gets a minus sign, all amplitudes are mirrored at their mean, and after two rounds the chance of measuring the right one out of eight is 94.5 %.

You need no quantum physics to start. The first lesson begins with a single qubit.

## What you can do

### Build your own circuit

Drag gates onto the wires, or use taps or the keyboard. The state, the Bloch spheres and a sentence about what the last gate did change at once. Measure a thousand times and compare the counts with the prediction.

![Screen recording: H and CNOT are dragged onto two wires and make a Bell state, which is then measured 1000 times](docs/images/demo-playground.gif)

Every circuit has its own link. This one is a [Bell state](https://piyushpapaya.github.io/Quantum-Gates-Visualization/#/play/2~H0~CNOT01), and this one a [GHZ state](https://piyushpapaya.github.io/Quantum-Gates-Visualization/#/play/3~H0~CNOT01~CNOT12).

### Learn it from the beginning

| Six short lessons | The theory as sketches you can move |
| --- | --- |
| ![Lesson 3, in which H, Z and H turn a 0 into a 1](docs/images/lesson.png) | ![Sketches of the notation, amplitudes, waves, qubits, the Bloch sphere and entanglement](docs/images/theory.png) |

Each lesson has a question to guess, which the simulator then answers, and a task to solve. The last part of the Grover page shows how the same gates could be built with photons, and why that is hard.

### In numbers

| | |
| --- | --- |
| Qubits | 1 to 4 |
| Gates | H, X, Y, Z, S, T, RX, RY, RZ, CNOT, CZ, SWAP, MCZ |
| Languages | English, German |
| Works with | Mouse, touch and keyboard, light and dark |

## How it works

```mermaid
flowchart LR
  C[Circuit<br>you build] --> S[Simulator<br>2^n amplitudes]
  S --> P[Probabilities<br>and measurements]
  S --> B[Bloch spheres]
  S --> T[Explanation<br>of each gate]
  C <--> L[Link in the<br>address bar]
```

The simulator keeps the full state vector and multiplies it with each gate. Everything on the screen is computed from that vector, including the in-between frames of the animations, which apply a fraction of the gate. When a qubit is entangled, its Bloch arrow gets shorter, because it no longer has a complete state of its own.

The simulator is about 160 lines of plain JavaScript without a quantum library. [docs/how-it-works.md](docs/how-it-works.md) has the conventions, the Grover circuit and a map of the code.

## Run it yourself

With [Node.js](https://nodejs.org) 22.12 or newer:

```bash
git clone https://github.com/PiyushPapaya/Quantum-Gates-Visualization.git
cd Quantum-Gates-Visualization
npm ci
npm run dev
```

`npm test` runs the tests, `npm run build` writes the finished site to `dist`. Every push to `main` is tested and then published to GitHub Pages.

## Questions

**Does this run on a quantum computer?** No, it simulates one. With 4 qubits that is 16 complex numbers, which any phone can handle. Each further qubit doubles them.

**Is Grover really faster?** It needs fewer queries: about 785 for a million entries, where a classical search needs 500,000 on average. Whether that saves time depends on how long one query takes and how many errors the machine makes.

**Why are the results not exactly 50 %?** Because measuring is random, here as well. The counts get closer to the prediction the more often you measure.

**Is there noise?** No. Real qubits lose their state over time. The site explains that in a sketch, but the simulator leaves it out.

## Contributing

Found a mistake, in the physics or in the code? [Open an issue](https://github.com/PiyushPapaya/Quantum-Gates-Visualization/issues). For pull requests, `npm test` should pass and new texts are needed in both languages.

## Credits and license

[MIT](LICENSE) © PiyushPapaya. Built with [React](https://react.dev), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [three.js](https://threejs.org), [react-three-fiber](https://github.com/pmndrs/react-three-fiber), [KaTeX](https://katex.org) and [Lucide](https://lucide.dev). The fonts are Atkinson Hyperlegible Next and Mono, under the SIL Open Font License in `public/fonts`.
