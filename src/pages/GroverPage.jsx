import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { applyFraction, basisLabel, halfTurn, probabilities, zeroState } from '../quantum/simulator';
import { groverStages, optimalRounds, runGrover } from '../quantum/grover';
import { circuitFromStages, encodeCircuit } from '../circuit/circuit';
import { useAnimatedState } from '../hooks/useAnimatedState';
import { useShots } from '../hooks/useShots';
import { useI18n } from '../i18n';
import BlochPanel from '../components/BlochPanel';
import MeasurePanel from '../components/MeasurePanel';
import StageCircuit from '../components/StageCircuit';
import StateTable from '../components/StateTable';
import { GRID } from '../components/Workbench';
import Comparison from '../sketches/Comparison';
import StepSketch from '../sketches/StepSketch';
import Theory from './Theory';
import Light from './Light';

const DEFAULT_TARGET = { 2: '11', 3: '101', 4: '1010' };
const MAX_ROUNDS = 4; // more would exceed the column limit of the playground
const PLAY_TIME = 3000;

// The state after a measurement gave the basis state `index`
function collapsed(n, index) {
  const state = zeroState(n);
  state.re[0] = 0;
  state.re[index] = 1;
  return state;
}

export default function GroverPage() {
  const { t, percent } = useI18n();
  const [target, setTarget] = useState(DEFAULT_TARGET[3]);
  const [rounds, setRounds] = useState(optimalRounds(3));
  const [step, setStep] = useState(0); // 0 is the start, then one per stage, then the measurement
  const [playing, setPlaying] = useState(false);

  const n = target.length;
  const targetIndex = parseInt(target, 2);
  const stages = useMemo(() => groverStages(target, rounds), [target, rounds]);
  const states = useMemo(() => runGrover(n, stages), [n, stages]);
  const lastStep = stages.length + 1;
  const stateIndex = Math.min(step, stages.length);
  const state = states[stateIndex];
  // The H gates at the start act on each qubit alone, so they are animated one by one.
  // Every other stage is its own inverse, and halfTurn gives the way from one state to the next.
  const shown = useAnimatedState(states, stateIndex, (i, x) => (
    stages[i].phase === 'superposition'
      ? stages[i].columns[0].reduce((current, op) => applyFraction(current, op, x), states[i])
      : halfTurn(states[i], states[i + 1], x)
  ));
  const { shots, runShots, resetShots } = useShots(state);

  const isMeasurement = step === lastStep;
  const measured = isMeasurement ? shots?.last : undefined;
  const phase = step === 0 ? 'init' : isMeasurement ? 'measurement' : stages[step - 1].phase;
  const phaseName = (index) => {
    if (index === 0) return t.home.phases.init;
    if (index === lastStep) return t.home.phases.measurement;
    const stage = stages[index - 1];
    return t.home.phases[stage.phase] + (stage.round ? ` ${stage.round}` : '');
  };

  useEffect(() => {
    if (isMeasurement && !shots) runShots(1);
  }, [isMeasurement, state]);

  useEffect(() => {
    if (!playing) return undefined;
    if (step === lastStep) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setStep(step + 1), PLAY_TIME);
    return () => clearTimeout(timer);
  }, [playing, step, lastStep]);

  const circuitPanel = useRef(null);
  const goTo = (next) => {
    setPlaying(false);
    setStep(next);
  };
  // On phones the settings fill the screen, so the bottom bar brings the circuit into view
  const goToAndShow = (next) => {
    goTo(next);
    if (window.innerWidth < 640) circuitPanel.current.scrollIntoView();
  };
  const configure = (nextTarget, nextRounds) => {
    setTarget(nextTarget);
    setRounds(nextRounds);
    goTo(0);
  };

  const texts = t.home.explain;
  const explanation = {
    init: () => texts.init(n),
    superposition: () => texts.superposition(2 ** n),
    marking: () => texts.marking(target),
    amplification: () => texts.amplification(target, percent(probabilities(state)[targetIndex])),
    measurement: () => {
      if (measured === undefined) return '';
      return measured === targetIndex ? texts.measuredTarget(target) : texts.measuredOther(basisLabel(measured, n));
    },
  }[phase]();
  const choice = (selected) => (selected ? 'button-primary' : 'button');

  return (
    <div className="pb-16">
      <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{t.siteTitle}</h1>
      <p className="mt-1 max-w-2xl">{t.home.subtitle}</p>

      <section className="panel mt-4">
        <h2 className="sr-only">{t.home.configuration}</h2>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <div role="group" aria-labelledby="qubit-count">
            <p id="qubit-count" className="mb-1 text-muted">{t.home.numQubits}</p>
            <div className="flex gap-1.5">
              {[2, 3, 4].map((count) => (
                <button key={count} className={choice(count === n)} aria-pressed={count === n} onClick={() => configure(DEFAULT_TARGET[count], optimalRounds(count))}>
                  {count}<span className="text-sm font-normal">{t.home.entries(2 ** count)}</span>
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="search-target">
            <p id="search-target" className="mb-1 text-muted">{t.home.searchTarget}</p>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 2 ** n }, (_, i) => basisLabel(i, n)).map((label) => (
                <button
                  key={label}
                  className={`button px-2 font-mono ${label === target ? 'border-ink !bg-target font-bold !text-[#18211d]' : ''}`}
                  aria-pressed={label === target}
                  onClick={() => configure(label, rounds)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="round-count">
            <p id="round-count" className="mb-1 text-muted">{t.home.roundCount}</p>
            <div className="flex items-center gap-1.5">
              <button className="button-icon" disabled={rounds === 1} onClick={() => configure(target, rounds - 1)} aria-label={t.home.fewerRounds}><Minus size={20} /></button>
              <span className="w-8 text-center text-lg font-semibold">{rounds}</span>
              <button className="button-icon" disabled={rounds === MAX_ROUNDS} onClick={() => configure(target, rounds + 1)} aria-label={t.home.moreRounds}><Plus size={20} /></button>
              <span className="ml-1 text-sm text-muted">{t.home.roundHint(optimalRounds(n))}</span>
            </div>
          </div>
        </div>

        <h2 className="mt-5 hidden text-muted sm:block">{t.home.steps}</h2>
        <ol className="mt-1 hidden gap-1 sm:flex overflow-x-auto pb-1">
          {Array.from({ length: lastStep + 1 }, (_, i) => (
            <li key={i} className="flex-1">
              <button
                onClick={() => goTo(i)}
                aria-current={i === step ? 'step' : undefined}
                className={`min-h-11 w-full whitespace-nowrap border-t-4 px-2 text-left hover:bg-paper ${
                  i === step ? 'border-ink font-semibold' : i < step ? 'border-muted' : 'border-line text-muted'
                }`}
              >
                {phaseName(i)}
              </button>
            </li>
          ))}
        </ol>
      </section>

      <div className={`${GRID} mt-3 lg:mt-4`}>
        <section ref={circuitPanel} className="panel min-w-0 xl:order-2">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <h2 className="text-lg font-semibold">{t.home.circuit}</h2>
            <p className="hidden text-sm text-muted sm:block">{t.home.circuitHint}</p>
          </div>
          <StageCircuit n={n} stages={stages} step={step} onStep={goTo} />
          <h2 className="mt-2 border-t border-line pt-3 text-xl font-semibold">{phaseName(step)}</h2>
          <p aria-live="polite" className="mt-1 text-lg leading-snug sm:min-h-[4.2em]">{explanation}</p>
          <div className="mt-3">
            <StepSketch phase={phase} states={states} index={stateIndex} target={targetIndex} measured={measured} />
          </div>
          <a className="button mt-4" href={`#/play/${encodeCircuit(circuitFromStages(n, stages))}`}>{t.home.build}</a>
        </section>

        <section className="panel min-w-0 lg:row-span-2 xl:order-3 xl:row-span-1">
          <h2 className="sr-only">{t.result.title}</h2>
          <StateTable state={state} shown={shown} shots={shots} target={targetIndex} />
          <p className="mt-3 text-sm text-muted">{t.result.legend}</p>
          <MeasurePanel n={n} shots={shots} onMeasure={runShots} onReset={resetShots} />
          <Comparison key={n} n={n} />
        </section>

        <BlochPanel state={measured === undefined ? shown : collapsed(n, measured)} />
      </div>

      <Theory />
      <div className="mt-12"><Light /></div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1320px] items-center justify-center gap-2 px-2 py-2">
          <button className="button" onClick={() => goToAndShow(step - 1)} disabled={step === 0}>
            <ChevronLeft size={20} /><span className="sr-only sm:not-sr-only">{t.home.back}</span>
          </button>
          <button
            className="button"
            onClick={() => {
              if (!playing && step === lastStep) setStep(0);
              setPlaying(!playing);
            }}
          >
            {playing ? <Pause size={20} /> : <Play size={20} />}
            <span className="sr-only sm:not-sr-only">{playing ? t.home.pause : t.home.play}</span>
          </button>
          <button className="button-primary" onClick={() => goToAndShow(step + 1)} disabled={step === lastStep}>
            {t.home.forward}<ChevronRight size={20} />
          </button>
          <button className="button" onClick={() => goTo(0)} disabled={step === 0}>
            <RotateCcw size={18} /><span className="sr-only sm:not-sr-only">{t.home.reset}</span>
          </button>
          <span className="ml-1 text-sm text-muted">{t.home.stepOf(step + 1, lastStep + 1)}</span>
        </div>
      </div>
    </div>
  );
}
