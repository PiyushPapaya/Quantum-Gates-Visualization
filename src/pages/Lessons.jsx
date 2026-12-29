import { lazy, Suspense, useId, useState } from 'react';
import { Check } from 'lucide-react';
import { decodeCircuit } from '../circuit/circuit';
import { useI18n } from '../i18n';
import Workbench from '../components/Workbench';
import GroverLab from './GroverLab';
import { LESSONS } from './lessonData';

const Formula = lazy(() => import('../components/Formula'));

export const LESSON_COUNT = LESSONS.length;

export function LessonList() {
  const { t } = useI18n();
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.lessons.title}</h1>
      <p className="mt-2 text-lg">{t.lessons.intro}</p>
      <ol className="mt-6 border-t border-line">
        {t.lessons.items.map((item, i) => (
          <li key={item.title} className="border-b border-line">
            <a href={`#/lessons/${i + 1}`} className="flex gap-4 px-2 py-4 hover:bg-surface">
              <span className="w-6 font-mono text-lg text-muted">{i + 1}</span>
              <span>
                <span className="text-lg font-semibold">{item.title}</span>
                <span className="mt-0.5 block text-muted">{item.idea[0]}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function LessonPage({ index }) {
  const { t } = useI18n();
  const lesson = LESSONS[index];
  const text = t.lessons.items[index];
  const isLast = index === LESSONS.length - 1;
  const [solved, setSolved] = useState(false);
  const [start] = useState(() => lesson.start && decodeCircuit(lesson.start));

  const task = (
    <div role="status" className={`mb-4 border-l-4 pl-3 ${solved ? 'border-prob' : 'border-target'}`}>
      <p className="text-lg"><strong>{t.lessons.task}:</strong> {text.task}</p>
      {solved && (
        <p className="mt-1 text-lg">
          <Check size={20} className="mr-1 inline text-prob" aria-hidden="true" />
          <strong>{t.lessons.taskDone}</strong> {text.done}
        </p>
      )}
    </div>
  );

  return (
    <>
      <div className="max-w-3xl">
        <a href="#/lessons" className="link py-1">{t.lessons.all}</a>
        <p className="mt-4 text-muted">{t.lessons.lesson(index + 1)}</p>
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{text.title}</h1>
        {text.idea.map((paragraph) => <p key={paragraph} className="mt-3 text-lg">{paragraph}</p>)}
        <Question lesson={lesson} text={text} />
      </div>

      <div className="mt-6">
        {start ? (
          <Workbench
            initial={start}
            gates={lesson.gates}
            fixedQubits
            onChange={(result) => { if (lesson.goal(result)) setSolved(true); }}
            toolbar={() => task}
          />
        ) : (
          <GroverLab task={task} onSolved={() => setSolved(true)} />
        )}
      </div>

      <div className="mt-6 max-w-3xl">
        <Maths lines={lesson.maths} />
        <a
          href={isLast ? '#/play' : `#/lessons/${index + 2}`}
          className={`${solved ? 'button-primary' : 'button'} mt-6`}
        >
          {isLast ? t.lessons.toPlayground : `${t.lessons.next}: ${t.lessons.items[index + 1].title}`}
        </a>
      </div>
    </>
  );
}

function Question({ lesson, text }) {
  const { t } = useI18n();
  const name = useId();
  const [choice, setChoice] = useState(null);
  const [result, setResult] = useState(null);

  return (
    <fieldset className="mt-6 border-y border-line py-4">
      <legend className="sr-only">{t.lessons.predict}</legend>
      <p className="text-muted" aria-hidden="true">{t.lessons.predict}</p>
      <p className="text-lg font-semibold">{text.question}</p>
      <div className="mt-2">
        {text.options.map((option, i) => (
          <label key={option} className="flex min-h-11 items-center gap-3">
            <input
              type="radio" name={name} className="h-5 w-5 shrink-0" style={{ accentColor: 'rgb(var(--ink))' }}
              checked={choice === i} disabled={result !== null} onChange={() => setChoice(i)}
            />
            <span className={result?.correct === i ? 'font-semibold text-prob' : ''}>{option}</span>
            {result?.correct === i && <Check size={20} className="text-prob" aria-hidden="true" />}
          </label>
        ))}
      </div>
      {result === null && (
        <button className="button mt-2" disabled={choice === null} onClick={() => setResult(lesson.ask())}>{t.lessons.check}</button>
      )}
      <p role="status" className={result ? 'mt-2 text-lg' : ''}>
        {result && (
          <>
            <strong>{choice === result.correct ? t.lessons.correct : t.lessons.wrong}</strong>{' '}
            {result.values ? text.answer(...result.values) : text.answer}
          </>
        )}
      </p>
    </fieldset>
  );
}

function Maths({ lines }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button className="link min-h-11" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? t.lessons.hideMaths : t.lessons.showMaths}
      </button>
      {open && <Suspense fallback={null}><Formula lines={lines} /></Suspense>}
    </div>
  );
}
