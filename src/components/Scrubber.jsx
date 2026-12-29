import { useEffect, useState } from 'react';
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useI18n } from '../i18n';

const STEP_TIME = 1400;

export default function Scrubber({ step, total, setStep }) {
  const { t } = useI18n();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    if (step >= total) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setStep(step + 1), STEP_TIME);
    return () => clearTimeout(timer);
  }, [playing, step, total]);

  const goTo = (next) => {
    setPlaying(false);
    setStep(next);
  };
  const togglePlay = () => {
    if (!playing && step >= total) setStep(0);
    setPlaying(!playing);
  };
  const button = (Icon, name, onClick, disabled, extra = '') => (
    <button className={`button-icon shrink-0 ${extra}`} onClick={onClick} disabled={disabled} aria-label={name} title={name}>
      <Icon size={20} />
    </button>
  );

  return (
    <div className="flex items-center gap-1.5">
      {button(ChevronFirst, t.scrubber.first, () => goTo(0), step === 0, 'hidden sm:inline-flex')}
      {button(ChevronLeft, t.scrubber.back, () => goTo(step - 1), step === 0)}
      {button(playing ? Pause : Play, playing ? t.scrubber.pause : t.scrubber.play, togglePlay, total === 0)}
      {button(ChevronRight, t.scrubber.forward, () => goTo(step + 1), step >= total)}
      {button(ChevronLast, t.scrubber.last, () => goTo(total), step >= total, 'hidden sm:inline-flex')}
      <input
        type="range" min="0" max={total} value={step} disabled={total === 0}
        onChange={(event) => goTo(Number(event.target.value))}
        aria-label={t.scrubber.label} aria-valuetext={t.scrubber.position(step, total)}
        className="mx-1 h-11 min-w-0 flex-1"
      />
      <span className="shrink-0 text-sm tabular-nums text-muted sm:min-w-[8.5rem] sm:text-right">{t.scrubber.position(step, total)}</span>
    </div>
  );
}
