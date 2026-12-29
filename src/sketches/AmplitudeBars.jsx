import { basisLabel } from '../quantum/simulator';
import { useI18n } from '../i18n';

// Signed amplitude bars with their mean as a line. `before` draws the bars of
// the previous state as outlines, `target` is highlighted. Real amplitudes only.
export default function AmplitudeBars({ amplitudes, before, target, height = 'h-64' }) {
  const { t, number } = useI18n();
  const values = Array.from(amplitudes);
  const n = Math.log2(values.length);
  const mean = values.reduce((sum, a) => sum + a, 0) / values.length;
  const barStyle = (a) => ({ top: `${50 - Math.max(a, 0) * 50}%`, height: `${Math.abs(a) * 50}%` });
  const description = values.map((a, i) => `${basisLabel(i, n)} ${number(a)}`).join(', ');

  return (
    <div className="flex py-2" role="img" aria-label={`${t.grover.barsLabel}: ${description}. ${t.grover.mean} ${number(mean)}`}>
      <div className={`relative ${height} w-8 shrink-0 font-mono text-sm text-muted`}>
        <span className="absolute -top-2">+1</span>
        <span className="absolute top-1/2 -translate-y-1/2">0</span>
        <span className="absolute -bottom-2">−1</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className={`relative flex ${height} gap-px border-y border-line sm:gap-1`}>
          <div className="absolute inset-x-0 top-1/2 h-px bg-ink" />
          {values.map((a, i) => (
            <div key={i} className="relative flex-1">
              <div
                className={`absolute inset-x-[8%] border transition-all duration-700 ${
                  i === target ? 'border-ink bg-target' : 'border-muted bg-muted'
                }`}
                style={barStyle(a)}
              />
              {before && <div className="absolute inset-x-0 border-2 border-dashed border-ink/60" style={barStyle(before[i])} />}
            </div>
          ))}
          <div className="absolute inset-x-0 border-t-2 border-dashed border-prob transition-all duration-700" style={{ top: `${50 - mean * 50}%` }} />
        </div>
        <div className="mt-1 flex gap-px sm:gap-1" aria-hidden="true">
          {values.map((_, i) => (
            <div key={i} className={`flex flex-1 justify-center font-mono text-sm ${i === target ? 'font-bold' : 'text-muted'}`}>
              <span className={n > 2 ? '[writing-mode:vertical-rl]' : ''}>{basisLabel(i, n)}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-prob" aria-hidden="true">
          <span className="w-7 border-t-2 border-dashed border-prob" />{t.grover.mean} {number(mean)}
        </p>
      </div>
    </div>
  );
}
