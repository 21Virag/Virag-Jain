import { useEffect, useRef, useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { ShowreelPlayer } from './components/ShowreelPlayer';
import { Workspace } from './components/Workspace';
import { useAuth } from './context/AuthContext';
import { findLessonIndex, LESSON_BANK } from './data/lessons';
import {
  saveChecklistItem,
  saveLessonProgress,
  saveWorkspacePreferences,
  syncWorkspaceState,
} from './lib/api';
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

type AppView = 'landing' | 'workspace' | 'showreel';

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'landing';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'workspace';
  const hash = window.location.hash.replace('#', '');
  if (hash === 'showreel-studio') return 'showreel';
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

function extractLangFromLessonKey(key: string, fallback: LangId): LangId {
  const [prefix] = key.split(':');
  return isValidLang(prefix) ? prefix : fallback;
}

export default function App() {
  const { user, getToken } = useAuth();

  const [state, setState] = useState<PersistedState>(() => {
    const base = loadInitialState();
    const override = getInitialModeOverride();
    return override ? { ...base, mode: override } : base;
  });

  const [view, setView] = useState<AppView>(getInitialView);

  const stateRef = useRef(state);
  stateRef.current = state;

  const syncedUidRef = useRef<string | null>(null);
  const codeDebounceRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const prefsDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const systemPrefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;

  const isDark = state.theme === 'dark' || (state.theme === '' && Boolean(systemPrefersDark));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    return () => {
      for (const timer of Object.values(codeDebounceRef.current)) {
        clearTimeout(timer);
      }
      if (prefsDebounceRef.current) {
        clearTimeout(prefsDebounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!user) {
      syncedUidRef.current = null;
      return;
    }
    if (syncedUidRef.current === user.uid) return;

    let cancelled = false;
    const syncOnSignIn = async () => {
      try {
        const token = await getToken();
        if (!token || cancelled) return;
        const merged = await syncWorkspaceState(token, stateRef.current);
        if (cancelled) return;
        syncedUidRef.current = user.uid;
        const hashOverride = getInitialModeOverride();
        setState({
          ...merged,
          mode: hashOverride ?? merged.mode,
        });
      } catch (error) {
        console.error('Failed to sync workspace state on sign-in:', error);
      }
    };

    void syncOnSignIn();
    return () => {
      cancelled = true;
    };
  }, [user, getToken]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'showreel-studio') {
        setView('showreel');
      } else if (hash === 'learn' || hash === 'guide' || hash === 'concepts' || hash === 'qa') {
        setState((prev) => ({ ...prev, mode: hash }));
        setView('workspace');
      } else if (hash === '' || hash === 'home' || hash === 'top') {
        setView('landing');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const persistPreferences = (nextState: PersistedState) => {
    if (!user || syncedUidRef.current !== user.uid) return;
    if (prefsDebounceRef.current) {
      clearTimeout(prefsDebounceRef.current);
    }
    prefsDebounceRef.current = setTimeout(() => {
      void (async () => {
        try {
          const token = await getToken();
          if (!token) return;
          await saveWorkspacePreferences(token, {
            lang: nextState.lang,
            mode: nextState.mode,
            role: nextState.role,
            level: nextState.level,
            theme: nextState.theme,
            cur: nextState.cur,
          });
        } catch (error) {
          console.error('Failed to persist preferences:', error);
        }
      })();
    }, 350);
  };

  const openWorkspace = (mode?: WorkspaceMode, lang?: LangId) => {
    const nextMode = mode ?? state.mode;
    const nextLang = lang ?? state.lang;
    setState((prev) => {
      const next = { ...prev, mode: nextMode, lang: nextLang };
      persistPreferences(next);
      return next;
    });
    setView('workspace');
    try {
      window.history.replaceState(null, '', `#${nextMode}`);
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openShowreelStudio = () => {
    setView('showreel');
    try {
      window.history.replaceState(null, '', '#showreel-studio');
    } catch {
      // ignore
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
    const nextTheme: 'light' | 'dark' = isDark ? 'light' : 'dark';
    setState((prev) => {
      const next: PersistedState = { ...prev, theme: nextTheme };
      persistPreferences(next);
      return next;
    });
  };

  const handleChangeLang = (lang: LangId) => {
    setState((prev) => {
      const next = { ...prev, lang };
      persistPreferences(next);
      return next;
    });
  };

  const handleChangeMode = (mode: WorkspaceMode) => {
    setState((prev) => {
      const next = { ...prev, mode };
      persistPreferences(next);
      return next;
    });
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
      const next: PersistedState = {
        ...prev,
        cur: { ...prev.cur, [prev.lang]: clamped },
      };
      persistPreferences(next);
      return next;
    });
  };

  const handleUpdateCode = (key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      code: { ...prev.code, [key]: value },
    }));

    if (!user) return;
    if (codeDebounceRef.current[key]) {
      clearTimeout(codeDebounceRef.current[key]);
    }
    const lang = extractLangFromLessonKey(key, stateRef.current.lang);
    codeDebounceRef.current[key] = setTimeout(() => {
      void (async () => {
        try {
          const token = await getToken();
          if (!token) return;
          await saveLessonProgress(token, { lessonKey: key, lang, code: value });
        } catch (error) {
          console.error('Failed to save lesson code:', error);
        }
      })();
    }, 600);
  };

  const handleMarkDone = (key: string) => {
    setState((prev) => ({
      ...prev,
      done: { ...prev.done, [key]: true },
    }));

    if (!user) return;
    const lang = extractLangFromLessonKey(key, stateRef.current.lang);
    const currentCode = stateRef.current.code[key];
    void (async () => {
      try {
        const token = await getToken();
        if (!token) return;
        await saveLessonProgress(token, {
          lessonKey: key,
          lang,
          code: currentCode,
          completed: true,
        });
      } catch (error) {
        console.error('Failed to save lesson completion:', error);
      }
    })();
  };

  const handleResetLesson = (key: string) => {
    setState((prev) => {
      const nextCode = { ...prev.code };
      delete nextCode[key];
      return { ...prev, code: nextCode };
    });

    if (codeDebounceRef.current[key]) {
      clearTimeout(codeDebounceRef.current[key]);
      delete codeDebounceRef.current[key];
    }

    if (!user) return;
    const lang = extractLangFromLessonKey(key, stateRef.current.lang);
    void (async () => {
      try {
        const token = await getToken();
        if (!token) return;
        await saveLessonProgress(token, { lessonKey: key, lang, code: '' });
      } catch (error) {
        console.error('Failed to reset lesson code:', error);
      }
    })();
  };

  const handleToggleKnown = (key: string) => {
    const nextVal = !stateRef.current.known[key];
    setState((prev) => ({
      ...prev,
      known: { ...prev.known, [key]: nextVal },
    }));

    if (!user) return;
    void (async () => {
      try {
        const token = await getToken();
        if (!token) return;
        await saveChecklistItem(token, {
          itemType: 'known',
          itemKey: key,
          checked: nextVal,
        });
      } catch (error) {
        console.error('Failed to save known item:', error);
      }
    })();
  };

  const handleToggleTopic = (topicId: string) => {
    const nextVal = !stateRef.current.checkedTopics[topicId];
    setState((prev) => ({
      ...prev,
      checkedTopics: {
        ...prev.checkedTopics,
        [topicId]: nextVal,
      },
    }));

    if (!user) return;
    void (async () => {
      try {
        const token = await getToken();
        if (!token) return;
        await saveChecklistItem(token, {
          itemType: 'topic',
          itemKey: topicId,
          checked: nextVal,
        });
      } catch (error) {
        console.error('Failed to save checklist topic:', error);
      }
    })();
  };

  const handleOpenPracticeLesson = (targetLang: LangId, lessonId?: string) => {
    setState((prev) => {
      const next: PersistedState = {
        ...prev,
        lang: targetLang,
        mode: 'learn',
        cur: lessonId
          ? { ...prev.cur, [targetLang]: findLessonIndex(targetLang, lessonId) }
          : prev.cur,
      };
      persistPreferences(next);
      return next;
    });
    try {
      window.history.replaceState(null, '', '#learn');
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleChangeRole = (role: JobRole) => {
    setState((prev) => {
      const next = { ...prev, role };
      persistPreferences(next);
      return next;
    });
  };

  const handleChangeLevel = (level: ExperienceLevel) => {
    setState((prev) => {
      const next = { ...prev, level };
      persistPreferences(next);
      return next;
    });
  };

  if (view === 'showreel') {
    return <ShowreelPlayer onBackHome={backHome} />;
  }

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
        onChangeRole={handleChangeRole}
        onChangeLevel={handleChangeLevel}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <LandingPage
      activeLang={state.lang}
      isDark={isDark}
      onOpenWorkspace={openWorkspace}
      onOpenShowreel={openShowreelStudio}
      onToggleTheme={toggleTheme}
    />
  );
}
