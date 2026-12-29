import { useState } from 'react';
import { useI18n } from '../i18n';

// Queries needed for lists of 2^2 to 2^20 entries
export default function Comparison({ n }) {
  const { t, number } = useI18n();
  const [exponent, setExponent] = useState(n);
  const size = 2 ** exponent;
  const classical = size / 2;
  const grover = Math.floor((Math.PI / 4) * Math.sqrt(size));
  const rows = [
    [t.home.classical, classical, 'bg-muted'],
    [t.home.quantum, grover, 'bg-prob'],
  ];
  return (
    <section className="mt-4 border-t border-line pt-4">
      <h2 className="text-lg font-semibold">{t.home.comparison}</h2>
      <label className="mt-1 flex flex-wrap items-center gap-x-3">
        {t.home.listSize}
        <input type="range" min="2" max="20" value={exponent} className="h-11 min-w-[6rem] flex-1" aria-valuetext={number(size, 0)}
          onChange={(event) => setExponent(Number(event.target.value))} />
        <output className="w-20 text-right font-mono">{number(size, 0)}</output>
      </label>
      {rows.map(([name, count, color]) => (
        <div key={name} className="mt-2">
          <div className="flex justify-between gap-2"><span>{name}</span><strong>{t.home.queries(number(count, 0))}</strong></div>
          <div className="mt-1 h-3 bg-line/50"><div className={`h-full min-w-[2px] ${color}`} style={{ width: `${(count / classical) * 100}%` }} /></div>
        </div>
      ))}
      <p className="mt-2 text-sm text-muted">{t.home.queriesNote}</p>
    </section>
  );
}
