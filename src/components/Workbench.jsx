import { useEffect, useMemo, useState } from 'react';
import { GATES, orderedOps } from '../circuit/circuit';
import { explainStep } from '../circuit/explain';
import { applyFraction, basisLabel, probabilities, runCircuit } from '../quantum/simulator';
import { useAnimatedState } from '../hooks/useAnimatedState';
import { useCircuit } from '../hooks/useCircuit';
import { useShots } from '../hooks/useShots';
import { useI18n } from '../i18n';
import CircuitEditor from './CircuitEditor';
import Scrubber from './Scrubber';
import StateTable from './StateTable';
import MeasurePanel from './MeasurePanel';
import BlochPanel from './BlochPanel';

// Spheres left, circuit in the middle, state right. On phones the circuit comes first.
export const GRID =
  'grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-4 xl:grid-cols-[15rem_minmax(0,1fr)_minmax(0,27rem)]';

// The probabilities in small, so that phones show circuit and result on one screen.
// The full table follows below, so screen readers skip this one.
function ResultStrip({ state }) {
  return (
    <div className="mt-1 flex h-16 gap-1 lg:hidden" aria-hidden="true">
      {Array.from(probabilities(state), (p, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-1 items-end bg-line/40"><div className="w-full bg-prob" style={{ height: `${p * 100}%` }} /></div>
          {state.n < 4 && <span className="text-center font-mono text-sm leading-5">{basisLabel(i, state.n)}</span>}
        </div>
      ))}
    </div>
  );
}

// Editor, explanation, state, measurement and Bloch spheres for one circuit.
// `toolbar` gets { circuit, load } and is shown above the editor.
export default function Workbench({ initial, gates = GATES, fixedQubits = false, toolbar, onChange }) {
  const { t } = useI18n();
  const circuitHistory = useCircuit(initial);
  const { circuit } = circuitHistory;
  const [position, setPosition] = useState(null); // null: after the last gate

  const ops = useMemo(() => orderedOps(circuit), [circuit]);
  const states = useMemo(() => runCircuit(circuit.n, ops), [circuit, ops]);
  const step = Math.min(position ?? ops.length, ops.length);
  const state = states[step];
  const shown = useAnimatedState(states, step, (i, t) => applyFraction(states[i], ops[i], t));
  const { shots, runShots, resetShots } = useShots(state);

  useEffect(() => {
    onChange?.({ circuit, state, shots: shots?.total ?? 0 });
  }, [circuit, state, shots]);

  const toEnd = () => setPosition(null);
  const history = {
    ...circuitHistory,
    undo: () => { circuitHistory.undo(); toEnd(); },
    redo: () => { circuitHistory.redo(); toEnd(); },
  };

  let explanation;
  if (step > 0) {
    explanation = explainStep(ops[step - 1], states[step - 1], state).map((part) => t.explain[part.key](part)).join(' ');
  } else {
    explanation = ops.length ? t.explainStart(circuit.n) : t.explainEmpty(circuit.n);
  }

  return (
    <div className={GRID}>
      <section className="panel min-w-0 xl:order-2">
        {toolbar?.({ circuit, load: (next) => { circuitHistory.change(next); toEnd(); } })}
        <CircuitEditor
          history={history}
          gates={gates}
          fixedQubits={fixedQubits}
          appliedIds={new Set(ops.slice(0, step).map((op) => op.id))}
          currentId={ops[step - 1]?.id}
          onSelect={(id) => setPosition(ops.findIndex((op) => op.id === id) + 1)}
          onEdited={toEnd}
          below={<ResultStrip state={shown} />}
        />
        <div className="mt-3 border-t border-line pt-3">
          <Scrubber step={step} total={ops.length} setStep={setPosition} />
        </div>
        <h2 className="sr-only">{t.explainTitle}</h2>
        <p aria-live="polite" className="mt-2 text-lg leading-snug sm:min-h-[3.2em]">{explanation}</p>
      </section>

      <section className="panel min-w-0 lg:row-span-2 xl:order-3 xl:row-span-1">
        <h2 className="sr-only">{t.result.title}</h2>
        <StateTable state={state} shown={shown} shots={shots} />
        <p className="mt-3 text-sm text-muted">{t.result.legend}</p>
        <MeasurePanel n={circuit.n} shots={shots} onMeasure={runShots} onReset={resetShots} />
      </section>

      <BlochPanel state={shown} />
    </div>
  );
}
