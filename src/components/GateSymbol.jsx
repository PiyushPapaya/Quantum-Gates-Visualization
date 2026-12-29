import { PHASE_GATES } from '../circuit/circuit';

// One gate as it looks on one wire. `role` is only needed for gates on several qubits.
export default function GateSymbol({ gate, role = 'box', pending = false }) {
  const color = PHASE_GATES.includes(gate) ? 'text-phase border-phase' : 'text-ink border-ink';
  const faded = pending ? 'opacity-60' : '';
  if (role === 'dot') {
    return <span className={`block h-4 w-4 rounded-full border-2 ${color} ${pending ? 'bg-surface' : 'bg-current'}`} />;
  }
  if (role === 'plus') {
    return (
      <svg viewBox="0 0 28 28" className={`h-7 w-7 ${color} ${faded}`} aria-hidden="true">
        <circle cx="14" cy="14" r="12.5" className="fill-surface stroke-current" strokeWidth="2" />
        <path d="M14 2v24M2 14h24" className="stroke-current" strokeWidth="2" />
      </svg>
    );
  }
  if (role === 'cross') {
    return (
      <svg viewBox="0 0 20 20" className={`h-5 w-5 ${color} ${faded}`} aria-hidden="true">
        <path d="M2 2l16 16M18 2L2 18" className="stroke-current" strokeWidth="2.5" />
      </svg>
    );
  }
  return (
    <span
      className={`flex h-10 min-w-10 items-center justify-center rounded border-2 bg-surface px-1 font-mono font-semibold ${color} ${
        pending ? 'border-dashed' : ''
      } ${gate.length > 2 ? 'text-sm' : 'text-base'}`}
    >
      {gate}
    </span>
  );
}

export function roleOnWire({ gate, qubits }, wire) {
  if (!qubits.includes(wire)) return null;
  if (gate === 'CNOT') return wire === qubits[0] ? 'dot' : 'plus';
  if (gate === 'SWAP') return 'cross';
  if (gate === 'CZ' || gate === 'MCZ') return 'dot';
  return 'box';
}
