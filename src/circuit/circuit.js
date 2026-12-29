// A circuit is { n, ops }. Each op is { id, gate, qubits, angle, col }.
// Ops never overlap: a gate on several qubits also blocks the wires between them.

export const GATES = ['H', 'X', 'Y', 'Z', 'S', 'T', 'RX', 'RY', 'RZ', 'CNOT', 'CZ', 'SWAP', 'MCZ'];
export const PHASE_GATES = ['Z', 'S', 'T', 'RZ', 'CZ', 'MCZ'];
export const MAX_QUBITS = 4;
export const MAX_COLUMNS = 40;

export const isRotation = (gate) => gate[0] === 'R';
export const isMultiQubit = (gate) => ['CNOT', 'CZ', 'SWAP', 'MCZ'].includes(gate);

let nextId = 1;

export function createOp(gate, qubits, angle = isRotation(gate) ? Math.PI / 2 : undefined) {
  return { id: nextId++, gate, qubits, angle };
}

// Qubits a gate gets when it is dropped on `wire`.
export function defaultQubits(gate, wire, n) {
  if (!isMultiQubit(gate)) return [wire];
  if (gate === 'MCZ') return Array.from({ length: n }, (_, q) => q);
  return [wire, wire + 1 < n ? wire + 1 : wire - 1];
}

const top = (op) => Math.min(...op.qubits);
const bottom = (op) => Math.max(...op.qubits);
const overlaps = (a, b) => a.col === b.col && top(a) <= bottom(b) && top(b) <= bottom(a);

export const columnCount = ({ ops }) => ops.reduce((max, op) => Math.max(max, op.col + 1), 0);

// Execution order: column by column, top to bottom.
export const orderedOps = ({ ops }) => [...ops].sort((a, b) => a.col - b.col || top(a) - top(b));

export const opAt = ({ ops }, wire, col) =>
  ops.find((op) => op.col === col && top(op) <= wire && wire <= bottom(op));

function closeGaps(circuit) {
  const used = [...new Set(circuit.ops.map((op) => op.col))].sort((a, b) => a - b);
  return { ...circuit, ops: circuit.ops.map((op) => ({ ...op, col: used.indexOf(op.col) })) };
}

// Puts an op into a column. If it does not fit there, that column and all later ones move right.
export function placeOp(circuit, op, col) {
  const placed = { ...op, col: Math.max(0, col) };
  let others = circuit.ops.filter((other) => other.id !== op.id);
  if (others.some((other) => overlaps(other, placed))) {
    others = others.map((other) => (other.col >= placed.col ? { ...other, col: other.col + 1 } : other));
  }
  return closeGaps({ ...circuit, ops: [...others, placed] });
}

// Like placeOp, but a gate moved right onto another one lands behind it.
export function moveOp(circuit, op, qubits, col) {
  const moved = { ...op, qubits, col };
  const blocked = circuit.ops.some((other) => other.id !== op.id && overlaps(other, moved));
  return placeOp(circuit, moved, blocked && col > op.col ? col + 1 : col);
}

// Shifts all qubits of an op by `delta` wires, or returns null at the edge.
export function shiftQubits(op, delta, n) {
  const qubits = op.qubits.map((q) => q + delta);
  return qubits.every((q) => q >= 0 && q < n) ? qubits : null;
}

export const removeOp = (circuit, id) => closeGaps({ ...circuit, ops: circuit.ops.filter((op) => op.id !== id) });

export const setAngle = (circuit, id, angle) => ({
  ...circuit,
  ops: circuit.ops.map((op) => (op.id === id ? { ...op, angle } : op)),
});

export const setQubitCount = ({ ops }, n) => closeGaps({ n, ops: ops.filter((op) => bottom(op) < n) });

// Text form for the URL, for example "2~H0~CNOT01" or "1~RX0@90".
export function encodeCircuit(circuit) {
  const columns = Array.from({ length: columnCount(circuit) }, () => []);
  for (const { gate, qubits, angle, col } of orderedOps(circuit)) {
    const degrees = isRotation(gate) ? `@${Math.round((angle * 180) / Math.PI)}` : '';
    columns[col].push(gate + qubits.join('') + degrees);
  }
  return [circuit.n, ...columns.map((column) => column.join('.'))].join('~');
}

const OP_PATTERN = /^(H|X|Y|Z|S|T|RX|RY|RZ|CNOT|CZ|SWAP|MCZ)([0-3]{1,4})(?:@(-?\d{1,3}))?$/;

// Returns null if the text is not a valid circuit, since anyone can edit a URL.
export function decodeCircuit(text) {
  const [count, ...columns] = text.split('~');
  const n = Number(count);
  if (!/^[1-4]$/.test(count) || columns.length > MAX_COLUMNS) return null;

  let circuit = { n, ops: [] };
  for (const [col, column] of columns.entries()) {
    for (const part of column.split('.')) {
      const match = OP_PATTERN.exec(part);
      if (!match) return null;
      const [, gate, digits, degrees] = match;
      const qubits = [...digits].map(Number);
      const op = { ...createOp(gate, qubits), col };
      const countFits = gate === 'MCZ' ? qubits.length >= 2 : qubits.length === (isMultiQubit(gate) ? 2 : 1);
      const distinct = new Set(qubits).size === qubits.length;
      const angleFits = isRotation(gate) ? Math.abs(degrees) <= 360 : degrees === undefined;
      if (!countFits || !distinct || !angleFits || bottom(op) >= n) return null;
      if (circuit.ops.some((other) => overlaps(other, op))) return null;
      if (isRotation(gate)) op.angle = (Number(degrees) * Math.PI) / 180;
      circuit.ops.push(op);
    }
  }
  return closeGaps(circuit);
}

// Turns the columns of groverStages() into a circuit.
export function circuitFromStages(n, stages) {
  const columns = stages.flatMap((stage) => stage.columns);
  const ops = columns.flatMap((column, col) => column.map(({ gate, qubits }) => ({ ...createOp(gate, qubits), col })));
  return { n, ops };
}
