import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n';
import GateSymbol, { roleOnWire } from './GateSymbol';

const CELL = 48;
const LABEL = 34;

// The Grover circuit, divided into its stages. `step` counts the finished stages.
export default function StageCircuit({ n, stages, step, onStep }) {
  const { t } = useI18n();
  const scroller = useRef(null);
  const current = useRef(null);

  // Keep the current stage in view without moving the page
  useEffect(() => {
    const box = scroller.current;
    const stage = current.current;
    box.scrollLeft = stage ? stage.offsetLeft - (box.clientWidth - stage.offsetWidth) / 2 : 0;
  }, [step, stages]);

  return (
    <div ref={scroller} className="relative overflow-x-auto pb-2">
      <div className="flex w-max">
        <div className="mt-9 font-mono text-muted" style={{ width: LABEL }} aria-hidden="true">
          {Array.from({ length: n }, (_, wire) => <div key={wire} className="flex items-center" style={{ height: CELL }}>q{wire}</div>)}
        </div>
        {stages.map(({ phase, round, columns }, i) => {
          const isCurrent = step === i + 1;
          return (
            <button
              key={i}
              ref={isCurrent ? current : null}
              onClick={() => onStep(i + 1)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`${t.home.phases[phase]}${round ? ` ${round}` : ''}: ${columns.map((column) => column.map((op) => `${op.gate} ${op.qubits.map((q) => `q${q}`).join(' ')}`).join(', ')).join('; ')}`}
              className={`rounded border-2 ${isCurrent ? 'border-ink bg-ink/5' : 'border-transparent hover:border-line'}`}
            >
              <span className={`block h-8 whitespace-nowrap px-2 pt-1 text-sm ${isCurrent ? 'font-semibold' : 'text-muted'}`}>
                {t.home.phases[phase]}{round ? ` ${round}` : ''}
              </span>
              <span className="relative mx-auto block" style={{ width: columns.length * CELL, height: n * CELL }}>
                {Array.from({ length: n }, (_, wire) => (
                  <span key={wire} className="absolute inset-x-0 h-0.5 bg-line" style={{ top: wire * CELL + CELL / 2 - 1 }} />
                ))}
                {columns.map((column, col) => column.map((op) => (
                  <span key={`${col}-${op.qubits}`}>
                    {op.qubits.length > 1 && (
                      <span className="absolute w-0.5 bg-phase" style={{ left: col * CELL + CELL / 2 - 1, top: CELL / 2, height: (n - 1) * CELL }} />
                    )}
                    {op.qubits.map((wire) => (
                      <span key={wire} className="absolute flex items-center justify-center" style={{ left: col * CELL, top: wire * CELL, width: CELL, height: CELL }}>
                        <GateSymbol gate={op.gate} role={roleOnWire(op, wire)} pending={i >= step} />
                      </span>
                    ))}
                  </span>
                )))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
