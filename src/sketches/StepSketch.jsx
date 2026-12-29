import { useRef } from 'react';
import { basisLabel } from '../quantum/simulator';
import { useI18n } from '../i18n';
import AmplitudeBars from './AmplitudeBars';

const STAR = 'M0 -9L2.6 -3.2L8.8 -2.6L4.1 1.6L5.5 7.8L0 4.5L-5.5 7.8L-4.1 1.6L-8.8 -2.6L-2.6 -3.2Z';

// Every entry as a box. A measurement opens one of them.
function Boxes({ n, target, opened }) {
  const count = 2 ** n;
  const perRow = Math.min(count, 8);
  const rows = count / perRow;
  return (
    <svg viewBox={`0 0 ${perRow * 56} ${rows * 72}`} className="mx-auto w-full" style={{ maxWidth: perRow * 64 }} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const isOpen = i === opened;
        const closed = opened !== undefined && !isOpen;
        return (
          <g key={i} transform={`translate(${(i % perRow) * 56 + 28} ${Math.floor(i / perRow) * 72 + 26})`} className={closed ? 'opacity-50' : ''}>
            <rect x="-21" y="-14" width="42" height="34" rx="3" className={isOpen ? 'fill-prob/25 stroke-prob' : 'fill-paper stroke-ink'} strokeWidth="2" />
            <path d={isOpen ? 'M-21 -14L-14 -25H28L21 -14' : 'M-21 -4H21'} className={`fill-none ${isOpen ? 'stroke-prob' : 'stroke-ink'}`} strokeWidth="2" />
            {i === target && <path d={STAR} transform="translate(0 8)" className="fill-target stroke-ink" strokeWidth="1.2" />}
            <text y="38" textAnchor="middle" fontSize="15" className="fill-ink font-mono">{basisLabel(i, n)}</text>
          </g>
        );
      })}
    </svg>
  );
}

// One full amplitude spread evenly over all entries, drawn to scale
function Split({ n }) {
  const count = 2 ** n;
  const height = 110;
  const width = 230 / count;
  return (
    <svg viewBox="0 0 420 140" className="mx-auto w-full max-w-lg" aria-hidden="true">
      <rect x="20" y={120 - height} width="26" height={height} className="fill-ink" />
      <path d="M10 120H410" className="stroke-line" strokeWidth="2" />
      <path d="M70 65H140M130 56L141 65L130 74" className="fill-none stroke-muted" strokeWidth="3" />
      <text x="104" y="48" textAnchor="middle" fontSize="20" className="fill-ink font-mono">H</text>
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={170 + i * width} y={120 - height / Math.sqrt(count)} width={width * 0.75} height={height / Math.sqrt(count)} className="fill-ink" />
      ))}
    </svg>
  );
}

// The state as an arrow in the plane of "target" (up) and "all others" (right).
// Its coordinates come from the simulated amplitudes.
function Plane({ amplitudes, start, target, phase }) {
  const { t } = useI18n();
  const angleOf = (values) => {
    const others = Array.from(values).reduce((sum, a, i) => (i === target ? sum : sum + a), 0);
    return (Math.atan2(values[target], others / Math.sqrt(values.length - 1)) * 180) / Math.PI;
  };
  // Keep turning the short way round instead of jumping at 180 degrees
  const last = useRef(0);
  const raw = angleOf(amplitudes);
  const angle = raw + 360 * Math.round((last.current - raw) / 360);
  last.current = angle;
  const mirror = phase === 'marking' ? 0 : angleOf(start);

  return (
    <svg viewBox="-150 -128 300 256" className="mx-auto w-full max-w-sm" aria-hidden="true">
      <circle r="100" className="fill-none stroke-line" strokeWidth="1.5" />
      <path d="M-112 0H112M0 112V-112" className="stroke-muted" strokeWidth="1.5" />
      <text x="0" y="-115" textAnchor="middle" fontSize="15" className="fill-ink">{t.home.sketch.planeTarget}</text>
      <text x="148" y="18" textAnchor="end" fontSize="15" className="fill-ink">{t.home.sketch.planeRest}</text>
      <path d="M-112 0H112" transform={`rotate(${-mirror})`} className="stroke-prob" strokeWidth="3" strokeDasharray="7 5" />
      <g className="text-ink transition-transform duration-700" style={{ transform: `rotate(${-angle}deg)` }}>
        <path d="M0 0H92" className="stroke-current" strokeWidth="5" />
        <path d="M102 0L84 -9V9Z" className="fill-current" />
      </g>
      <circle r="5" className="fill-ink" />
    </svg>
  );
}

export default function StepSketch({ phase, states, index, target, measured }) {
  const { t } = useI18n();
  const text = t.home.sketch;
  const { n } = states[0];
  const caption = 'mt-1 text-center text-sm text-muted';

  if (phase === 'init') return <figure><Boxes n={n} target={target} /><figcaption className={caption}>{text.boxes}</figcaption></figure>;
  if (phase === 'superposition') return <figure><Split n={n} /><figcaption className={caption}>{text.split}</figcaption></figure>;
  if (phase === 'measurement') {
    return <figure><Boxes n={n} target={target} opened={measured} /><figcaption className={caption}>{text.opened}</figcaption></figure>;
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <figure className="min-w-0">
        <figcaption className="mb-2 font-semibold">{text.bars}</figcaption>
        <AmplitudeBars
          amplitudes={states[index].re} before={phase === 'amplification' ? states[index - 1].re : null} target={target} height="h-52"
        />
      </figure>
      <figure className="min-w-0">
        <figcaption className="font-semibold">{text.plane}</figcaption>
        <Plane amplitudes={states[index].re} start={states[1].re} target={target} phase={phase} />
        <p className="text-sm text-muted">{phase === 'marking' ? text.planeMarking : text.planeAmplification}</p>
      </figure>
    </div>
  );
}
