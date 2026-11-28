import React from 'react';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { LANG_META, LANG_ORDER, LESSON_BANK } from '../data/lessons';
import { REFERENCE_BANK } from '../data/reference';
import { LANGUAGE_CHECKLISTS, UNIVERSAL_CORE_CONCEPTS } from '../data/interviewGuide';
import type { ExperienceLevel, JobRole, LangId, WorkspaceMode } from '../types/gridwork';
import { computeProgress, countCheckedIds } from '../utils/runner';
import { BrandMark } from './StippleBrand';
import { PracticeView } from './PracticeView';
import { InterviewGuideView } from './InterviewGuideView';
import { ReferenceView } from './ReferenceView';
import { AuthButton } from './AuthButton';

interface WorkspaceProps {
  lang: LangId;
  mode: WorkspaceMode;
  lessonIndex: number;
  doneMap: Record<string, boolean>;
  codeMap: Record<string, string>;
  knownMap: Record<string, boolean>;
  checkedTopics: Record<string, boolean>;
  role: JobRole;
  level: ExperienceLevel;
  isDark: boolean;
  onBackHome: () => void;
  onChangeLang: (lang: LangId) => void;
  onChangeMode: (mode: WorkspaceMode) => void;
  onOpenPracticeLesson: (lang: LangId, lessonId?: string) => void;
  onSelectLesson: (index: number) => void;
  onUpdateCode: (key: string, value: string) => void;
  onMarkDone: (key: string) => void;
  onResetLesson: (key: string) => void;
  onToggleKnown: (key: string) => void;
  onToggleTopic: (topicId: string) => void;
  onChangeRole: (role: JobRole) => void;
  onChangeLevel: (level: ExperienceLevel) => void;
  onToggleTheme: () => void;
}

const MODE_TABS: { id: WorkspaceMode; label: string; shortLabel: string }[] = [
  { id: 'learn', label: 'Practice', shortLabel: 'Practice' },
  { id: 'guide', label: 'Interview Guide', shortLabel: 'Guide' },
  { id: 'concepts', label: 'Concepts', shortLabel: 'Concepts' },
  { id: 'qa', label: 'Interview Q&A', shortLabel: 'Q&A' },
];

export const Workspace: React.FC<WorkspaceProps> = ({
  lang,
  mode,
  lessonIndex,
  doneMap,
  codeMap,
  knownMap,
  checkedTopics,
  role,
  level,
  isDark,
  onBackHome,
  onChangeLang,
  onChangeMode,
  onOpenPracticeLesson,
  onSelectLesson,
  onUpdateCode,
  onMarkDone,
  onResetLesson,
  onToggleKnown,
  onToggleTopic,
  onChangeRole,
  onChangeLevel,
  onToggleTheme,
}) => {
  // Contextual progress readout in the workspace header
  const headerProgress = React.useMemo(() => {
    if (mode === 'learn') {
      const lessons = LESSON_BANK[lang];
      const done = lessons.filter((l) => doneMap[`${lang}:${l.id}`]).length;
      return { ...computeProgress(done, lessons.length), suffix: 'done' };
    }
    if (mode === 'guide') {
      const ids = [
        ...UNIVERSAL_CORE_CONCEPTS.flatMap((u) => u.subtopics.map((s) => s.id)),
        ...LANG_ORDER.flatMap((l) =>
          LANGUAGE_CHECKLISTS[l].categories.flatMap((c) => c.items.map((i) => i.id))
        ),
      ];
      return { ...computeProgress(countCheckedIds(ids, checkedTopics), ids.length), suffix: 'checked' };
    }
    if (mode === 'concepts') {
      const items = REFERENCE_BANK[lang].concepts;
      const known = items.filter((c) => knownMap[`${lang}:c:${c.id}`]).length;
      return { ...computeProgress(known, items.length), suffix: 'known' };
    }
    const items = REFERENCE_BANK[lang].qa;
    const known = items.filter((q) => knownMap[`${lang}:q:${q.id}`]).length;
    return { ...computeProgress(known, items.length), suffix: 'known' };
  }, [mode, lang, doneMap, knownMap, checkedTopics]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--gw-paper)] text-[var(--gw-ink)]">
      {/* Sticky Workspace Header */}
      <header className="sticky top-0 z-30 bg-[var(--gw-paper)]/90 backdrop-blur-md border-b border-[var(--gw-line)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 min-h-[60px] py-2 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back to landing + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--gw-soft)] hover:text-[var(--gw-ink)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Gridwork</span>
            </button>
            <span className="text-[var(--gw-line2)]" aria-hidden="true">
              /
            </span>
            <span className="inline-flex items-center gap-2 font-display font-bold text-[15px] tracking-[-0.02em] text-[var(--gw-ink)]">
              <BrandMark className="w-5 h-5" />
              Workspace
            </span>
          </div>

          {/* Center: Mode Switcher */}
          <nav
            aria-label="Workspace modes"
            className="order-3 md:order-2 w-full md:w-auto grid grid-cols-4 sm:flex items-center gap-1 bg-[var(--gw-panel)] border border-[var(--gw-line)] p-1 rounded-xl"
          >
            {MODE_TABS.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeMode(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`px-2 sm:px-3 py-1.5 rounded-lg text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--gw-card)] text-[var(--gw-ink)] shadow-xs'
                      : 'text-[var(--gw-soft)] hover:text-[var(--gw-ink)]'
                  }`}
                >
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Progress + Language Select + Theme */}
          <div className="order-2 md:order-3 flex items-center gap-2.5">
            <div className="hidden xl:flex items-center gap-2 text-[12px] font-mono-code text-[var(--gw-muted)] tabular-nums">
              <div className="w-16 h-1.5 rounded-full bg-[var(--gw-line)] overflow-hidden">
                <div
                  className="h-full bg-[var(--gw-accent)] transition-all duration-300"
                  style={{ width: `${headerProgress.percent}%` }}
                />
              </div>
              <span>
                {headerProgress.completed} / {headerProgress.total} {headerProgress.suffix}
              </span>
            </div>

            <label htmlFor="workspace-lang-select" className="sr-only">
              Programming language
            </label>
            <select
              id="workspace-lang-select"
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as LangId)}
              className="bg-[var(--gw-card)] border border-[var(--gw-line2)] rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-[var(--gw-ink)] cursor-pointer"
            >
              {LANG_ORDER.map((id) => (
                <option key={id} value={id}>
                  {LANG_META[id].name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-9 h-9 rounded-lg border border-[var(--gw-line)] bg-[var(--gw-card)] text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:border-[var(--gw-line2)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <AuthButton compact />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {mode === 'learn' && (
          <PracticeView
            lang={lang}
            lessonIndex={lessonIndex}
            doneMap={doneMap}
            codeMap={codeMap}
            onSelectLesson={onSelectLesson}
            onUpdateCode={onUpdateCode}
            onMarkDone={onMarkDone}
            onResetLesson={onResetLesson}
            onJumpToGuide={() => onChangeMode('guide')}
          />
        )}

        {mode === 'guide' && (
          <InterviewGuideView
            activeLang={lang}
            checkedTopics={checkedTopics}
            role={role}
            level={level}
            onToggleTopic={onToggleTopic}
            onChangeRole={onChangeRole}
            onChangeLevel={onChangeLevel}
            onOpenPractice={onOpenPracticeLesson}
            onOpenQa={(targetLang) => {
              onChangeLang(targetLang);
              onChangeMode('qa');
            }}
          />
        )}

        {(mode === 'concepts' || mode === 'qa') && (
          <ReferenceView
            mode={mode}
            lang={lang}
            knownMap={knownMap}
            onToggleKnown={onToggleKnown}
          />
        )}
      </main>
    </div>
  );
};
