import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Code2,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { LANG_META, LESSON_BANK } from '../data/lessons';
import type { LangId, Lesson } from '../types/gridwork';
import { executeLesson, type RunResult } from '../utils/runner';

interface PracticeViewProps {
  lang: LangId;
  lessonIndex: number;
  doneMap: Record<string, boolean>;
  codeMap: Record<string, string>;
  onSelectLesson: (index: number) => void;
  onUpdateCode: (key: string, value: string) => void;
  onMarkDone: (key: string) => void;
  onResetLesson: (key: string) => void;
  onJumpToGuide: () => void;
}

/** Safely parses trusted static strings containing `<code>...</code>` without innerHTML. */
export const InlineCodeText: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const parts = text.split(/(<code>.*?<\/code>)/g);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('<code>') && part.endsWith('</code>')) {
          const inner = part.slice(6, -7);
          return (
            <code
              key={idx}
              className="font-mono-code text-[0.87em] bg-[var(--gw-code)] border border-[var(--gw-line)] px-1.5 py-0.5 rounded-[5px] text-[var(--gw-ink)]"
            >
              {inner}
            </code>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};

export const PracticeView: React.FC<PracticeViewProps> = ({
  lang,
  lessonIndex,
  doneMap,
  codeMap,
  onSelectLesson,
  onUpdateCode,
  onMarkDone,
  onResetLesson,
  onJumpToGuide,
}) => {
  const lessons = LESSON_BANK[lang];
  const safeIndex = Math.max(0, Math.min(lessonIndex, lessons.length - 1));
  const lesson: Lesson = lessons[safeIndex];
  const lessonKey = `${lang}:${lesson.id}`;
  const currentCode = codeMap[lessonKey] ?? lesson.starter;

  const [result, setResult] = useState<RunResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showWalkthrough, setShowWalkthrough] = useState(false);

  // Reset transient output panels when switching lesson or language
  useEffect(() => {
    setResult(null);
    setShowHint(false);
    setShowWalkthrough(false);
  }, [lang, safeIndex]);

  const handleRun = () => {
    const runResult = executeLesson(lesson, currentCode);
    setResult(runResult);
    if (runResult.passedAll) {
      onMarkDone(lessonKey);
    }
  };

  const handleLoadSolution = () => {
    onUpdateCode(lessonKey, lesson.solution);
    setResult(null);
  };

  const handleReset = () => {
    onResetLesson(lessonKey);
    setResult(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = currentCode.slice(0, start) + '  ' + currentCode.slice(end);
      onUpdateCode(lessonKey, next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
    }
  };

  const meta = LANG_META[lang];
  const hasNext = safeIndex < lessons.length - 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)] gap-6 items-start">
      {/* Lesson navigation sidebar */}
      <aside aria-label="Lesson list" className="lg:sticky lg:top-[76px]">
        <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-xl p-3">
          <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-[var(--gw-line)]">
            <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--gw-muted)]">
              {meta.name} Track
            </span>
            <span className="text-[12px] font-mono-code tabular-nums text-[var(--gw-muted)]">
              {lessons.filter((l) => doneMap[`${lang}:${l.id}`]).length}/{lessons.length}
            </span>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto lg:max-h-[calc(100vh-220px)] pb-1 lg:pb-0">
            {lessons.map((item, idx) => {
              const key = `${lang}:${item.id}`;
              const isDone = Boolean(doneMap[key]);
              const isActive = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectLesson(idx)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left text-[13px] transition-colors shrink-0 lg:shrink lg:w-full cursor-pointer ${
                    isActive
                      ? 'bg-[var(--gw-accent-soft)] text-[var(--gw-ink)] font-semibold'
                      : 'text-[var(--gw-soft)] hover:bg-[var(--gw-panel)] hover:text-[var(--gw-ink)]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 mt-0.5 rounded-full flex items-center justify-center text-[11px] font-mono-code tabular-nums shrink-0 ${
                      isDone
                        ? 'bg-[var(--gw-ok)] text-white'
                        : isActive
                        ? 'bg-[var(--gw-accent)] text-white'
                        : 'border border-[var(--gw-line2)] text-[var(--gw-muted)]'
                    }`}
                  >
                    {isDone ? <Check className="w-3 h-3" strokeWidth={2.5} /> : idx + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate">{item.title}</span>
                    {item.category && (
                      <span className="hidden lg:block text-[11px] font-normal text-[var(--gw-muted)] truncate">
                        {item.category}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="mt-3 pt-3 border-t border-[var(--gw-line)] px-2">
            <p className="text-[12px] text-[var(--gw-muted)] leading-snug mb-2">
              {meta.focus} · {meta.executionNote}
            </p>
            <button
              type="button"
              onClick={onJumpToGuide}
              className="text-[12.5px] font-semibold text-[var(--gw-accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Open {meta.name} interview checklist
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Active lesson panel */}
      <section className="min-w-0 space-y-5">
        {/* Brief card */}
        <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="text-[12.5px] font-mono-code text-[var(--gw-muted)] tabular-nums">
              {lesson.category ? (
                <>
                  <span className="text-[var(--gw-accent)] font-semibold">{lesson.category}</span> ·{' '}
                </>
              ) : null}
              Lesson {safeIndex + 1} of {lessons.length} · {meta.name} ·{' '}
              <span className="text-[var(--gw-soft)]">{meta.executionNote}</span>
            </div>
            {doneMap[lessonKey] && (
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--gw-ok)]">
                <CheckCircle2 className="w-4 h-4" />
                Completed
              </span>
            )}
          </div>

          <h1 className="font-display text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-tight text-[var(--gw-ink)] mb-2.5">
            {lesson.title}
          </h1>

          <p className="text-[15.5px] text-[var(--gw-soft)] leading-relaxed mb-4">
            <InlineCodeText text={lesson.lede} />
          </p>

          <div className="bg-[var(--gw-panel)] border border-[var(--gw-line)] rounded-xl p-4">
            <div className="text-[11.5px] font-semibold uppercase tracking-[0.07em] text-[var(--gw-muted)] mb-1">
              Your task
            </div>
            <p className="text-[14.5px] text-[var(--gw-ink)] leading-relaxed m-0">
              <InlineCodeText text={lesson.task} />
            </p>
          </div>
        </div>

        {/* Code editor card */}
        <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[var(--gw-panel)] border-b border-[var(--gw-line)]">
            <div className="flex items-center gap-2 text-[12.5px] font-mono-code text-[var(--gw-soft)]">
              <Code2 className="w-4 h-4 text-[var(--gw-muted)]" />
              <span>
                {lesson.id}.{lesson.fileExt}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12.5px] font-medium text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:bg-[var(--gw-card)] border border-transparent hover:border-[var(--gw-line)] transition-colors cursor-pointer"
                title="Reset starter code"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {lang === 'js' ? 'Run & check' : 'Check structure'}
              </button>
            </div>
          </div>

          <label htmlFor="gridwork-code-editor" className="sr-only">
            Code editor for {lesson.title}
          </label>
          <textarea
            id="gridwork-code-editor"
            value={currentCode}
            onChange={(e) => onUpdateCode(lessonKey, e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            rows={10}
            className="gw-editor-textarea block w-full min-h-[220px] p-4 text-[var(--gw-ink)] border-0 resize-y focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-[var(--gw-line)] bg-[var(--gw-card)] text-[12.5px]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                aria-expanded={showHint}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--gw-line)] text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:border-[var(--gw-line2)] transition-colors cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {showHint ? 'Hide hint' : 'Hint'}
              </button>
              <button
                type="button"
                onClick={() => setShowWalkthrough((prev) => !prev)}
                aria-expanded={showWalkthrough}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--gw-line)] text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:border-[var(--gw-line2)] transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                {showWalkthrough ? 'Hide walkthrough' : 'Walkthrough'}
              </button>
              <button
                type="button"
                onClick={handleLoadSolution}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[var(--gw-accent)] hover:underline font-medium cursor-pointer"
              >
                Load solution
              </button>
            </div>
            <span className="text-[12px] font-mono-code text-[var(--gw-muted)]">
              Ctrl/⌘ + Enter to run
            </span>
          </div>
        </div>

        {/* Hint box */}
        {showHint && (
          <div className="bg-[var(--gw-card)] border border-[var(--gw-line2)] rounded-xl p-4 text-[14px] text-[var(--gw-soft)]">
            <span className="font-semibold text-[var(--gw-ink)] mr-2">Hint:</span>
            <InlineCodeText text={lesson.hint} />
          </div>
        )}

        {/* Walkthrough box */}
        {showWalkthrough && (
          <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--gw-line)]">
              <h2 className="font-display text-[17px] font-bold text-[var(--gw-ink)] m-0">
                Step-by-step walkthrough
              </h2>
              <button
                type="button"
                onClick={handleLoadSolution}
                className="text-[13px] font-semibold text-[var(--gw-accent)] hover:underline cursor-pointer"
              >
                Copy working solution into editor
              </button>
            </div>

            <ol className="space-y-4 m-0 p-0 list-none">
              {lesson.steps.map((step, i) => (
                <li key={i} className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-code text-[12px] font-semibold text-[var(--gw-accent)] tabular-nums">
                      0{i + 1}
                    </span>
                    <span className="font-semibold text-[14.5px] text-[var(--gw-ink)]">
                      {step.title}
                    </span>
                  </div>
                  <p className="text-[14px] text-[var(--gw-soft)] m-0 pl-6 leading-relaxed">
                    <InlineCodeText text={step.explanation} />
                  </p>
                  {step.code && (
                    <pre className="ml-6 p-3 rounded-lg bg-[var(--gw-code)] border border-[var(--gw-line)] text-[13px] font-mono-code text-[var(--gw-ink)] overflow-x-auto m-0">
                      <code>{step.code}</code>
                    </pre>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Runner output & test assertions */}
        <div
          aria-live="polite"
          className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5"
        >
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--gw-line)]">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--gw-ink)]">
              <Terminal className="w-4 h-4 text-[var(--gw-muted)]" />
              <span>{lang === 'js' ? 'Output & checks' : 'Structure checks'}</span>
            </div>
            {result && !result.error && (
              <span
                className={`text-[12.5px] font-semibold tabular-nums ${
                  result.passedAll ? 'text-[var(--gw-ok)]' : 'text-[var(--gw-bad)]'
                }`}
              >
                {result.tests.filter((t) => t.passed).length} / {result.tests.length} passed
              </span>
            )}
          </div>

          {!result && (
            <p className="text-[13.5px] text-[var(--gw-muted)] m-0">
              Press <strong className="text-[var(--gw-soft)]">{lang === 'js' ? 'Run & check' : 'Check structure'}</strong> to verify your solution.
              {lesson.expectedOutput ? ` Expected output: ${lesson.expectedOutput}` : ''}
            </p>
          )}

          {result?.error && (
            <div className="p-3.5 rounded-xl bg-[var(--gw-bad-bg)] text-[var(--gw-bad)] text-[13.5px] font-mono-code">
              <strong>{result.error.name}:</strong> {result.error.message}
            </div>
          )}

          {result && !result.error && (
            <div className="space-y-4">
              {result.logs.length > 0 && (
                <div>
                  <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--gw-muted)] mb-1.5">
                    Console output
                  </div>
                  <pre className="p-3 rounded-lg bg-[var(--gw-code)] border border-[var(--gw-line)] text-[13px] font-mono-code text-[var(--gw-ink)] m-0 overflow-x-auto">
                    {result.logs.join('\n')}
                  </pre>
                </div>
              )}

              {result.mode === 'structural' && lesson.expectedOutput && result.passedAll && (
                <div className="text-[13px] text-[var(--gw-soft)] bg-[var(--gw-panel)] border border-[var(--gw-line)] rounded-lg px-3 py-2 font-mono-code">
                  Expected runtime output: {lesson.expectedOutput}
                </div>
              )}

              <ul className="space-y-2 m-0 p-0 list-none">
                {result.tests.map((test, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-2.5 px-3 py-2 rounded-lg text-[13.5px] ${
                      test.passed
                        ? 'bg-[var(--gw-ok-bg)] text-[var(--gw-ok)]'
                        : 'bg-[var(--gw-bad-bg)] text-[var(--gw-bad)]'
                    }`}
                  >
                    {test.passed ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span className="font-medium">{test.label}</span>
                  </li>
                ))}
              </ul>

              {result.passedAll && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--gw-line)]">
                  <span className="text-[14px] font-semibold text-[var(--gw-ok)]">
                    All checks passed. Nice work.
                  </span>
                  {hasNext ? (
                    <button
                      type="button"
                      onClick={() => onSelectLesson(safeIndex + 1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13.5px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      Next lesson
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onJumpToGuide}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13.5px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      Review Interview Guide
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer quick status */}
        <div className="flex items-center justify-between text-[12.5px] text-[var(--gw-muted)] px-1">
          <span className="inline-flex items-center gap-1.5">
            {doneMap[lessonKey] ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--gw-ok)]" />
            ) : (
              <Circle className="w-3.5 h-3.5" />
            )}
            Progress and edits save automatically in your browser
          </span>
          {hasNext && (
            <button
              type="button"
              onClick={() => onSelectLesson(safeIndex + 1)}
              className="hover:text-[var(--gw-ink)] transition-colors cursor-pointer"
            >
              Skip to next →
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
