import { basisLabel } from '../quantum/simulator';
import { useI18n } from '../i18n';

export default function MeasurePanel({ n, shots, onMeasure, onReset }) {
  const { t } = useI18n();
  return (
    <div className="mt-4 border-t border-line pt-4">
      <h2 className="text-lg font-semibold">{t.result.measureTitle}</h2>
      <p className="mt-1">{t.result.measureIntro}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[1, 100, 1000].map((count) => (
          <button key={count} className="button" onClick={() => onMeasure(count)}>{t.result.shots(count)}</button>
        ))}
      </div>
      <div className="mt-2 flex min-h-11 flex-wrap items-center gap-x-4">
        {shots && (
          <>
            <span className="font-semibold">{t.result.lastShot(basisLabel(shots.last, n))}</span>
            <span className="text-muted">{t.result.total(shots.total)}</span>
            <button className="link min-h-11" onClick={onReset}>{t.result.resetShots}</button>
          </>
        )}
      </div>
    </div>
  );
}
