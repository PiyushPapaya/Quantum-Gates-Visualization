import { runCircuit } from './simulator.js';

export const optimalRounds = (n) => Math.floor((Math.PI / 4) * Math.sqrt(2 ** n));

const onAll = (gate, qubits) => qubits.map((q) => ({ gate, qubits: [q] }));

// Grover search for the bit string `target`, as an ordinary circuit.
// Each stage has columns of operations that can run at the same time.
export function groverStages(target, rounds) {
  const qubits = [...target].map((_, q) => q);
  const flipAllOnes = [{ gate: qubits.length === 2 ? 'CZ' : 'MCZ', qubits }];
  const zeroBits = onAll('X', qubits.filter((q) => target[q] === '0'));

  const stages = [{ phase: 'superposition', columns: [onAll('H', qubits)] }];
  for (let round = 1; round <= rounds; round++) {
    stages.push({
      phase: 'marking',
      round,
      columns: [zeroBits, flipAllOnes, zeroBits].filter((column) => column.length > 0),
    });
    stages.push({
      phase: 'amplification',
      round,
      columns: [onAll('H', qubits), onAll('X', qubits), flipAllOnes, onAll('X', qubits), onAll('H', qubits)],
    });
  }
  return stages;
}

const negate = ({ n, re, im }) => ({ n, re: re.map((x) => -x), im: im.map((x) => -x) });

// Runs the stages and returns the start state and the state after each stage.
//
// Sign convention: H-X-MCZ-X-H equals I - 2|s><s|, while textbooks define the
// diffusion as 2|s><s| - I, the reflection about the mean. The two differ by
// the global factor -1, which no measurement can detect. The Grover
// lesson shows the textbook sign, so the simulated state is negated after every
// odd number of rounds. The playground shows the state exactly as the gates leave it.
export function runGrover(n, stages) {
  const states = runCircuit(n, stages.flatMap((stage) => stage.columns.flat()));
  const result = [states[0]];
  let position = 0;
  let completedRounds = 0;
  for (const { phase, columns } of stages) {
    position += columns.flat().length;
    if (phase === 'amplification') completedRounds++;
    result.push(completedRounds % 2 ? negate(states[position]) : states[position]);
  }
  return result;
}
