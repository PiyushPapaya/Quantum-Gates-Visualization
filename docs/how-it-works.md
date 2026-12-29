# How it works

## The simulator

`src/quantum/simulator.js` stores the state of n qubits as 2^n complex amplitudes, in two `Float64Array`s for the real and imaginary parts. A gate on one qubit is a 2x2 matrix that is applied to every pair of amplitudes that differ only in that qubit. CNOT, CZ, SWAP and MCZ swap amplitudes or flip signs directly.

Conventions:

- q0 is the leftmost digit, so in |10⟩ qubit q0 is 1.
- RX, RY and RZ are exp(-i·θ/2·σ), a rotation by θ about that axis of the Bloch sphere.
- MCZ flips the sign where all of its qubits are 1.

The simulation is exact apart from rounding. It has no noise, and measuring always reads all qubits at once.

## Bloch spheres

The arrow of a qubit comes from its reduced density matrix. The whole state is always pure here, so an arrow shorter than 1 means that the qubit is entangled with the others. For a Bell state both arrows have length 0.

## Animations

Between two steps the page applies a fraction of the gate. X, for example, is a half turn, and halfway through the qubit has made a quarter turn. The states in between are quantum states too, which a plain blend of the numbers would not give.

## Grover's circuit

One round has two parts. The first flips the sign of the target with an MCZ, with X gates around it on the qubits where the target has a 0. The second reflects all amplitudes at their mean: H and X on every qubit, an MCZ, then X and H again.

That second part gives I − 2|s⟩⟨s|, the textbook reflection with the opposite overall sign. No measurement can see that sign. The Grover page shows the textbook version, the playground shows the raw result, so after an odd number of rounds the signs there are reversed.

| Qubits | Entries | Rounds | Chance to measure the target |
| --- | --- | --- | --- |
| 2 | 4 | 1 | 100 % |
| 3 | 8 | 2 | 94.5 % |
| 4 | 16 | 3 | 96.1 % |

More rounds make it worse: with 8 entries, a third round brings the chance down to 33 %.

## Links

The playground writes its circuit into the address. `#/play/2~H0~CNOT01` means 2 qubits, an H on q0, then a CNOT from q0 to q1. Gates in the same column are joined with a dot, and angles follow an `@`, as in `RX0@90`. An address that makes no sense opens the default circuit.

## Changing the code

| Folder | Content |
| --- | --- |
| `src/quantum` | Simulator, gates and Grover's circuit. No React in here. |
| `src/circuit` | Editing a circuit, the link format, and the sentence that explains each gate |
| `src/pages` | Grover page, theory, playground and lessons |
| `src/sketches` | Drawings for the Grover steps |
| `src/components`, `src/hooks` | Editor, state table, Bloch spheres, animation, drag and drop |
| `src/i18n` | All texts. `de.js` and `en.js` must have the same structure, and a test checks that. |

Colours have a meaning everywhere: orange is phase, teal is probability, yellow is the entry being searched for.
