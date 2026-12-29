import { Suspense, useMemo, useState } from 'react';
import { applyFraction, blochVector, measure, runCircuit } from '../quantum/simulator';
import { useAnimatedState } from '../hooks/useAnimatedState';
import { useI18n } from '../i18n';
import { BlochSphere, WebGLBoundary } from '../components/BlochPanel';

function Topic({ title, text, wide, children }) {
  return (
    <section className={`panel min-w-0 ${wide ? 'grid gap-x-8 md:col-span-2 md:grid-cols-2 xl:col-span-3' : 'flex flex-col'}`}>
      <div>
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="mt-1">{text}</p>
      </div>
      <div className="mt-4 flex flex-1 flex-col justify-end">{children}</div>
    </section>
  );
}

function Slider({ label, output, ...input }) {
  return (
    <label className="mt-2 flex flex-wrap items-center gap-x-3">
      {label}
      <input type="range" className="h-11 min-w-[4rem] flex-1" aria-valuetext={output} {...input} />
      {output && <output className="w-14 text-right font-mono">{output}</output>}
    </label>
  );
}

function KetSketch() {
  const { t } = useI18n();
  return (
    <svg viewBox="0 0 400 170" className="mx-auto w-full max-w-md" aria-hidden="true">
      <g className="fill-none stroke-ink" strokeWidth="5"><path d="M110 25V105M282 25L306 65L282 105" /></g>
      {[...'101'].map((bit, i) => (
        <g key={i} transform={`translate(${148 + i * 52} 0)`}>
          <text y="83" textAnchor="middle" fontSize="58" className="fill-ink font-mono">{bit}</text>
          <path d="M0 98V122" className="stroke-prob" strokeWidth="2.5" />
          <text y="142" textAnchor="middle" fontSize="19" className="fill-prob font-mono">q{i}</text>
        </g>
      ))}
      <text x="365" y="70" textAnchor="middle" fontSize="17" className="fill-muted">{t.theory.ketState}</text>
    </svg>
  );
}

function SquareSketch() {
  const { t, number, percent } = useI18n();
  const [degrees, setDegrees] = useState(35);
  const amplitudes = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  return (
    <>
      <svg viewBox="0 0 400 200" className="mx-auto w-full max-w-md" aria-hidden="true">
        {amplitudes.map((a, i) => (
          <g key={i} transform={`translate(${30 + i * 195} 160)`}>
            <rect y="-150" width="150" height="150" className="fill-none stroke-line" strokeWidth="1.5" strokeDasharray="5 5" />
            <rect y={-150 * a} width={150 * a} height={150 * a} className="fill-prob/30 stroke-prob" strokeWidth="2" />
            <path d={`M0 0H${150 * a}`} className="stroke-ink" strokeWidth="6" />
            {a > 0.35 && <text x={75 * a} y={-75 * a + 6} textAnchor="middle" fontSize="18" className="fill-ink">{percent(a * a, 0)}</text>}
            <text y="28" fontSize="18" className="fill-ink font-mono">|{i}⟩: {number(a)}</text>
          </g>
        ))}
      </svg>
      <Slider label={t.theory.squareSlider} min="0" max="90" value={degrees} onChange={(event) => setDegrees(Number(event.target.value))} />
    </>
  );
}

const wavePath = (height, y0) =>
  `M${Array.from({ length: 101 }, (_, i) => `${i * 4} ${(y0 - height(i / 100)).toFixed(1)}`).join('L')}`;

function WaveSketch() {
  const { t, number } = useI18n();
  const [degrees, setDegrees] = useState(0);
  const phase = (degrees * Math.PI) / 180;
  const first = (x) => 20 * Math.sin(4 * Math.PI * x);
  const second = (x) => 20 * Math.sin(4 * Math.PI * x + phase);
  return (
    <>
      <svg viewBox="0 0 400 200" className="mx-auto w-full max-w-md" aria-hidden="true">
        {[28, 78, 152].map((y) => <path key={y} d={`M0 ${y}H400`} className="stroke-line" strokeWidth="1.5" />)}
        <g className="fill-none" strokeWidth="3">
          <path d={wavePath(first, 28)} className="stroke-ink" />
          <path d={wavePath(second, 78)} className="stroke-phase" />
          <path d={wavePath((x) => first(x) + second(x), 152)} className="stroke-prob" strokeWidth="4" />
        </g>
        <text x="2" y="110" fontSize="16" className="fill-prob">{t.theory.waveSum}</text>
      </svg>
      <Slider label={t.theory.waveSlider} output={`${number(degrees, 0)}°`} min="0" max="360" step="10" value={degrees}
        onChange={(event) => setDegrees(Number(event.target.value))} />
    </>
  );
}

function TreeSketch() {
  const place = (level, i) => [(400 * (i + 0.5)) / 2 ** level, 18 + level * 55];
  return (
    <svg viewBox="0 0 400 200" className="mx-auto w-full max-w-md" aria-hidden="true">
      {[1, 2, 3].flatMap((level) => Array.from({ length: 2 ** level }, (_, i) => {
        const [x, y] = place(level, i);
        const [px, py] = place(level - 1, i >> 1);
        return (
          <g key={`${level}-${i}`}>
            <path d={`M${px} ${py + 6}L${x} ${y - 16}`} className="stroke-line" strokeWidth="2" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="17" className="fill-ink font-mono">{i.toString(2).padStart(level, '0')}</text>
          </g>
        );
      }))}
      <circle cx="200" cy="18" r="6" className="fill-ink" />
    </svg>
  );
}

const PAIRS = 12;
const PAIR_STATES = {
  entangled: runCircuit(2, [{ gate: 'H', qubits: [0] }, { gate: 'CNOT', qubits: [0, 1] }]).at(-1),
  independent: runCircuit(2, [{ gate: 'H', qubits: [0] }, { gate: 'H', qubits: [1] }]).at(-1),
};

function PairSketch() {
  const { t } = useI18n();
  const draw = (kind) => ({ kind, results: Array.from({ length: PAIRS }, () => measure(PAIR_STATES[kind])) });
  const [{ kind, results }, setSample] = useState(() => draw('entangled'));
  const agree = results.filter((result) => result === 0b00 || result === 0b11).length;
  return (
    <>
      <svg viewBox="0 0 400 130" className="mx-auto w-full max-w-md" aria-hidden="true">
        {[0, 1].map((q) => <text key={q} x="0" y={38 + q * 62} fontSize="17" className="fill-muted font-mono">q{q}</text>)}
        {results.map((result, i) => {
          const bits = [result >> 1, result & 1];
          const x = 42 + i * 31;
          return (
            <g key={i}>
              {bits[0] === bits[1] && <path d={`M${x} 32V94`} className="stroke-prob" strokeWidth="4" />}
              {bits.map((bit, q) => (
                <g key={q} transform={`translate(${x} ${32 + q * 62})`}>
                  <circle r="13" className={bit ? 'fill-ink stroke-ink' : 'fill-surface stroke-ink'} strokeWidth="2" />
                  <text y="6" textAnchor="middle" fontSize="16" className={`font-mono ${bit ? 'fill-paper' : 'fill-ink'}`}>{bit}</text>
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      <p role="status" className="font-semibold">{t.theory.pairAgree(agree, PAIRS)}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {[['entangled', t.theory.pairEntangled], ['independent', t.theory.pairIndependent]].map(([key, name]) => (
          <button key={key} className={key === kind ? 'button-primary' : 'button'} aria-pressed={key === kind} onClick={() => setSample(draw(key))}>{name}</button>
        ))}
        <button className="button" onClick={() => setSample(draw(kind))}>{t.theory.pairAgain}</button>
      </div>
    </>
  );
}

function SphereSketch() {
  const { t, number } = useI18n();
  const [gates, setGates] = useState([]);
  const [azimuth, setAzimuth] = useState(0.5);
  const ops = useMemo(() => gates.map((gate) => ({ gate, qubits: [0] })), [gates]);
  const states = useMemo(() => runCircuit(1, ops), [ops]);
  const shown = useAnimatedState(states, ops.length, (i, x) => applyFraction(states[i], ops[i], x));
  const vector = blochVector(shown, 0);
  const end = blochVector(states.at(-1), 0);
  return (
    <>
      <div className="h-44" aria-hidden="true">
        <WebGLBoundary>
          <Suspense fallback={null}>
            <BlochSphere vector={vector} azimuth={azimuth} onTurn={(delta) => setAzimuth((a) => a + delta)} />
          </Suspense>
        </WebGLBoundary>
      </div>
      <p role="status" className="text-center font-mono text-sm">x {number(end.x)} · y {number(end.y)} · z {number(end.z)}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {['H', 'X', 'Y', 'Z', 'S', 'T'].map((gate) => (
          <button key={gate} className="button-icon font-mono" title={t.editor.gateNames[gate]} aria-label={t.editor.gateNames[gate]} onClick={() => setGates([...gates, gate])}>{gate}</button>
        ))}
        <button className="button" onClick={() => setGates([])} disabled={!gates.length}>{t.theory.blochReset}</button>
      </div>
    </>
  );
}

function DecaySketch() {
  const { t } = useI18n();
  const [time, setTime] = useState(0);
  const length = Math.exp(-time / 30); // loss of phase, drawn as an exponential decay
  return (
    <>
      <svg viewBox="0 0 400 180" className="mx-auto w-full max-w-md" aria-hidden="true">
        <circle cx="90" cy="85" r="70" className="fill-none stroke-line" strokeWidth="2" />
        <path d={`M90 85L${90 + 70 * length * 0.8} ${85 - 70 * length * 0.6}`} className="stroke-ink" strokeWidth="5" />
        <circle cx={90 + 70 * length * 0.8} cy={85 - 70 * length * 0.6} r="7" className="fill-phase" />
        <path d="M200 15V155H390" className="fill-none stroke-muted" strokeWidth="2" />
        <path d={`M${Array.from({ length: 61 }, (_, i) => `${200 + i * 3} ${155 - 135 * Math.exp((-i * 100) / 60 / 30)}`).join('L')}`} className="fill-none stroke-ink" strokeWidth="3" />
        <circle cx={200 + time * 1.8} cy={155 - 135 * length} r="7" className="fill-phase" />
        <text x="380" y="174" textAnchor="end" fontSize="16" className="fill-muted">{t.theory.decaySlider}</text>
      </svg>
      <p className="text-sm text-muted">{t.theory.decayEquator}</p>
      <Slider label={t.theory.decaySlider} min="0" max="100" value={time} onChange={(event) => setTime(Number(event.target.value))} />
    </>
  );
}

export default function Theory() {
  const { t } = useI18n();
  const topics = [
    ['ket', KetSketch], ['square', SquareSketch], ['wave', WaveSketch], ['tree', TreeSketch],
    ['bloch', SphereSketch], ['pair', PairSketch], ['decay', DecaySketch],
  ];
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">{t.theory.title}</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2 lg:gap-4 xl:grid-cols-3">
        {topics.map(([key, Sketch]) => (
          <Topic key={key} title={t.theory[`${key}Title`]} text={t.theory[key]} wide={key === 'decay'}><Sketch /></Topic>
        ))}
      </div>
    </section>
  );
}
