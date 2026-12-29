import { basisLabel, probabilities } from '../quantum/simulator';
import { useI18n } from '../i18n';

const EPSILON = 1e-6;

// Phase in whole degrees from -179 to 180, or null for amplitude 0
function phaseOf(re, im) {
  if (Math.hypot(re, im) < EPSILON) return null;
  const degrees = Math.round((Math.atan2(im, re) * 180) / Math.PI);
  return degrees === -180 ? 180 : degrees;
}

// One row per basis state. The graphics show `shown`, which may be in the
// middle of an animation, the numbers show `state`, where it ends.
// The row of the basis state `target` is highlighted.
export default function StateTable({ state, shown, shots, target: targetIndex }) {
  const { t, number, percent } = useI18n();
  const target = probabilities(state);
  const moving = shown.n === state.n ? shown : state;
  const chances = probabilities(moving);

  const amplitudeText = (re, im) => {
    const phase = phaseOf(re, im);
    if (phase === null) return '0';
    const size = number(Math.hypot(re, im));
    if (phase === 0) return `+${size}`;
    if (phase === 180) return `−${size}`;
    if (Math.abs(phase) === 90) return `${phase > 0 ? '+' : '−'}${size}i`;
    return size;
  };

  return (
    <table className="w-full table-fixed border-collapse text-left">
      <caption className="sr-only">{t.result.title}</caption>
      <thead>
        <tr className="text-sm text-muted">
          <th scope="col" className={`pb-1 font-medium ${state.n === 4 ? 'w-[4.6rem]' : 'w-16'}`}><span className="sr-only">{t.result.state}</span></th>
          <th scope="col" className="w-[45%] pb-1 font-medium">{t.result.amplitude}</th>
          <th scope="col" className="pb-1 font-medium">{t.result.probability}{shots && ` / ${t.result.measured}`}</th>
        </tr>
      </thead>
      <tbody>
        {target.map((chance, i) => {
          const phase = phaseOf(state.re[i], state.im[i]);
          const movingPhase = phaseOf(moving.re[i], moving.im[i]);
          const size = Math.sqrt(chances[i]);
          const measured = shots ? shots.counts[i] / shots.total : null;
          const label = basisLabel(i, state.n);
          return (
            <tr key={label} className={`h-10 border-t border-line ${i === targetIndex ? 'bg-target/25' : ''}`}>
              <th scope="row" className={`font-mono font-medium ${shots?.last === i ? 'underline decoration-2 underline-offset-4' : ''}`}>
                |{label}⟩
              </th>
              <td className="pr-3">
                <div className="flex items-center gap-2">
                  <svg viewBox="-12 -12 24 24" className="h-7 w-7 shrink-0" aria-hidden="true">
                    <circle r="11" className="fill-none stroke-line" strokeWidth="1.5" />
                    {movingPhase !== null && (
                      <g transform={`rotate(${-movingPhase})`} className={movingPhase === 0 ? 'text-ink' : 'text-phase'}>
                        <path d="M-6 0H8M3.5 -4.5L8.5 0L3.5 4.5" className="fill-none stroke-current" strokeWidth="2.2" />
                      </g>
                    )}
                  </svg>
                  <div className="min-w-0 flex-1">
                    <span className={`block whitespace-nowrap font-mono text-sm leading-5 ${phase ? 'font-semibold text-phase' : phase === null ? 'text-muted' : ''}`}>
                      {amplitudeText(state.re[i], state.im[i])}
                      {phase !== null && phase % 90 !== 0 && (
                        <> <span aria-hidden="true">∠{number(phase, 0)}°</span><span className="sr-only">{t.result.phase(phase)}</span></>
                      )}
                    </span>
                    <div className="h-2 bg-line/50">
                      <div className={`h-full ${movingPhase ? 'bg-phase' : 'bg-ink'}`} style={{ width: `${size * 100}%` }} />
                    </div>
                  </div>
                </div>
              </td>
              <td>
                <span className="block whitespace-nowrap font-mono text-sm leading-5">
                  <span className={chance < EPSILON ? 'text-muted' : 'text-prob'}>{percent(chance)}</span>
                  {measured !== null && (
                    <span className="text-muted">
                      <span className="sr-only">, {t.result.measured}: </span>
                      <span aria-hidden="true"> / </span>{percent(measured)}
                    </span>
                  )}
                </span>
                <div className="h-2 bg-line/50">
                  <div className="h-full bg-prob" style={{ width: `${chances[i] * 100}%` }} />
                </div>
                {measured !== null && (
                  <div className="mt-px h-1.5">
                    <div className="h-full bg-muted" style={{ width: `${measured * 100}%` }} />
                  </div>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
