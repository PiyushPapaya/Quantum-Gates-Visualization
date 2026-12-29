import { useState } from 'react';
import { Link2 } from 'lucide-react';
import { circuitFromStages, decodeCircuit, encodeCircuit } from '../circuit/circuit';
import { groverStages } from '../quantum/grover';
import { useI18n } from '../i18n';
import Workbench from '../components/Workbench';

const STARTER = '2~H0';
const PRESETS = {
  superposition: () => decodeCircuit('1~H0'),
  interference: () => decodeCircuit('1~H0~Z0~H0'),
  bell: () => decodeCircuit('2~H0~CNOT01'),
  ghz: () => decodeCircuit('3~H0~CNOT01~CNOT12'),
  grover: () => circuitFromStages(3, groverStages('101', 2)),
};

export default function Playground({ sharedCircuit }) {
  const { t } = useI18n();
  const [initial] = useState(() => sharedCircuit ?? decodeCircuit(STARTER));
  const [text, setText] = useState(() => encodeCircuit(initial));
  const [copied, setCopied] = useState(null);

  const onChange = ({ circuit }) => {
    const next = encodeCircuit(circuit);
    if (next === text) return;
    setText(next);
    setCopied(null);
    window.history.replaceState(null, '', `#/play/${next}`);
  };

  const share = async () => {
    window.history.replaceState(null, '', `#/play/${text}`);
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(t.playground.shared);
    } catch {
      setCopied(t.playground.shareFailed);
    }
  };

  return (
    <>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-1 sm:mb-5">
        <div className="max-w-2xl">
          <h1 className="text-xl font-bold leading-tight sm:text-3xl">{t.playground.title}</h1>
          <p className="mt-1 hidden sm:block">{t.playground.intro}</p>
        </div>
        <a href="#/lessons/1" className="link py-1">{t.playground.newHere}</a>
      </div>
      <Workbench
        initial={initial}
        onChange={onChange}
        toolbar={({ load }) => (
          <div className="mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                className="field min-w-0 flex-1 sm:flex-none"
                value=""
                aria-label={t.playground.presets}
                onChange={(event) => load(PRESETS[event.target.value]())}
              >
                <option value="" disabled>{t.playground.presets}</option>
                {Object.keys(PRESETS).map((key) => <option key={key} value={key}>{t.playground.presetNames[key]}</option>)}
              </select>
              <button className="button" onClick={share}><Link2 size={18} /><span className="sr-only sm:not-sr-only">{t.playground.share}</span></button>
              <span role="status">{copied}</span>
            </div>
            {text === STARTER && <p className="mt-2 border-l-4 border-target pl-3">{t.playground.tryThis}</p>}
          </div>
        )}
      />
    </>
  );
}
