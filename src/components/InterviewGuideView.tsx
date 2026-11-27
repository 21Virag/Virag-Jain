import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckSquare,
  Compass,
  Layers,
  ListChecks,
  Scale,
  Square,
} from 'lucide-react';
import {
  LANGUAGE_CHECKLISTS,
  LEVEL_OPTIONS,
  QUICK_REVISION_COMPARISON,
  ROLE_OPTIONS,
  UNIVERSAL_CORE_CONCEPTS,
} from '../data/interviewGuide';
import { LANG_META, LANG_ORDER } from '../data/lessons';
import type { ExperienceLevel, JobRole, LangId } from '../types/gridwork';
import { buildStudyRoadmap, computeProgress, countCheckedIds } from '../utils/runner';

interface InterviewGuideViewProps {
  activeLang: LangId;
  checkedTopics: Record<string, boolean>;
  role: JobRole;
  level: ExperienceLevel;
  onToggleTopic: (topicId: string) => void;
  onChangeRole: (role: JobRole) => void;
  onChangeLevel: (level: ExperienceLevel) => void;
  onOpenPractice: (lang: LangId, lessonId?: string) => void;
  onOpenQa: (lang: LangId) => void;
}

export const InterviewGuideView: React.FC<InterviewGuideViewProps> = ({
  activeLang,
  checkedTopics,
  role,
  level,
  onToggleTopic,
  onChangeRole,
  onChangeLevel,
  onOpenPractice,
  onOpenQa,
}) => {
  const [checklistScope, setChecklistScope] = useState<LangId | 'all'>(activeLang);
  const [compareMode, setCompareMode] = useState(false);
  const [compareA, setCompareA] = useState<LangId>('c');
  const [compareB, setCompareB] = useState<LangId>('js');
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  // Keep local scope synced when user explicitly selects a new workspace language
  React.useEffect(() => {
    setChecklistScope((prev) => (prev === 'all' ? 'all' : activeLang));
  }, [activeLang]);

  const allTopicIds = useMemo(() => {
    const ids: string[] = [];
    for (const u of UNIVERSAL_CORE_CONCEPTS) {
      for (const s of u.subtopics) ids.push(s.id);
    }
    for (const l of LANG_ORDER) {
      for (const c of LANGUAGE_CHECKLISTS[l].categories) {
        for (const item of c.items) ids.push(item.id);
      }
    }
    return ids;
  }, []);

  const overallProgress = computeProgress(
    countCheckedIds(allTopicIds, checkedTopics),
    allTopicIds.length
  );

  const visibleChecklists = useMemo(() => {
    if (checklistScope === 'all') {
      return LANG_ORDER.map((id) => LANGUAGE_CHECKLISTS[id]);
    }
    return [LANGUAGE_CHECKLISTS[checklistScope]];
  }, [checklistScope]);

  const roadmap = useMemo(() => buildStudyRoadmap(role, level), [role, level]);

  const visibleComparisonLangs: LangId[] = compareMode
    ? compareA === compareB
      ? [compareA]
      : [compareA, compareB]
    : LANG_ORDER;

  const toggleHint = (key: string) => {
    setRevealedHints((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-10 pb-8">
      {/* Guide header & jump nav */}
      <header className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-[12px] font-mono-code uppercase tracking-[0.08em] text-[var(--gw-accent)] font-semibold mb-1.5">
              Technical Interview Blueprint · 5 Languages
            </div>
            <h1 className="font-display text-[28px] sm:text-[34px] font-bold tracking-[-0.025em] leading-tight text-[var(--gw-ink)] mb-2">
              Core concepts, checklists & study roadmap
            </h1>
            <p className="text-[15px] text-[var(--gw-soft)] m-0 leading-relaxed">
              Review universal fundamentals tested across every interview, check off language-specific internals for C, C++, Java, Python, and JavaScript, compare runtimes side-by-side, and build your role-focused study plan.
            </p>
          </div>

          <div className="shrink-0 bg-[var(--gw-panel)] border border-[var(--gw-line)] rounded-xl px-4 py-3 min-w-[236px]">
            <div className="flex items-center justify-between gap-4 text-[12px] text-[var(--gw-muted)] mb-1.5">
              <span className="whitespace-nowrap">Checklist progress</span>
              <span className="font-mono-code tabular-nums font-semibold text-[var(--gw-ink)] whitespace-nowrap">
                {overallProgress.completed}/{overallProgress.total} ({overallProgress.percent}%)
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--gw-line)] overflow-hidden">
              <div
                className="h-full bg-[var(--gw-accent)] transition-all duration-300"
                style={{ width: `${overallProgress.percent}%` }}
              />
            </div>
          </div>
        </div>

        <nav
          aria-label="Interview guide sections"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 pt-4 border-t border-[var(--gw-line)] text-[13.5px] font-medium"
        >
          <a href="#universal-core" className="text-[var(--gw-soft)] hover:text-[var(--gw-ink)] inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[var(--gw-accent)]" />
            1. Universal Core
          </a>
          <a href="#language-checklists" className="text-[var(--gw-soft)] hover:text-[var(--gw-ink)] inline-flex items-center gap-1.5">
            <ListChecks className="w-3.5 h-3.5 text-[var(--gw-accent)]" />
            2. Language Checklists
          </a>
          <a href="#quick-comparison" className="text-[var(--gw-soft)] hover:text-[var(--gw-ink)] inline-flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-[var(--gw-accent)]" />
            3. Quick Revision Comparison
          </a>
          <a href="#study-roadmap" className="text-[var(--gw-soft)] hover:text-[var(--gw-ink)] inline-flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[var(--gw-accent)]" />
            4. Study Roadmap Builder
          </a>
        </nav>
      </header>

      {/* SECTION 1: UNIVERSAL CORE CONCEPTS */}
      <section id="universal-core" aria-labelledby="universal-core-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="universal-core-heading"
              className="font-display text-[22px] sm:text-[25px] font-bold tracking-[-0.02em] text-[var(--gw-ink)] m-0"
            >
              1. Universal Core Concepts
            </h2>
            <p className="text-[14.5px] text-[var(--gw-soft)] mt-1 mb-0">
              Every technical interview tests these foundational topics regardless of the language you choose.
            </p>
          </div>
          <span className="text-[12.5px] font-mono-code text-[var(--gw-muted)]">
            All 5 languages
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {UNIVERSAL_CORE_CONCEPTS.map((module) => {
            const modIds = module.subtopics.map((s) => s.id);
            const modDone = countCheckedIds(modIds, checkedTopics);
            return (
              <article
                key={module.id}
                className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11.5px] font-mono-code text-[var(--gw-muted)]">
                      {module.appliesTo}
                    </span>
                    <span className="text-[12px] font-mono-code tabular-nums text-[var(--gw-soft)]">
                      {modDone}/{module.subtopics.length} checked
                    </span>
                  </div>
                  <h3 className="font-display text-[18px] font-bold text-[var(--gw-ink)] leading-snug mb-1.5">
                    {module.title}
                  </h3>
                  <p className="text-[13.5px] text-[var(--gw-soft)] leading-relaxed mb-4">
                    {module.summary}
                  </p>

                  <ul className="space-y-2.5 m-0 p-0 list-none">
                    {module.subtopics.map((sub) => {
                      const isChecked = Boolean(checkedTopics[sub.id]);
                      return (
                        <li key={sub.id}>
                          <button
                            type="button"
                            onClick={() => onToggleTopic(sub.id)}
                            aria-pressed={isChecked}
                            className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border transition-colors cursor-pointer ${
                              isChecked
                                ? 'bg-[var(--gw-ok-bg)] border-transparent'
                                : 'bg-[var(--gw-panel)]/60 border-[var(--gw-line)] hover:border-[var(--gw-line2)]'
                            }`}
                          >
                            <span className="mt-0.5 shrink-0 text-[var(--gw-accent)]">
                              {isChecked ? (
                                <CheckSquare className="w-4 h-4 text-[var(--gw-ok)]" />
                              ) : (
                                <Square className="w-4 h-4 text-[var(--gw-muted)]" />
                              )}
                            </span>
                            <span className="min-w-0">
                              <span
                                className={`block text-[13.5px] font-semibold leading-snug ${
                                  isChecked ? 'text-[var(--gw-ok)]' : 'text-[var(--gw-ink)]'
                                }`}
                              >
                                {sub.name}
                              </span>
                              <span className="block text-[12.5px] text-[var(--gw-soft)] leading-snug mt-0.5">
                                {sub.detail}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--gw-line)] space-y-2.5">
                  <div className="text-[12.5px] text-[var(--gw-soft)] leading-relaxed">
                    <strong className="text-[var(--gw-ink)]">Interview tip:</strong> {module.interviewTip}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenPractice(activeLang, module.practiceByLang[activeLang])}
                    className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--gw-accent)] hover:underline cursor-pointer"
                  >
                    Practice this in {LANG_META[activeLang].name}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: LANGUAGE-SPECIFIC INTERVIEW CHECKLISTS */}
      <section id="language-checklists" aria-labelledby="checklists-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2
              id="checklists-heading"
              className="font-display text-[22px] sm:text-[25px] font-bold tracking-[-0.02em] text-[var(--gw-ink)] m-0"
            >
              2. Language-Specific Interview Checklists
            </h2>
            <p className="text-[14.5px] text-[var(--gw-soft)] mt-1 mb-0">
              Click any item to track what you can explain clearly on a whiteboard or live coding screen.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter checklist language"
            className="inline-flex flex-wrap items-center gap-1 bg-[var(--gw-panel)] border border-[var(--gw-line)] p-1 rounded-xl"
          >
            {LANG_ORDER.map((id) => {
              const selected = checklistScope === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setChecklistScope(id)}
                  className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--gw-card)] text-[var(--gw-ink)] shadow-xs'
                      : 'text-[var(--gw-soft)] hover:text-[var(--gw-ink)]'
                  }`}
                >
                  {LANG_META[id].name}
                </button>
              );
            })}
            <button
              role="tab"
              type="button"
              aria-selected={checklistScope === 'all'}
              onClick={() => setChecklistScope('all')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                checklistScope === 'all'
                  ? 'bg-[var(--gw-card)] text-[var(--gw-ink)] shadow-xs'
                  : 'text-[var(--gw-soft)] hover:text-[var(--gw-ink)]'
              }`}
            >
              All 5
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {visibleChecklists.map((checklist) => {
            const langIds = checklist.categories.flatMap((c) => c.items.map((it) => it.id));
            const langDone = countCheckedIds(langIds, checkedTopics);
            return (
              <div
                key={checklist.lang}
                className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--gw-line)]">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <h3 className="font-display text-[21px] font-bold text-[var(--gw-ink)] m-0">
                        {checklist.name}
                      </h3>
                      <span className="text-[13.5px] font-medium text-[var(--gw-accent)]">
                        {checklist.focus}
                      </span>
                    </div>
                    <p className="text-[14px] text-[var(--gw-soft)] mt-1 mb-0">
                      {checklist.overview}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12.5px] font-mono-code tabular-nums text-[var(--gw-muted)] mr-1">
                      {langDone}/{langIds.length} ready
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenPractice(checklist.lang)}
                      className="px-3 py-1.5 rounded-lg text-[12.5px] font-semibold bg-[var(--gw-panel)] border border-[var(--gw-line)] text-[var(--gw-ink)] hover:border-[var(--gw-line2)] transition-colors cursor-pointer"
                    >
                      Practice {checklist.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenQa(checklist.lang)}
                      className="px-3 py-1.5 rounded-lg text-[12.5px] font-semibold text-[var(--gw-accent)] hover:underline cursor-pointer"
                    >
                      {checklist.name} Q&A →
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {checklist.categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="bg-[var(--gw-panel)]/55 border border-[var(--gw-line)] rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-display text-[16px] font-bold text-[var(--gw-ink)] m-0">
                            {cat.title}
                          </h4>
                          <p className="text-[12.5px] text-[var(--gw-muted)] mt-0.5 mb-0">
                            {cat.summary}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenPractice(checklist.lang, cat.practiceLessonId)}
                          className="shrink-0 inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--gw-accent)] hover:underline cursor-pointer"
                        >
                          Practice
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                      <ul className="space-y-2.5 m-0 p-0 list-none">
                        {cat.items.map((item) => {
                          const isChecked = Boolean(checkedTopics[item.id]);
                          return (
                            <li key={item.id} className="space-y-1.5">
                              <button
                                type="button"
                                onClick={() => onToggleTopic(item.id)}
                                aria-pressed={isChecked}
                                className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border transition-colors cursor-pointer ${
                                  isChecked
                                    ? 'bg-[var(--gw-ok-bg)] border-transparent'
                                    : 'bg-[var(--gw-card)] border-[var(--gw-line)] hover:border-[var(--gw-line2)]'
                                }`}
                              >
                                <span
                                  className={`w-4 h-4 rounded-[4px] mt-0.5 flex items-center justify-center shrink-0 border ${
                                    isChecked
                                      ? 'bg-[var(--gw-ok)] border-[var(--gw-ok)] text-white'
                                      : 'border-[var(--gw-line2)] bg-transparent'
                                  }`}
                                >
                                  {isChecked && <Check className="w-3 h-3" strokeWidth={3} />}
                                </span>
                                <span className="min-w-0">
                                  <span
                                    className={`block text-[13.5px] font-semibold leading-snug ${
                                      isChecked ? 'text-[var(--gw-ok)]' : 'text-[var(--gw-ink)]'
                                    }`}
                                  >
                                    {item.label}
                                  </span>
                                  <span className="block text-[12.5px] text-[var(--gw-soft)] leading-relaxed mt-1">
                                    {item.detail}
                                  </span>
                                </span>
                              </button>
                              {item.code && (
                                <pre className="p-2.5 rounded-lg bg-[var(--gw-code)] border border-[var(--gw-line)] text-[12px] font-mono-code text-[var(--gw-ink)] overflow-x-auto m-0">
                                  <code>{item.code}</code>
                                </pre>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: QUICK REVISION COMPARISON */}
      <section id="quick-comparison" aria-labelledby="comparison-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2
              id="comparison-heading"
              className="font-display text-[22px] sm:text-[25px] font-bold tracking-[-0.02em] text-[var(--gw-ink)] m-0"
            >
              3. Quick Revision Comparison
            </h2>
            <p className="text-[14.5px] text-[var(--gw-soft)] mt-1 mb-0">
              High-yield runtime, typing, and memory trade-offs interviewers expect you to contrast accurately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareMode((prev) => !prev)}
              aria-pressed={compareMode}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold border transition-colors cursor-pointer ${
                compareMode
                  ? 'bg-[var(--gw-btn)] text-[var(--gw-on-btn)] border-transparent'
                  : 'bg-[var(--gw-card)] text-[var(--gw-ink)] border-[var(--gw-line)] hover:border-[var(--gw-line2)]'
              }`}
            >
              {compareMode ? 'Showing 2-language diff' : 'Compare 2 languages'}
            </button>

            {compareMode && (
              <div className="flex items-center gap-1.5 text-[13px]">
                <label className="sr-only" htmlFor="compare-lang-a">
                  First language
                </label>
                <select
                  id="compare-lang-a"
                  value={compareA}
                  onChange={(e) => setCompareA(e.target.value as LangId)}
                  className="bg-[var(--gw-card)] border border-[var(--gw-line2)] rounded-lg px-2.5 py-1.5 text-[var(--gw-ink)] font-medium"
                >
                  {LANG_ORDER.map((id) => (
                    <option key={id} value={id}>
                      {LANG_META[id].name}
                    </option>
                  ))}
                </select>
                <span className="text-[var(--gw-muted)]">vs</span>
                <label className="sr-only" htmlFor="compare-lang-b">
                  Second language
                </label>
                <select
                  id="compare-lang-b"
                  value={compareB}
                  onChange={(e) => setCompareB(e.target.value as LangId)}
                  className="bg-[var(--gw-card)] border border-[var(--gw-line2)] rounded-lg px-2.5 py-1.5 text-[var(--gw-ink)] font-medium"
                >
                  {LANG_ORDER.map((id) => (
                    <option key={id} value={id}>
                      {LANG_META[id].name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left min-w-[640px]">
              <thead>
                <tr className="bg-[var(--gw-panel)] border-b border-[var(--gw-line)]">
                  <th className="py-3.5 px-4 text-[12px] font-mono-code uppercase tracking-[0.06em] text-[var(--gw-muted)] w-[130px]">
                    Feature
                  </th>
                  {visibleComparisonLangs.map((id) => {
                    const isHighlighted = !compareMode && id === activeLang;
                    return (
                      <th
                        key={id}
                        className={`py-3.5 px-4 text-[14px] font-display font-bold ${
                          isHighlighted
                            ? 'text-[var(--gw-accent)] bg-[var(--gw-accent-soft)]'
                            : 'text-[var(--gw-ink)]'
                        }`}
                      >
                        {LANG_META[id].name}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {QUICK_REVISION_COMPARISON.map((row, rowIdx) => (
                  <tr
                    key={row.feature}
                    className={
                      rowIdx < QUICK_REVISION_COMPARISON.length - 1
                        ? 'border-b border-[var(--gw-line)]'
                        : ''
                    }
                  >
                    <th
                      scope="row"
                      className="py-4 px-4 align-top font-semibold text-[14px] text-[var(--gw-ink)]"
                    >
                      {row.feature}
                    </th>
                    {visibleComparisonLangs.map((id) => {
                      const isHighlighted = !compareMode && id === activeLang;
                      return (
                        <td
                          key={id}
                          className={`py-4 px-4 align-top text-[13.5px] leading-snug ${
                            isHighlighted
                              ? 'bg-[var(--gw-accent-soft)]/55 text-[var(--gw-ink)] font-medium'
                              : 'text-[var(--gw-soft)]'
                          }`}
                        >
                          {row.values[id]}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-[var(--gw-panel)]/50 border-t border-[var(--gw-line)] text-[12.5px] text-[var(--gw-muted)] flex flex-wrap items-center justify-between gap-2">
            <span>
              Highlighted column reflects your currently selected workspace language ({LANG_META[activeLang].name}).
            </span>
            <button
              type="button"
              onClick={() => onOpenPractice(activeLang)}
              className="inline-flex items-center gap-1 font-semibold text-[var(--gw-accent)] hover:underline cursor-pointer"
            >
              Practice {LANG_META[activeLang].name} in editor
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: FOCUSED STUDY ROADMAP BUILDER */}
      <section id="study-roadmap" aria-labelledby="roadmap-heading" className="space-y-4">
        <div>
          <h2
            id="roadmap-heading"
            className="font-display text-[22px] sm:text-[25px] font-bold tracking-[-0.02em] text-[var(--gw-ink)] m-0"
          >
            4. Focused Study Roadmap Builder
          </h2>
          <p className="text-[14.5px] text-[var(--gw-soft)] mt-1 mb-0">
            Pick your target job role and experience level to generate a focused 3-week study plan and common interview questions for that exact stack.
          </p>
        </div>

        <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 sm:p-6 space-y-6">
          {/* Selectors */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-5 pb-5 border-b border-[var(--gw-line)]">
            <fieldset className="border-0 p-0 m-0">
              <legend className="text-[12px] font-mono-code uppercase tracking-[0.06em] text-[var(--gw-muted)] mb-2.5">
                Target Job Role
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {ROLE_OPTIONS.map((opt) => {
                  const selected = role === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeRole(opt.id)}
                      aria-pressed={selected}
                      className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[var(--gw-btn)] text-[var(--gw-on-btn)] border-transparent'
                          : 'bg-[var(--gw-panel)]/55 text-[var(--gw-ink)] border-[var(--gw-line)] hover:border-[var(--gw-line2)]'
                      }`}
                    >
                      <span className="block text-[13.5px] font-semibold leading-tight">
                        {opt.label}
                      </span>
                      <span
                        className={`block text-[11.5px] mt-0.5 leading-snug ${
                          selected ? 'text-white/80' : 'text-[var(--gw-muted)]'
                        }`}
                      >
                        {opt.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="border-0 p-0 m-0">
              <legend className="text-[12px] font-mono-code uppercase tracking-[0.06em] text-[var(--gw-muted)] mb-2.5">
                Experience Level
              </legend>
              <div className="grid grid-cols-1 gap-2">
                {LEVEL_OPTIONS.map((opt) => {
                  const selected = level === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeLevel(opt.id)}
                      aria-pressed={selected}
                      className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[var(--gw-accent)] text-white border-transparent'
                          : 'bg-[var(--gw-panel)]/55 text-[var(--gw-ink)] border-[var(--gw-line)] hover:border-[var(--gw-line2)]'
                      }`}
                    >
                      <span className="block text-[13.5px] font-semibold leading-tight">
                        {opt.label}
                      </span>
                      <span
                        className={`block text-[11.5px] mt-0.5 leading-snug ${
                          selected ? 'text-white/85' : 'text-[var(--gw-muted)]'
                        }`}
                      >
                        {opt.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Generated Roadmap Summary */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <div className="text-[12px] font-mono-code text-[var(--gw-accent)] font-semibold mb-1">
                  {roadmap.roleLabel} · {roadmap.levelLabel}
                </div>
                <h3 className="font-display text-[22px] font-bold text-[var(--gw-ink)] m-0 leading-snug">
                  {roadmap.headline}
                </h3>
                <p className="text-[14px] text-[var(--gw-soft)] mt-1.5 mb-0 leading-relaxed">
                  {roadmap.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {roadmap.primaryLanguages.map((langId) => (
                  <button
                    key={langId}
                    type="button"
                    onClick={() => onOpenPractice(langId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    Start {LANG_META[langId].name} Practice
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* 3-Week Phases */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {roadmap.phases.map((phase) => (
                <div
                  key={phase.phase}
                  className="bg-[var(--gw-panel)]/65 border border-[var(--gw-line)] rounded-xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[12px] font-mono-code text-[var(--gw-muted)] mb-1.5">
                      <span className="font-semibold text-[var(--gw-accent)]">{phase.phase}</span>
                      <span>{phase.duration}</span>
                    </div>
                    <h4 className="font-display text-[16px] font-bold text-[var(--gw-ink)] mb-2.5 leading-snug">
                      {phase.title}
                    </h4>
                    <ul className="space-y-2 m-0 p-0 list-none text-[13px] text-[var(--gw-soft)] leading-relaxed">
                      {phase.focusItems.map((focusItem, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[var(--gw-accent)] font-bold mt-0.5">·</span>
                          <span>{focusItem}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {phase.recommendedLang && (
                    <div className="mt-4 pt-3 border-t border-[var(--gw-line)]">
                      <button
                        type="button"
                        onClick={() => onOpenQa(phase.recommendedLang!)}
                        className="text-[12.5px] font-semibold text-[var(--gw-accent)] hover:underline cursor-pointer"
                      >
                        Drill {LANG_META[phase.recommendedLang].name} Q&A →
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Common Interview Questions for this exact stack */}
            <div className="pt-2 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="font-display text-[16px] font-bold text-[var(--gw-ink)] m-0">
                  Common interview questions for {roadmap.roleLabel} ({roadmap.levelLabel})
                </h4>
                <span className="text-[12px] text-[var(--gw-muted)]">Click to reveal answer cue</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {roadmap.commonQuestions.map((q, idx) => {
                  const key = `${roadmap.role}-${roadmap.level}-${idx}`;
                  const isOpen = Boolean(revealedHints[key]);
                  return (
                    <div
                      key={key}
                      className="bg-[var(--gw-panel)]/45 border border-[var(--gw-line)] rounded-xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="text-[11.5px] font-mono-code text-[var(--gw-accent)] font-semibold mb-1">
                          {q.topic}
                        </div>
                        <p className="text-[13.5px] font-medium text-[var(--gw-ink)] leading-snug m-0">
                          {q.question}
                        </p>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => toggleHint(key)}
                          aria-expanded={isOpen}
                          className="text-[12.5px] font-semibold text-[var(--gw-soft)] hover:text-[var(--gw-ink)] underline-offset-2 hover:underline cursor-pointer"
                        >
                          {isOpen ? 'Hide answer cue' : 'Reveal answer cue'}
                        </button>
                        {isOpen && (
                          <p className="text-[12.5px] text-[var(--gw-soft)] mt-2 mb-0 pt-2 border-t border-[var(--gw-line)] leading-relaxed">
                            {q.hint}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Internal practice CTA banner */}
            <div className="bg-[var(--gw-panel)] border border-[var(--gw-line)] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[14px] font-semibold text-[var(--gw-ink)]">
                  Ready to put this roadmap into practice?
                </div>
                <p className="text-[13px] text-[var(--gw-soft)] m-0 mt-0.5">
                  Jump directly into hands-on exercises and curated interview Q&amp;A across C, C++, Java, Python, and JavaScript.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenPractice(roadmap.primaryLanguages[0] ?? activeLang)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Open Practice Editor
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenQa(roadmap.primaryLanguages[0] ?? activeLang)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold bg-[var(--gw-card)] border border-[var(--gw-line2)] text-[var(--gw-ink)] hover:border-[var(--gw-accent)] transition-colors cursor-pointer"
                >
                  Browse Interview Q&amp;A
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
