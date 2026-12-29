import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Eraser, Minus, Plus, Redo2, Trash2, Undo2, X,
} from 'lucide-react';
import {
  columnCount, createOp, defaultQubits, isMultiQubit, isRotation, MAX_COLUMNS, MAX_QUBITS, moveOp, opAt, placeOp, removeOp,
  setAngle, setQubitCount, shiftQubits,
} from '../circuit/circuit';
import { useI18n } from '../i18n';
import { useDrag } from '../hooks/useDrag';
import GateSymbol, { roleOnWire } from './GateSymbol';

const CELL = 50;
const LABEL = 32;
const minColumns = () => (window.innerWidth < 640 ? 6 : 9);

// Palette, circuit and the settings of the selected gate.
// `appliedIds` are the gates up to the current position, `currentId` is the last of them.
export default function CircuitEditor({ history, gates, fixedQubits, appliedIds, currentId, onSelect, onEdited, below }) {
  const { t } = useI18n();
  const { circuit, change, undo, redo, canUndo, canRedo } = history;
  const { n } = circuit;
  const [armed, setArmed] = useState(null); // gate waiting for a slot
  const [selectedId, setSelectedId] = useState(null);
  const [cursor, setCursor] = useState({ wire: 0, col: 0 });
  const gridRef = useRef(null);
  const selected = circuit.ops.find((op) => op.id === selectedId);
  const full = columnCount(circuit) >= MAX_COLUMNS;
  const columns = Math.max(minColumns(), columnCount(circuit) + (full ? 0 : 1));

  const edit = (next) => {
    change(next);
    onEdited(next);
  };

  const add = (gate, wire, col) => {
    if (full) return;
    const op = createOp(gate, defaultQubits(gate, wire, n));
    edit(placeOp(circuit, op, col));
    setArmed(null);
    setSelectedId(isRotation(gate) || isMultiQubit(gate) ? op.id : null);
  };

  const move = (op, qubits, col) => {
    if (qubits) edit(moveOp(circuit, op, qubits, col));
  };

  const { drag, begin } = useDrag(({ gate, op, wire: from }, { wire, col }) => {
    if (gate) add(gate, wire, col);
    else move(op, shiftQubits(op, wire - from, n), col);
  });

  const pressSlot = (wire, col) => {
    setCursor({ wire, col });
    const op = opAt(circuit, wire, col);
    if (armed) add(armed, wire, col);
    else if (op) {
      setSelectedId(op.id === selectedId ? null : op.id);
      onSelect(op.id);
    }
  };

  const remove = (op) => {
    edit(removeOp(circuit, op.id));
    gridRef.current.querySelector('[tabindex="0"]').focus();
  };

  const onGridKey = (event) => {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (step) {
      event.preventDefault();
      const wire = Math.min(n - 1, Math.max(0, cursor.wire + step[0]));
      const col = Math.min(columns - 1, Math.max(0, cursor.col + step[1]));
      setCursor({ wire, col });
      gridRef.current.querySelector(`[data-slot="${wire},${col}"]`).focus();
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      const op = opAt(circuit, cursor.wire, cursor.col);
      if (op) remove(op);
    }
  };

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setArmed(null);
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        if (key === 'y' || event.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // The cursor may point past the end after a removal
  const focus = { wire: Math.min(cursor.wire, n - 1), col: Math.min(cursor.col, columns - 1) };

  return (
    <div>
      <div role="group" aria-label={t.editor.palette} className="flex flex-wrap gap-1 sm:gap-1.5">
        {gates.map((gate) => {
          const blocked = isMultiQubit(gate) && n < 2;
          const title = t.editor.gateNames[gate] + (blocked ? `. ${t.editor.needsTwo}` : '');
          return (
            <button
              key={gate}
              className={`touch-none select-none rounded sm:p-0.5 disabled:opacity-40 ${armed === gate ? 'bg-ink' : 'enabled:hover:bg-line'}`}
              onPointerDown={(event) => begin(event, { gate })}
              onClick={() => setArmed(armed === gate ? null : gate)}
              disabled={blocked || full}
              aria-pressed={armed === gate}
              aria-label={title}
              title={title}
            >
              <GateSymbol gate={gate} />
            </button>
          );
        })}
      </div>

      {armed && (
        <p role="status" className="mt-2 flex items-center justify-between gap-2 rounded bg-paper pl-3">
          {t.editor.armed(armed)}
          <button className="flex h-11 w-11 shrink-0 items-center justify-center" onClick={() => setArmed(null)} aria-label={t.editor.cancel}>
            <X size={20} />
          </button>
        </p>
      )}

      <div
        ref={gridRef}
        role="group"
        aria-label={t.editor.circuit}
        aria-describedby="circuit-help"
        onKeyDown={onGridKey}
        className="mt-2 overflow-x-auto overflow-y-hidden py-1"
      >
        <div className="relative" style={{ width: LABEL + columns * CELL, height: n * CELL }}>
          {Array.from({ length: n }, (_, wire) => (
            <div key={wire} aria-hidden="true">
              <span className="absolute left-0 font-mono text-muted" style={{ top: wire * CELL + CELL / 2 - 12 }}>q{wire}</span>
              <span className="absolute right-0 h-0.5 bg-line" style={{ left: LABEL - 6, top: wire * CELL + CELL / 2 - 1 }} />
            </div>
          ))}
          {circuit.ops.filter((op) => op.qubits.length > 1).map((op) => (
            <span
              key={op.id}
              aria-hidden="true"
              className={`absolute w-0.5 ${op.gate === 'CNOT' || op.gate === 'SWAP' ? 'bg-ink' : 'bg-phase'}`}
              style={{
                left: LABEL + op.col * CELL + CELL / 2 - 1,
                top: Math.min(...op.qubits) * CELL + CELL / 2,
                height: (Math.max(...op.qubits) - Math.min(...op.qubits)) * CELL,
              }}
            />
          ))}
          {Array.from({ length: n * columns }, (_, i) => {
            const [wire, col] = [Math.floor(i / columns), i % columns];
            const op = opAt(circuit, wire, col);
            const role = op && roleOnWire(op, wire);
            const hovered = drag?.slot?.wire === wire && drag.slot.col === col;
            const outline = op && op.id === selectedId ? 'bg-ink/20' : op && op.id === currentId ? 'bg-ink/10' : '';
            return (
              <button
                key={i}
                data-slot={`${wire},${col}`}
                tabIndex={wire === focus.wire && col === focus.col ? 0 : -1}
                aria-label={op ? t.editor.filledSlot(op.gate, wire, col + 1) : t.editor.emptySlot(wire, col + 1)}
                aria-pressed={op ? op.id === selectedId : undefined}
                className={`group absolute flex items-center justify-center rounded ${outline} ${
                  role ? 'cursor-grab touch-none select-none' : ''
                } ${hovered ? 'bg-prob/25' : ''}`}
                style={{ left: LABEL + col * CELL, top: wire * CELL, width: CELL, height: CELL }}
                onPointerDown={(event) => role && begin(event, { op, wire })}
                onFocus={() => setCursor({ wire, col })}
                onClick={() => pressSlot(wire, col)}
              >
                {role && (
                  <span className={drag?.item.op === op ? 'opacity-30' : ''}>
                    <GateSymbol gate={op.gate} role={role} pending={!appliedIds.has(op.id)} />
                  </span>
                )}
                {!op && (
                  <span
                    className={`h-9 w-9 rounded border-2 border-dashed border-muted ${
                      armed || drag ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
      <p id="circuit-help" className="sr-only">{t.editor.keyboardHelp}</p>

      {below}
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <button className="button-icon" onClick={undo} disabled={!canUndo} aria-label={t.editor.undo} title={t.editor.undo}><Undo2 size={20} /></button>
        <button className="button-icon" onClick={redo} disabled={!canRedo} aria-label={t.editor.redo} title={t.editor.redo}><Redo2 size={20} /></button>
        <button className="button-icon" onClick={() => edit({ n, ops: [] })} disabled={!circuit.ops.length} aria-label={t.editor.clear} title={t.editor.clear}><Eraser size={20} /></button>
        {!fixedQubits && (
          <span className="ml-auto flex items-center gap-1.5">
            <button className="button-icon" onClick={() => edit(setQubitCount(circuit, n - 1))} disabled={n === 1} aria-label={t.editor.removeQubit} title={t.editor.removeQubit}><Minus size={20} /></button>
            <span className="min-w-[4.5rem] text-center">{t.editor.qubits(n)}</span>
            <button className="button-icon" onClick={() => edit(setQubitCount(circuit, n + 1))} disabled={n === MAX_QUBITS} aria-label={t.editor.addQubit} title={t.editor.addQubit}><Plus size={20} /></button>
          </span>
        )}
      </div>

      {selected && (
        <GateSettings
          op={selected}
          n={n}
          onMove={(qubits, col) => move(selected, qubits, col)}
          onAngle={(angle) => {
            const next = setAngle(circuit, selected.id, angle);
            change(next, `angle-${selected.id}`);
            onSelect(selected.id);
          }}
          onRemove={() => remove(selected)}
        />
      )}

      {drag && (
        <span className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2" style={{ left: drag.x, top: drag.y }}>
          <GateSymbol gate={drag.item.gate ?? drag.item.op.gate} />
        </span>
      )}
    </div>
  );
}

function GateSettings({ op, n, onMove, onAngle, onRemove }) {
  const { t, number } = useI18n();
  const { gate, qubits, col } = op;
  const degrees = Math.round((op.angle * 180) / Math.PI);

  // Choosing the qubit of the other end swaps the two
  const setQubit = (index, value) => {
    const next = qubits.map((q, i) => (i === index ? value : q === value ? qubits[index] : q));
    onMove(next, col);
  };
  const toggleQubit = (q) => {
    const next = qubits.includes(q) ? qubits.filter((other) => other !== q) : [...qubits, q].sort();
    onMove(next, col);
  };
  const names = gate === 'CNOT' ? [t.editor.control, t.editor.target] : [t.editor.firstQubit, t.editor.secondQubit];
  const moves = [
    [ArrowLeft, t.editor.left, col > 0 && qubits, col - 1],
    [ArrowRight, t.editor.right, qubits, col + 1],
    [ArrowUp, t.editor.up, shiftQubits(op, -1, n), col],
    [ArrowDown, t.editor.down, shiftQubits(op, 1, n), col],
  ];

  return (
    <div role="group" aria-label={`${t.editor.selected}: ${gate}`} className="mt-3 border-t border-line pt-3">
      <p className="font-medium">{t.editor.gateNames[gate]}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        {isRotation(gate) && (
          <label className="flex w-full items-center gap-3">
            {t.editor.angle}
            <input
              type="range" min="-180" max="180" step="5" value={degrees} className="h-11 min-w-0 flex-1"
              aria-valuetext={`${degrees}°`}
              onChange={(event) => onAngle((Number(event.target.value) * Math.PI) / 180)}
            />
            <output className="w-14 text-right font-mono">{number(degrees, 0)}°</output>
          </label>
        )}
        {['CNOT', 'CZ', 'SWAP'].includes(gate) && names.map((name, index) => (
          <label key={name} className="flex items-center gap-2">
            {name}
            <select className="field font-mono" value={qubits[index]} onChange={(event) => setQubit(index, Number(event.target.value))}>
              {Array.from({ length: n }, (_, q) => <option key={q} value={q}>q{q}</option>)}
            </select>
          </label>
        ))}
        {gate === 'MCZ' && (
          <fieldset className="flex items-center gap-3">
            <legend className="float-left mr-3">{t.editor.onQubits}</legend>
            {Array.from({ length: n }, (_, q) => (
              <label key={q} className="flex min-h-11 items-center gap-1 font-mono">
                <input
                  type="checkbox" className="h-5 w-5 accent-current" checked={qubits.includes(q)}
                  disabled={qubits.includes(q) && qubits.length === 2} onChange={() => toggleQubit(q)}
                />
                q{q}
              </label>
            ))}
          </fieldset>
        )}
        <span className="flex gap-1.5">
          {moves.map(([Icon, name, target, column]) => (
            <button key={name} className="button-icon" disabled={!target} onClick={() => onMove(target, column)} aria-label={name} title={name}>
              <Icon size={20} />
            </button>
          ))}
          <button className="button-icon" onClick={onRemove} aria-label={t.editor.remove} title={t.editor.remove}><Trash2 size={20} /></button>
        </span>
      </div>
    </div>
  );
}
