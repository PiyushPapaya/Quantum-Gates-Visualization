import { useState } from 'react';
import { useI18n } from '../i18n';

// Direction of oscillation as a double arrow, 0 degrees is horizontal
function Direction({ angle, className }) {
  return (
    <g transform={`rotate(${-angle})`} className={className}>
      <path d="M-34 0H34M26 -7L34 0L26 7M-26 -7L-34 0L-26 7" className="fill-none stroke-current" strokeWidth="4" />
    </g>
  );
}

const PHOTON = 'fill-target stroke-ink';

function SourceSketch() {
  const { labels } = useI18n().t.light;
  return (
    <svg viewBox="0 0 400 190" className="mx-auto w-full max-w-md" aria-hidden="true">
      <rect x="10" y="70" width="80" height="44" rx="4" className="fill-paper stroke-ink" strokeWidth="2" />
      <text x="50" y="98" textAnchor="middle" fontSize="17" className="fill-ink">{labels.laser}</text>
      <path d="M90 92H170" className="stroke-phase" strokeWidth="4" />
      <path d="M170 60L215 72V124L170 112Z" className="fill-prob/25 stroke-prob" strokeWidth="2" />
      <text x="192" y="152" textAnchor="middle" fontSize="17" className="fill-ink">{labels.crystal}</text>
      <path d="M215 92L330 52M215 92L330 132" className="stroke-muted" strokeWidth="2" strokeDasharray="6 5" />
      <circle cx="338" cy="49" r="9" className={PHOTON} strokeWidth="2" />
      <circle cx="338" cy="135" r="9" className={PHOTON} strokeWidth="2" />
      <text x="338" y="98" textAnchor="middle" fontSize="17" className="fill-ink">{labels.pair}</text>
    </svg>
  );
}

function SplitterSketch() {
  const { labels } = useI18n().t.light;
  return (
    <svg viewBox="0 0 400 190" className="mx-auto w-full max-w-md" aria-hidden="true">
      <path d="M20 135H370M160 135V20" className="stroke-muted" strokeWidth="2" strokeDasharray="6 5" />
      <g transform="translate(55 135) scale(0.62)"><Direction angle={45} className="text-ink" /></g>
      <rect x="130" y="105" width="60" height="60" className="fill-prob/25 stroke-prob" strokeWidth="2" />
      <path d="M130 165L190 105" className="stroke-prob" strokeWidth="2" />
      <g transform="translate(290 135) scale(0.62)"><Direction angle={0} className="text-ink" /></g>
      <g transform="translate(160 52) scale(0.62)"><Direction angle={90} className="text-ink" /></g>
      <text x="290" y="168" textAnchor="middle" fontSize="17" className="fill-ink">{labels.horizontal}, 0</text>
      <text x="182" y="58" fontSize="17" className="fill-ink">{labels.vertical}, 1</text>
    </svg>
  );
}

function DetectorSketch() {
  const { labels } = useI18n().t.light;
  return (
    <svg viewBox="0 0 400 190" className="mx-auto w-full max-w-md" aria-hidden="true">
      <path d="M15 90H85" className="stroke-muted" strokeWidth="2" strokeDasharray="6 5" />
      <circle cx="96" cy="90" r="9" className={PHOTON} strokeWidth="2" />
      <path d="M130 45H205V65H130V85H205V105H130V125H215" className="fill-none stroke-ink" strokeWidth="5" />
      <circle cx="130" cy="90" r="15" className="fill-phase/30 stroke-phase" strokeWidth="2" />
      <path d="M245 125H285L298 50C305 90 315 118 340 125H385" className="fill-none stroke-prob" strokeWidth="3" />
      <text x="315" y="153" textAnchor="middle" fontSize="17" className="fill-ink">{labels.signal}</text>
    </svg>
  );
}

const PART_SKETCHES = [SourceSketch, SplitterSketch, DetectorSketch];

const ATTEMPTS = 45;
const drawAttempts = () => Array.from({ length: ATTEMPTS }, () => Math.random() < 1 / 9);

function AttemptsSketch() {
  const { t } = useI18n();
  const [attempts, setAttempts] = useState(drawAttempts);
  return (
    <div>
      <svg viewBox="0 0 400 150" className="mx-auto w-full max-w-md" aria-hidden="true">
        {attempts.map((worked, i) => (
          <g key={i} transform={`translate(${24 + (i % 15) * 25} ${25 + Math.floor(i / 15) * 48})`}>
            <circle r="9.5" className={worked ? 'fill-prob stroke-prob' : 'fill-none stroke-muted'} strokeWidth="2" />
            {worked
              ? <path d="M-4.5 0L-1 4L5 -4" className="fill-none stroke-surface" strokeWidth="2.5" />
              : <path d="M-3.5 -3.5L3.5 3.5M3.5 -3.5L-3.5 3.5" className="stroke-muted" strokeWidth="1.5" />}
          </g>
        ))}
      </svg>
      <p role="status" className="font-semibold">{t.light.czCount(attempts.filter(Boolean).length, ATTEMPTS)}</p>
      <button className="button mt-2" onClick={() => setAttempts(drawAttempts())}>{t.light.czAgain}</button>
    </div>
  );
}

function PlateSketch() {
  const { t, number } = useI18n();
  const [plate, setPlate] = useState(22.5);
  // A half-wave plate mirrors the polarization at its axis: 0 becomes 2 * plate
  const output = 2 * plate;
  const radians = (output * Math.PI) / 180;
  const stations = [[65, t.light.before], [210, t.light.plate], [355, t.light.after]];
  return (
    <div>
      <svg viewBox="0 0 420 130" className="mx-auto w-full max-w-xl" aria-hidden="true">
        <path d="M5 55H415" className="stroke-line" strokeWidth="2" strokeDasharray="6 5" />
        {stations.map(([x, label], i) => (
          <g key={label} transform={`translate(${x} 55)`}>
            <circle r="42" className={i === 1 ? 'fill-paper stroke-ink' : 'fill-surface stroke-line'} strokeWidth="2" />
            {i === 0 && <Direction angle={0} className="text-ink" />}
            {i === 1 && <path d="M-42 0H42" transform={`rotate(${-plate})`} className="stroke-ink" strokeWidth="2" strokeDasharray="5 4" />}
            {i === 2 && <Direction angle={output} className="text-prob" />}
            <text y="67" textAnchor="middle" fontSize="17" className="fill-ink">{label}</text>
          </g>
        ))}
      </svg>
      <label className="mt-3 flex flex-wrap items-center gap-x-3">
        {t.light.plateAngle}
        <input
          type="range" min="0" max="45" step="2.5" value={plate} className="h-11 min-w-[8rem] flex-1"
          aria-valuetext={`${number(plate, 1)}°`} onChange={(event) => setPlate(Number(event.target.value))}
        />
        <output className="w-16 text-right font-mono">{number(plate, 1)}°</output>
      </label>
      <p className="font-semibold">{t.light.plateResult(number(Math.cos(radians)), number(Math.sin(radians)))}</p>
      <p>{t.light.plateGates[plate] ?? t.light.plateOther}</p>
    </div>
  );
}

export default function Light() {
  const { t } = useI18n();
  const wide = 'panel grid min-w-0 gap-4 md:col-span-2 md:grid-cols-2 md:gap-8 xl:col-span-3';
  return (
    <section>
      <h2 className="text-2xl font-bold">{t.light.title}</h2>
      <p className="mt-1 max-w-3xl">{t.light.intro}</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2 lg:gap-4 xl:grid-cols-3">
        <section className={wide}>
          <div>
            <h3 className="text-xl font-semibold">{t.light.plateTitle}</h3>
            <p className="mt-1">{t.light.plateIntro}</p>
          </div>
          <PlateSketch />
        </section>
        {t.light.parts.map(([name, text], i) => {
          const Sketch = PART_SKETCHES[i];
          return (
            <section key={name} className="panel min-w-0">
              <h3 className="text-xl font-semibold">{name}</h3>
              <Sketch />
              <p className="mt-2">{text}</p>
            </section>
          );
        })}
        <section className={wide}>
          <div>
            <h3 className="text-xl font-semibold">{t.light.czTitle}</h3>
            {t.light.cz.map((text) => <p key={text} className="mt-2">{text}</p>)}
          </div>
          <AttemptsSketch />
        </section>
        <section className="panel min-w-0 md:col-span-2 xl:col-span-3">
          <h3 className="text-xl font-semibold">{t.light.whyTitle}</h3>
          <p className="mt-1 max-w-3xl">{t.light.why}</p>
        </section>
      </div>
    </section>
  );
}
