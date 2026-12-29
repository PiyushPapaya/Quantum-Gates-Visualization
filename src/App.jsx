import { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { LanguageProvider, useI18n } from './i18n';
import { ThemeProvider } from './hooks/theme';
import { decodeCircuit } from './circuit/circuit';
import Playground from './pages/Playground';
import { LessonList, LessonPage, LESSON_COUNT } from './pages/Lessons';
import GroverPage from './pages/GroverPage';

// Routes: #/ (Grover), #/play, #/play/<circuit>, #/lessons, #/lessons/<1-6>
function readRoute() {
  const [, page, argument] = window.location.hash.split('/');
  if (page === 'lessons') {
    const lesson = Number(argument);
    return { page, lesson: Number.isInteger(lesson) && lesson >= 1 && lesson <= LESSON_COUNT ? lesson : null };
  }
  if (page === 'play') return { page, circuitText: argument ?? '', circuit: argument ? decodeCircuit(argument) : null };
  return { page: '' };
}

const stored = (key, fallback) => localStorage.getItem(key) ?? fallback;

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [language, setLanguage] = useState(() => stored('language', navigator.language.startsWith('de') ? 'de' : 'en'));
  const [theme, setTheme] = useState(() => stored('theme', 'dark'));
  const mainRef = useRef(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
      mainRef.current.focus({ preventScroll: true });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('language', language);
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <LanguageProvider value={language}>
      <ThemeProvider value={theme}>
        <Header route={route} theme={theme} setTheme={setTheme} setLanguage={setLanguage} />
        <main ref={mainRef} id="main" tabIndex={-1} className="mx-auto max-w-[1320px] px-3 pb-16 pt-4 outline-none sm:px-6 sm:pt-8">
          {route.page === 'play' && <Playground key={route.circuitText} sharedCircuit={route.circuit} />}
          {route.page === 'lessons' && (route.lesson ? <LessonPage key={route.lesson} index={route.lesson - 1} /> : <LessonList />)}
          {route.page === '' && <GroverPage />}
        </main>
      </ThemeProvider>
    </LanguageProvider>
  );
}

function Header({ route, theme, setTheme, setLanguage }) {
  const { t, language } = useI18n();
  useEffect(() => {
    document.title = t.siteTitle;
  }, [t]);

  const pages = [
    ['', t.nav.grover],
    ['play', t.nav.playground],
    ['lessons', t.nav.lessons],
  ];
  return (
    <header className="border-b border-line bg-surface">
      <button
        className="button-primary absolute left-2 top-1 z-50 -translate-y-20 focus:translate-y-0"
        onClick={() => document.getElementById('main').focus()}
      >
        {t.skipLink}
      </button>
      <div className="mx-auto flex max-w-[1320px] items-center gap-1 px-1 sm:px-6">
        <a href="#/" className="mr-6 hidden font-bold md:block">{t.siteTitle}</a>
        <nav className="flex flex-1">
          {pages.map(([page, name]) => (
            <a
              key={page}
              href={`#/${page}`}
              aria-current={route.page === page ? 'page' : undefined}
              className={`flex min-h-12 items-center border-b-[3px] px-2 pt-[3px] sm:px-3 ${
                route.page === page ? 'border-ink font-semibold' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {name}
            </a>
          ))}
        </nav>
        <button
          className="flex h-11 w-11 items-center justify-center rounded font-semibold hover:bg-paper"
          onClick={() => setLanguage(language === 'de' ? 'en' : 'de')}
          aria-label={t.otherLanguage}
          title={t.otherLanguage}
        >
          {language === 'de' ? 'EN' : 'DE'}
        </button>
        <button
          className="flex h-11 w-11 items-center justify-center rounded hover:bg-paper"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? t.toLight : t.toDark}
          title={theme === 'dark' ? t.toLight : t.toDark}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
}
