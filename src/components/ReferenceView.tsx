import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { LANG_META } from '../data/lessons';
import { REFERENCE_BANK } from '../data/reference';
import type { LangId } from '../types/gridwork';
import { computeProgress, filterConcepts, filterQaItems } from '../utils/runner';

interface ReferenceViewProps {
  mode: 'concepts' | 'qa';
  lang: LangId;
  knownMap: Record<string, boolean>;
  onToggleKnown: (key: string) => void;
}

export const ReferenceView: React.FC<ReferenceViewProps> = ({
  mode,
  lang,
  knownMap,
  onToggleKnown,
}) => {
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [onlyUnknown, setOnlyUnknown] = useState(false);

  const bank = REFERENCE_BANK[lang];
  const meta = LANG_META[lang];

  const items = useMemo(() => {
    if (mode === 'concepts') {
      const filtered = filterConcepts(bank.concepts, query);
      return onlyUnknown
        ? filtered.filter((c) => !knownMap[`${lang}:c:${c.id}`])
        : filtered;
    }
    const filtered = filterQaItems(bank.qa, query);
    return onlyUnknown
      ? filtered.filter((q) => !knownMap[`${lang}:q:${q.id}`])
      : filtered;
  }, [bank, lang, mode, query, onlyUnknown, knownMap]);

  const totalItems = mode === 'concepts' ? bank.concepts.length : bank.qa.length;
  const knownCount = useMemo(() => {
    if (mode === 'concepts') {
      return bank.concepts.filter((c) => knownMap[`${lang}:c:${c.id}`]).length;
    }
    return bank.qa.filter((q) => knownMap[`${lang}:q:${q.id}`]).length;
  }, [bank, lang, mode, knownMap]);

  const progress = computeProgress(knownCount, totalItems);

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    items.forEach((it) => {
      next[it.id] = true;
    });
    setOpenIds(next);
  };

  const collapseAll = () => {
    setOpenIds({});
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header & filter bar */}
      <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[12px] font-mono-code text-[var(--gw-accent)] font-semibold mb-1">
              {meta.name} · {meta.focus}
            </div>
            <h1 className="font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.025em] text-[var(--gw-ink)] m-0">
              {mode === 'concepts' ? `${meta.name} Core Concepts` : `${meta.name} Interview Q&A`}
            </h1>
          </div>
          <div className="text-right">
            <div className="text-[13px] font-mono-code tabular-nums text-[var(--gw-ink)] font-semibold">
              {progress.completed} / {progress.total} marked known
            </div>
            <div className="w-40 h-1.5 rounded-full bg-[var(--gw-line)] mt-1.5 overflow-hidden ml-auto">
              <div
                className="h-full bg-[var(--gw-ok)] transition-all duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[var(--gw-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="ref-search-input" className="sr-only">
              Search {meta.name} {mode === 'concepts' ? 'concepts' : 'interview questions'}
            </label>
            <input
              id="ref-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${meta.name} ${mode === 'concepts' ? 'concepts, keywords, code...' : 'interview questions...'}`}
              className="w-full pl-9 pr-9 py-2 rounded-xl bg-[var(--gw-panel)] border border-[var(--gw-line)] text-[14px] text-[var(--gw-ink)] placeholder:text-[var(--gw-muted)] focus:border-[var(--gw-accent)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--gw-muted)] hover:text-[var(--gw-ink)] p-0.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOnlyUnknown((prev) => !prev)}
            aria-pressed={onlyUnknown}
            className={`px-3 py-2 rounded-xl text-[13px] font-semibold border transition-colors cursor-pointer ${
              onlyUnknown
                ? 'bg-[var(--gw-btn)] text-[var(--gw-on-btn)] border-transparent'
                : 'bg-[var(--gw-panel)] text-[var(--gw-soft)] border-[var(--gw-line)] hover:text-[var(--gw-ink)]'
            }`}
          >
            Needs review only
          </button>

          <div className="flex items-center gap-1.5 text-[12.5px]">
            <button
              type="button"
              onClick={expandAll}
              className="px-2.5 py-2 rounded-lg text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:bg-[var(--gw-panel)] cursor-pointer"
            >
              Expand all
            </button>
            <span className="text-[var(--gw-muted)]">·</span>
            <button
              type="button"
              onClick={collapseAll}
              className="px-2.5 py-2 rounded-lg text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:bg-[var(--gw-panel)] cursor-pointer"
            >
              Collapse
            </button>
          </div>
        </div>
      </div>

      {/* Results list */}
      {items.length === 0 ? (
        <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-8 text-center">
          <p className="text-[15px] text-[var(--gw-soft)] m-0">
            No matching {mode === 'concepts' ? 'concepts' : 'questions'} found.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOnlyUnknown(false);
            }}
            className="mt-3 text-[13.5px] font-semibold text-[var(--gw-accent)] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
          {items.map((item, idx) => {
            const knownKey =
              mode === 'concepts' ? `${lang}:c:${item.id}` : `${lang}:q:${item.id}`;
            const isKnown = Boolean(knownMap[knownKey]);
            const isOpen = Boolean(openIds[item.id]);
            const heading = 'title' in item ? item.title : item.question;
            const detail = 'body' in item ? item.body : item.answer;
            const snippet = 'code' in item ? item.code : undefined;

            return (
              <article
                key={item.id}
                className={`bg-[var(--gw-card)] border rounded-2xl transition-colors ${
                  isKnown ? 'border-[var(--gw-ok)]/40' : 'border-[var(--gw-line)]'
                }`}
              >
                <div className="flex items-start gap-2 p-4">
                  <button
                    type="button"
                    onClick={() => toggleOpen(item.id)}
                    aria-expanded={isOpen}
                    className="flex-1 text-left flex items-start gap-3 min-w-0 cursor-pointer"
                  >
                    <span className="font-mono-code text-[12px] text-[var(--gw-muted)] tabular-nums mt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-[15.5px] font-semibold text-[var(--gw-ink)] leading-snug">
                      {heading}
                    </span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleKnown(knownKey)}
                      aria-pressed={isKnown}
                      aria-label={isKnown ? `Unmark ${heading} as known` : `Mark ${heading} as known`}
                      title={isKnown ? 'Marked as known' : 'Mark as known'}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                        isKnown
                          ? 'bg-[var(--gw-ok-bg)] text-[var(--gw-ok)] border-transparent'
                          : 'bg-transparent text-[var(--gw-muted)] border-[var(--gw-line)] hover:text-[var(--gw-ink)] hover:border-[var(--gw-line2)]'
                      }`}
                    >
                      <Check className="w-3 h-3" strokeWidth={2.5} />
                      <span>{isKnown ? 'Known' : 'Know'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleOpen(item.id)}
                      aria-label={isOpen ? 'Collapse details' : 'Expand details'}
                      className="p-1 text-[var(--gw-muted)] hover:text-[var(--gw-ink)] cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-[var(--gw-line)] space-y-3">
                    <p className="text-[14px] text-[var(--gw-soft)] leading-relaxed m-0">
                      {detail}
                    </p>
                    {snippet && (
                      <pre className="p-3 rounded-xl bg-[var(--gw-code)] border border-[var(--gw-line)] text-[12.5px] font-mono-code text-[var(--gw-ink)] overflow-x-auto m-0">
                        <code>{snippet}</code>
                      </pre>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
