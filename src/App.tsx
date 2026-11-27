import { useEffect, useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { Workspace } from './components/Workspace';
import { findLessonIndex, LESSON_BANK } from './data/lessons';
import type {
  ExperienceLevel,
  JobRole,
  LangId,
  PersistedState,
  WorkspaceMode,
} from './types/gridwork';
import { isValidLang } from './utils/runner';

const STORAGE_KEY = 'gridwork-v2';
const LEGACY_KEY = 'gridwork-v1';

const DEFAULT_STATE: PersistedState = {
  done: {},
  code: {},
  cur: { c: 0, cpp: 0, java: 0, py: 0, js: 0 },
  theme: '',
  lang: 'js',
  mode: 'learn',
  known: {},
  checkedTopics: {},
  role: 'fullstack',
  level: 'fresher',
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const lang: LangId = parsed.lang && isValidLang(parsed.lang) ? parsed.lang : 'js';
    const mode: WorkspaceMode =
      parsed.mode === 'learn' ||
      parsed.mode === 'guide' ||
      parsed.mode === 'concepts' ||
      parsed.mode === 'qa'
        ? parsed.mode
        : 'learn';
    const role: JobRole =
      parsed.role === 'frontend' ||
      parsed.role === 'backend' ||
      parsed.role === 'embedded' ||
      parsed.role === 'datascience' ||
      parsed.role === 'fullstack'
        ? parsed.role
        : 'fullstack';
    const level: ExperienceLevel =
      parsed.level === 'fresher' || parsed.level === 'experienced' ? parsed.level : 'fresher';

    return {
      done: parsed.done && typeof parsed.done === 'object' ? parsed.done : {},
      code: parsed.code && typeof parsed.code === 'object' ? parsed.code : {},
      cur: {
        c: parsed.cur?.c ?? 0,
        cpp: parsed.cur?.cpp ?? 0,
        java: parsed.cur?.java ?? 0,
        py: parsed.cur?.py ?? 0,
        js: parsed.cur?.js ?? 0,
      },
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : '',
      lang,
      mode,
      known: parsed.known && typeof parsed.known === 'object' ? parsed.known : {},
      checkedTopics:
        parsed.checkedTopics && typeof parsed.checkedTopics === 'object'
          ? parsed.checkedTopics
          : {},
      role,
      level,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function getInitialView(): 'landing' | 'workspace' {
  if (typeof window === 'undefined') return 'landing';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'workspace';
  const hash = window.location.hash.replace('#', '');
  if (hash === 'learn' || hash === 'guide' || hash === 'concepts' || hash === 'qa') {
    return 'workspace';
  }
  return 'landing';
}

function getInitialModeOverride(): WorkspaceMode | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace('#', '');
  if (hash === 'learn' || hash === 'guide' || hash === 'concepts' || hash === 'qa') {
    return hash;
  }
  return null;
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => {
    const base = loadInitialState();
    const override = getInitialModeOverride();
    return override ? { ...base, mode: override } : base;
  });

  const [view, setView] = useState<'landing' | 'workspace'>(getInitialView);

  const systemPrefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;

  const isDark = state.theme === 'dark' || (state.theme === '' && Boolean(systemPrefersDark));

  // Sync dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Listen for browser back/forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'learn' || hash === 'guide' || hash === 'concepts' || hash === 'qa') {
        setState((prev) => ({ ...prev, mode: hash }));
        setView('workspace');
      } else if (hash === '' || hash === 'home' || hash === 'top') {
        setView('landing');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openWorkspace = (mode?: WorkspaceMode, lang?: LangId) => {
    const nextMode = mode ?? state.mode;
    const nextLang = lang ?? state.lang;
    setState((prev) => ({
      ...prev,
      mode: nextMode,
      lang: nextLang,
    }));
    setView('workspace');
    try {
      window.history.replaceState(null, '', `#${nextMode}`);
    } catch {
      // ignore history errors in sandboxed iframes
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const backHome = () => {
    setView('landing');
    try {
      window.history.replaceState(null, '', '#home');
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: isDark ? 'light' : 'dark',
    }));
  };

  const handleChangeLang = (lang: LangId) => {
    setState((prev) => ({ ...prev, lang }));
  };

  const handleChangeMode = (mode: WorkspaceMode) => {
    setState((prev) => ({ ...prev, mode }));
    try {
      window.history.replaceState(null, '', `#${mode}`);
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectLesson = (index: number) => {
    setState((prev) => {
      const maxIdx = LESSON_BANK[prev.lang].length - 1;
      const clamped = Math.max(0, Math.min(index, maxIdx));
      return {
        ...prev,
        cur: { ...prev.cur, [prev.lang]: clamped },
      };
    });
  };

  const handleUpdateCode = (key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      code: { ...prev.code, [key]: value },
    }));
  };

  const handleMarkDone = (key: string) => {
    setState((prev) => ({
      ...prev,
      done: { ...prev.done, [key]: true },
    }));
  };

  const handleResetLesson = (key: string) => {
    setState((prev) => {
      const nextCode = { ...prev.code };
      delete nextCode[key];
      return { ...prev, code: nextCode };
    });
  };

  const handleToggleKnown = (key: string) => {
    setState((prev) => ({
      ...prev,
      known: { ...prev.known, [key]: !prev.known[key] },
    }));
  };

  const handleToggleTopic = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      checkedTopics: {
        ...prev.checkedTopics,
        [topicId]: !prev.checkedTopics[topicId],
      },
    }));
  };

  const handleOpenPracticeLesson = (targetLang: LangId, lessonId?: string) => {
    setState((prev) => ({
      ...prev,
      lang: targetLang,
      mode: 'learn',
      cur: lessonId
        ? { ...prev.cur, [targetLang]: findLessonIndex(targetLang, lessonId) }
        : prev.cur,
    }));
    try {
      window.history.replaceState(null, '', '#learn');
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  if (view === 'workspace') {
    return (
      <Workspace
        lang={state.lang}
        mode={state.mode}
        lessonIndex={state.cur[state.lang] ?? 0}
        doneMap={state.done}
        codeMap={state.code}
        knownMap={state.known}
        checkedTopics={state.checkedTopics}
        role={state.role}
        level={state.level}
        isDark={isDark}
        onBackHome={backHome}
        onChangeLang={handleChangeLang}
        onChangeMode={handleChangeMode}
        onOpenPracticeLesson={handleOpenPracticeLesson}
        onSelectLesson={handleSelectLesson}
        onUpdateCode={handleUpdateCode}
        onMarkDone={handleMarkDone}
        onResetLesson={handleResetLesson}
        onToggleKnown={handleToggleKnown}
        onToggleTopic={handleToggleTopic}
        onChangeRole={(role) => setState((prev) => ({ ...prev, role }))}
        onChangeLevel={(level) => setState((prev) => ({ ...prev, level }))}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <LandingPage
      activeLang={state.lang}
      isDark={isDark}
      onOpenWorkspace={openWorkspace}
      onToggleTheme={toggleTheme}
    />
  );
}
