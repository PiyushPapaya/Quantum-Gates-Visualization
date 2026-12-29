import { useEffect, useMemo, useState } from 'react';
import { basisLabel, probabilities } from '../quantum/simulator';
import { groverStages, optimalRounds, runGrover } from '../quantum/grover';
import { circuitFromStages, encodeCircuit } from '../circuit/circuit';
import { useI18n } from '../i18n';
import AmplitudeBars from '../sketches/AmplitudeBars';

const MAX_ROUNDS = 8;
const DEFAULT_TARGET = { 2: '10', 3: '101', 4: '1010' };

// Grover as signed amplitude bars with their mean. Step 0 is the start,
// 2k - 1 is after marking and 2k after the reflection of round k.
export default function GroverLab({ task, onSolved }) {
  const { t, percent } = useI18n();
  const [target, setTarget] = useState(DEFAULT_TARGET[3]);
  const [step, setStep] = useState(0);
  const n = target.length;
  const N = 2 ** n;
  const targetIndex = parseInt(target, 2);

  const stages = useMemo(() => groverStages(target, MAX_ROUNDS), [target]);
  const states = useMemo(() => runGrover(n, stages).slice(1), [n, stages]);
  const amplitudes = states[step].re; // Grover amplitudes are always real
  const isMarked = step % 2 === 1;
  const round = Math.ceil(step / 2);
  const before = !isMarked && step > 0 ? states[step - 1].re : null;
  const chanceAfter = Array.from({ length: MAX_ROUNDS + 1 }, (_, k) => probabilities(states[2 * k])[targetIndex]);

  useEffect(() => {
    if (n === 4 && step === 2 * optimalRounds(4)) onSolved();
  }, [n, step]);

  const choose = (next) => {
    setTarget(next);
    setStep(0);
  };
  const text = step === 0 ? t.grover.start : isMarked ? t.grover.marked : t.grover.reflected;

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-5">
      <section className="panel min-w-0">
        {task}
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <label className="flex items-center gap-2">
            {t.grover.entries}
            <select className="field" value={n} onChange={(event) => choose(DEFAULT_TARGET[event.target.value])}>
              {[2, 3, 4].map((count) => <option key={count} value={count}>{t.grover.qubitOption(count)}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2">
            {t.grover.target}
            <select className="field font-mono" value={target} onChange={(event) => choose(event.target.value)}>
              {Array.from({ length: N }, (_, i) => <option key={i}>{basisLabel(i, n)}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-4">
          <AmplitudeBars amplitudes={amplitudes} before={before} target={targetIndex} />
        </div>

        <p aria-live="polite" className="mt-4 min-h-[4.5em] text-lg leading-snug sm:min-h-[3em]">
          {step > 0 && <strong>{t.grover.round(round)}. </strong>}{text}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button className="button-primary" onClick={() => setStep(step + 1)} disabled={step === 2 * MAX_ROUNDS}>
            {isMarked ? t.grover.reflect : t.grover.mark}
          </button>
          <button className="button" onClick={() => setStep(step - 1)} disabled={step === 0}>{t.grover.back}</button>
          <button className="button" onClick={() => setStep(0)} disabled={step === 0}>{t.grover.restart}</button>
        </div>
      </section>

      <section className="panel min-w-0">
        <h2 className="text-lg font-semibold">{t.grover.chartTitle}</h2>
        <p className="mt-1">
          {t.grover.chance}: <strong className="text-prob">{percent(probabilities(states[step])[targetIndex])}</strong>
        </p>
        <div className="mt-4 flex h-40 items-end gap-1">
          {chanceAfter.map((chance, k) => (
            <button
              key={k}
              className="group flex h-full min-w-0 flex-1 flex-col justify-end"
              onClick={() => setStep(2 * k)}
              aria-label={`${t.grover.rounds(k)}: ${percent(chance)}`}
              aria-pressed={step === 2 * k}
            >
              <span className={`w-full group-hover:bg-prob ${round === k ? 'bg-prob' : 'bg-prob/50'}`} style={{ height: `${chance * 100}%` }} />
              <span className={`w-full border-t border-line pt-1 font-mono text-sm ${round === k ? 'bg-ink text-paper' : 'text-muted'}`}>{k}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">{t.grover.chartHint}</p>
        <h2 className="mt-6 text-lg font-semibold">{t.grover.whyTitle}</h2>
        <p className="mt-1">{t.grover.notParallel}</p>
        <p className="mt-2">{t.grover.why}</p>
        <a className="link mt-3 inline-block py-1" href={`#/play/${encodeCircuit(circuitFromStages(n, groverStages(target, optimalRounds(n))))}`}>
          {t.grover.openCircuit}
        </a>
      </section>
    </div>
  );
}
