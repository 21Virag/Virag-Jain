import React, { useState } from 'react';
import { ArrowRight, Check, Moon, RotateCw, Sun } from 'lucide-react';
import {
  LANGUAGE_CHECKLISTS,
  QUICK_REVISION_COMPARISON,
  UNIVERSAL_CORE_CONCEPTS,
} from '../data/interviewGuide';
import { LANG_META, LANG_ORDER } from '../data/lessons';
import type { LangId, WorkspaceMode } from '../types/gridwork';
import { BrandMark, HorizonCanvas, StippleOrb } from './StippleBrand';
import { AuthButton } from './AuthButton';
import { ShowreelSection } from './ShowreelSection';

interface LandingPageProps {
  activeLang: LangId;
  isDark: boolean;
  onOpenWorkspace: (mode?: WorkspaceMode, lang?: LangId) => void;
  onOpenShowreel: () => void;
  onToggleTheme: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'Do I need to install anything or create an account?',
    a: 'No. Everything runs right in your browser with automatic local saving, and you can optionally sign in with Google anytime to keep your lessons, code edits, and interview checklists synced across devices.',
  },
  {
    q: 'Which programming languages are included?',
    a: 'All five core interview languages: C (Systems & Memory), C++ (Performance & STL), Java (Enterprise, JVM & Concurrency), Python (Data Structures & Pythonic Internals), and JavaScript (Asynchronous & Web Runtime).',
  },
  {
    q: 'How does the Interview Blueprint help me prepare?',
    a: 'It brings together the Universal Core Concepts (DSA, Control Flow, OOP), language-specific interview checklists, a 5-language Quick Revision Comparison matrix, and an interactive Role + Experience study roadmap builder.',
  },
  {
    q: 'How do checks work across the 5 languages?',
    a: 'JavaScript lessons execute live in an isolated browser sandbox against real test assertions. C, C++, Java, and Python exercises validate key language structures and patterns right away without waiting on remote compilers.',
  },
  {
    q: 'Can I tailor my study roadmap to my target role?',
    a: 'Yes. Inside the Interview Guide, pick your target role (Frontend, Backend, Embedded / Systems, Data Science / ML, or Full-Stack) and experience level (Fresher or Experienced) to get a focused 3-week study plan and stack-specific questions.',
  },
  {
    q: 'How can I practice coding problems and interview Q&As?',
    a: 'Switch between Practice, Interview Guide, Concepts, and Interview Q&A inside the Gridwork workspace to drill coding exercises, review 80+ curated interview questions, and track your readiness across all five languages.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  activeLang,
  isDark,
  onOpenWorkspace,
  onOpenShowreel,
  onToggleTheme,
}) => {
  const [vignetteKey, setVignetteKey] = useState(0);
  const [ctaPos, setCtaPos] = useState({ mx: '50%', my: '50%', glow: 0 });
  const [previewLang, setPreviewLang] = useState<LangId>(activeLang);

  const handleCtaMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCtaPos({
      mx: `${Math.round(e.clientX - rect.left)}px`,
      my: `${Math.round(e.clientY - rect.top)}px`,
      glow: 1,
    });
  };

  const handleCtaLeave = () => {
    setCtaPos((prev) => ({ ...prev, glow: 0 }));
  };

  const selectedChecklist = LANGUAGE_CHECKLISTS[previewLang];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--gw-paper)] text-[var(--gw-ink)]">
      {/* 3-Zone Sticky Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[var(--gw-paper)]/88 backdrop-blur-md border-b border-[var(--gw-line)]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-7 h-[64px] flex items-center justify-between gap-2 sm:gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2 sm:gap-2.5 font-display font-bold text-[17px] sm:text-[18px] tracking-[-0.025em] text-[var(--gw-ink)] no-underline shrink-0"
          >
            <BrandMark className="w-[24px] h-[24px] sm:w-[26px] sm:h-[26px]" />
            <span>Gridwork</span>
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-[14px] font-medium">
            <a href="#showreel" className="text-[var(--gw-soft)] hover:text-[var(--gw-ink)] transition-colors no-underline whitespace-nowrap shrink-0">
              Showreel
            </a>
            <a href="#how" className="text-[var(--gw-soft)] hover:text-[var(--gw-ink)] transition-colors no-underline whitespace-nowrap shrink-0">
              How it works
            </a>
            <a href="#blueprint" className="text-[var(--gw-soft)] hover:text-[var(--gw-ink)] transition-colors no-underline whitespace-nowrap shrink-0">
              Blueprint
            </a>
            <a href="#comparison" className="text-[var(--gw-soft)] hover:text-[var(--gw-ink)] transition-colors no-underline whitespace-nowrap shrink-0">
              5-Language Matrix
            </a>
            <a href="#faq" className="text-[var(--gw-soft)] hover:text-[var(--gw-ink)] transition-colors no-underline whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-9 h-9 rounded-lg border border-[var(--gw-line)] bg-[var(--gw-card)] text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:border-[var(--gw-line2)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <AuthButton />
            <button
              type="button"
              onClick={() => onOpenWorkspace('learn', activeLang)}
              className="inline-flex items-center gap-1.5 h-9 px-3 sm:px-4 rounded-lg text-[13px] sm:text-[13.5px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <span>Start coding</span>
              <ArrowRight className="w-3.5 h-3.5 hidden sm:inline-block" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* HERO SECTION */}
        <section className="max-w-[1120px] mx-auto px-5 sm:px-7 pt-10 pb-16 sm:pt-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] gap-10 lg:gap-8 items-center">
            <div className="space-y-6">
              <div className="text-[13px] font-mono-code text-[var(--gw-muted)]">
                Interactive lessons · Interview checklists · Study roadmaps
              </div>

              <h1 className="font-display text-[42px] sm:text-[54px] lg:text-[60px] font-bold tracking-[-0.035em] leading-[1.03] text-[var(--gw-ink)] m-0">
                Learn to code and ace technical interviews.
              </h1>

              <p className="text-[16.5px] sm:text-[17.5px] text-[var(--gw-soft)] leading-[1.6] max-w-[540px] m-0">
                Write real code in the browser, verify every step instantly, and master the core concepts, language internals, and revision checklists interviewers test across C, C++, Java, Python, and JavaScript.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('learn', activeLang)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-[15px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Start coding
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('guide', activeLang)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-[15px] font-semibold bg-[var(--gw-card)] border border-[var(--gw-line2)] text-[var(--gw-ink)] hover:border-[var(--gw-accent)] transition-colors cursor-pointer"
                >
                  Open Interview Guide
                </button>
              </div>

              {/* 5-Language direct selector strip */}
              <div className="pt-3 border-t border-[var(--gw-line)]">
                <div className="text-[12px] font-mono-code uppercase tracking-[0.06em] text-[var(--gw-muted)] mb-2.5">
                  Learn & prepare in 5 languages
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {LANG_ORDER.map((id) => (
                    <button
                      key={id}
                      type="button"
                      title={`${LANG_META[id].name} — ${LANG_META[id].focus}`}
                      onClick={() => onOpenWorkspace('learn', id)}
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13.5px] font-semibold bg-[var(--gw-card)] border border-[var(--gw-line)] text-[var(--gw-ink)] hover:border-[var(--gw-accent)] transition-colors cursor-pointer"
                    >
                      <span>{LANG_META[id].name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive 3D Stippled Sphere */}
            <div className="flex flex-col items-center">
              <StippleOrb isDark={isDark} />
              <span className="text-[12px] font-mono-code text-[var(--gw-muted)] mt-2">
                Drag to spin · click to ripple
              </span>
            </div>
          </div>
        </section>

        {/* 15-SECOND MOTION GRAPHICS SHOWREEL */}
        <ShowreelSection onOpenFullStudio={onOpenShowreel} />

        {/* HOW IT WORKS — 3 ANIMATED VIGNETTES */}
        <section id="how" className="border-t border-[var(--gw-line)] py-16 sm:py-20">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-7 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <div className="text-[12px] font-mono-code uppercase tracking-[0.08em] text-[var(--gw-accent)] font-semibold mb-1.5">
                  How Gridwork works
                </div>
                <h2 className="font-display text-[30px] sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--gw-ink)] m-0">
                  Short lessons, real checks, and structured revision.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setVignetteKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium bg-[var(--gw-card)] border border-[var(--gw-line)] text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:border-[var(--gw-line2)] transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Replay preview
              </button>
            </div>

            <div key={vignetteKey} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Step 1: Write & run */}
              <article className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 flex flex-col justify-between gap-5">
                <div className="gw-vig gw-dot-bg relative h-44 rounded-xl border border-[var(--gw-line)] bg-[var(--gw-panel)] overflow-hidden p-4">
                  <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-lg p-3 font-mono-code text-[12px] text-[var(--gw-ink)]">
                    <div className="text-[var(--gw-muted)] text-[10.5px] mb-1">vars.js</div>
                    <div className="flex items-center">
                      <span className="gw-type">const count = 4;</span>
                      <span className="gw-caret" />
                    </div>
                  </div>
                  <div className="gw-press absolute left-1/2 bottom-5 -translate-x-1/2 px-3 py-1 rounded-md bg-[var(--gw-btn)] text-[var(--gw-on-btn)] text-[11.5px] font-semibold">
                    Run &amp; check
                  </div>
                  <div className="gw-pop absolute right-4 bottom-4 w-7 h-7 rounded-full bg-[var(--gw-ok)] text-white flex items-center justify-center">
                    <Check className="w-4 h-4" strokeWidth={3} />
                  </div>
                  <div
                    aria-hidden="true"
                    className="gw-cur1 absolute w-3 h-3 rounded-full border-2 border-[var(--gw-accent)] bg-[var(--gw-card)] pointer-events-none"
                  />
                </div>
                <div>
                  <div className="text-[12px] font-mono-code text-[var(--gw-muted)] mb-1">01 · Practice</div>
                  <h3 className="font-display text-[19px] font-bold text-[var(--gw-ink)] m-0 mb-1.5">
                    Write code on a grid canvas
                  </h3>
                  <p className="text-[14px] text-[var(--gw-soft)] m-0 leading-relaxed">
                    Every lesson gives one concrete task, a clean grid-lined editor, step-by-step walkthroughs, and instant checks.
                  </p>
                </div>
              </article>

              {/* Step 2: Check off interview internals */}
              <article className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 flex flex-col justify-between gap-5">
                <div className="gw-vig gw-dot-bg relative h-44 rounded-xl border border-[var(--gw-line)] bg-[var(--gw-panel)] overflow-hidden p-4 flex flex-col justify-center gap-2">
                  <div className="gw-slide bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-lg px-3 py-2 text-[12px] font-semibold text-[var(--gw-ink)] max-w-[190px]">
                    Pointers, vtable, GIL, Event Loop
                  </div>
                  <div className="gw-stamp self-end px-2.5 py-1 rounded-md border border-[var(--gw-ok)] bg-[var(--gw-ok-bg)] text-[var(--gw-ok)] font-mono-code text-[11px] font-bold">
                    INTERVIEW READY
                  </div>
                  <div
                    aria-hidden="true"
                    className="gw-cur2 absolute w-3 h-3 rounded-full border-2 border-[var(--gw-accent)] bg-[var(--gw-card)] pointer-events-none"
                  />
                </div>
                <div>
                  <div className="text-[12px] font-mono-code text-[var(--gw-muted)] mb-1">02 · Checklists</div>
                  <h3 className="font-display text-[19px] font-bold text-[var(--gw-ink)] m-0 mb-1.5">
                    Master language internals
                  </h3>
                  <p className="text-[14px] text-[var(--gw-soft)] m-0 leading-relaxed">
                    Track Universal DSA &amp; OOP topics alongside deep checklists tailored for C, C++, Java, Python, and JavaScript.
                  </p>
                </div>
              </article>

              {/* Step 3: Follow your role roadmap */}
              <article className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 flex flex-col justify-between gap-5">
                <div className="gw-vig gw-dot-bg relative h-44 rounded-xl border border-[var(--gw-line)] bg-[var(--gw-panel)] overflow-hidden p-4">
                  <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between text-[11.5px] font-mono-code text-[var(--gw-muted)]">
                      <span>Study Roadmap</span>
                      <span className="gw-press2 text-[var(--gw-accent)] font-semibold">3 Weeks</span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--gw-line)] overflow-hidden">
                      <div className="gw-bar-anim h-full bg-[var(--gw-accent)] origin-left" />
                    </div>
                  </div>
                  <div className="gw-toast-anim absolute left-1/2 bottom-4 px-3 py-1 rounded-lg bg-[var(--gw-card)] border border-[var(--gw-line2)] text-[11.5px] font-semibold text-[var(--gw-ink)] whitespace-nowrap shadow-xs">
                    Role + level plan synced
                  </div>
                  <div
                    aria-hidden="true"
                    className="gw-cur3 absolute w-3 h-3 rounded-full border-2 border-[var(--gw-accent)] bg-[var(--gw-card)] pointer-events-none"
                  />
                </div>
                <div>
                  <div className="text-[12px] font-mono-code text-[var(--gw-muted)] mb-1">03 · Roadmap</div>
                  <h3 className="font-display text-[19px] font-bold text-[var(--gw-ink)] m-0 mb-1.5">
                    Focus on your exact stack
                  </h3>
                  <p className="text-[14px] text-[var(--gw-soft)] m-0 leading-relaxed">
                    Pick your target role and experience level for a 3-week study roadmap, common questions, and quick-revision tables.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* NEW INTERVIEW BLUEPRINT SECTION (UNIVERSAL CORE + 5-LANGUAGE CHECKLIST PREVIEW) */}
        <section id="blueprint" className="border-t border-[var(--gw-line)] py-16 sm:py-20">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-7 space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <div className="text-[12px] font-mono-code uppercase tracking-[0.08em] text-[var(--gw-accent)] font-semibold mb-1.5">
                  Technical Interview Curriculum
                </div>
                <h2 className="font-display text-[30px] sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--gw-ink)] m-0">
                  Universal Core Concepts &amp; Language Checklists
                </h2>
                <p className="text-[15.5px] text-[var(--gw-soft)] mt-2.5 mb-0 leading-relaxed">
                  Every technical interview tests foundational computer science first, then drills into how your chosen language handles memory, types, concurrency, and runtime execution.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenWorkspace('guide', previewLang)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[14px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer"
              >
                Track interactive checklists
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* 1. Universal Core 3-column summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {UNIVERSAL_CORE_CONCEPTS.map((core, idx) => (
                <div
                  key={core.id}
                  className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between text-[12px] font-mono-code text-[var(--gw-muted)]">
                    <span>Core 0{idx + 1}</span>
                    <span>{core.appliesTo}</span>
                  </div>
                  <h3 className="font-display text-[18px] font-bold text-[var(--gw-ink)] m-0">
                    {core.title}
                  </h3>
                  <p className="text-[13.5px] text-[var(--gw-soft)] m-0 leading-relaxed">
                    {core.summary}
                  </p>
                  <ul className="space-y-1.5 pt-2 border-t border-[var(--gw-line)] m-0 p-0 list-none text-[13px] text-[var(--gw-ink)]">
                    {core.subtopics.map((sub) => (
                      <li key={sub.id} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--gw-accent)] shrink-0" />
                        <span>{sub.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* 2. Interactive 5-Language Checklist Preview */}
            <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--gw-line)]">
                <div>
                  <div className="text-[12px] font-mono-code uppercase tracking-[0.06em] text-[var(--gw-muted)]">
                    Language-Specific Interview Checklists
                  </div>
                  <h3 className="font-display text-[22px] font-bold text-[var(--gw-ink)] m-0 mt-0.5">
                    {selectedChecklist.name} — {selectedChecklist.focus}
                  </h3>
                </div>

                <div
                  role="tablist"
                  aria-label="Preview language checklist"
                  className="inline-flex flex-wrap items-center gap-1 bg-[var(--gw-panel)] border border-[var(--gw-line)] p-1 rounded-xl"
                >
                  {LANG_ORDER.map((id) => (
                    <button
                      key={id}
                      role="tab"
                      type="button"
                      aria-selected={previewLang === id}
                      onClick={() => setPreviewLang(id)}
                      className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                        previewLang === id
                          ? 'bg-[var(--gw-card)] text-[var(--gw-ink)] shadow-xs'
                          : 'text-[var(--gw-soft)] hover:text-[var(--gw-ink)]'
                      }`}
                    >
                      {LANG_META[id].name}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-[14.5px] text-[var(--gw-soft)] m-0">
                {selectedChecklist.overview}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {selectedChecklist.categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-[var(--gw-panel)]/60 border border-[var(--gw-line)] rounded-xl p-4 space-y-2.5"
                  >
                    <h4 className="font-display text-[15.5px] font-bold text-[var(--gw-ink)] m-0">
                      {cat.title}
                    </h4>
                    <ul className="space-y-1.5 m-0 p-0 list-none text-[13px] text-[var(--gw-soft)] leading-snug">
                      {cat.items.map((item) => (
                        <li key={item.id} className="flex items-start gap-1.5">
                          <span className="text-[var(--gw-accent)] font-bold">·</span>
                          <span>{item.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('guide', previewLang)}
                    className="text-[13.5px] font-semibold text-[var(--gw-accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Open full {selectedChecklist.name} checklist &amp; roadmap
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[var(--gw-muted)]">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('qa', previewLang)}
                    className="text-[13.5px] font-semibold text-[var(--gw-soft)] hover:text-[var(--gw-ink)] hover:underline cursor-pointer"
                  >
                    Browse 16 {selectedChecklist.name} Q&amp;As
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('learn', previewLang)}
                  className="text-[13.5px] font-semibold text-[var(--gw-ink)] hover:text-[var(--gw-accent)] cursor-pointer"
                >
                  Practice {selectedChecklist.name} code →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* QUICK REVISION COMPARISON MATRIX */}
        <section id="comparison" className="border-t border-[var(--gw-line)] py-16 sm:py-20">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-7 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[12px] font-mono-code uppercase tracking-[0.08em] text-[var(--gw-accent)] font-semibold mb-1.5">
                  Quick Revision Comparison
                </div>
                <h2 className="font-display text-[28px] sm:text-[34px] font-bold tracking-[-0.025em] text-[var(--gw-ink)] m-0">
                  C vs. C++ vs. Java vs. Python vs. JavaScript
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenWorkspace('guide', activeLang)}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--gw-accent)] hover:underline cursor-pointer"
              >
                Open 2-language diff in workspace
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left min-w-[680px]">
                  <thead>
                    <tr className="bg-[var(--gw-panel)] border-b border-[var(--gw-line)]">
                      <th className="py-3.5 px-4 text-[12px] font-mono-code uppercase tracking-[0.06em] text-[var(--gw-muted)] w-[130px]">
                        Feature
                      </th>
                      {LANG_ORDER.map((id) => (
                        <th key={id} className="py-3.5 px-4 font-display text-[15px] font-bold text-[var(--gw-ink)]">
                          {LANG_META[id].name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {QUICK_REVISION_COMPARISON.map((row, idx) => (
                      <tr
                        key={row.feature}
                        className={
                          idx < QUICK_REVISION_COMPARISON.length - 1
                            ? 'border-b border-[var(--gw-line)]'
                            : ''
                        }
                      >
                        <th scope="row" className="py-4 px-4 font-semibold text-[14px] text-[var(--gw-ink)]">
                          {row.feature}
                        </th>
                        {LANG_ORDER.map((id) => (
                          <td key={id} className="py-4 px-4 text-[13.5px] text-[var(--gw-soft)]">
                            {row.values[id]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* CURSOR-SPOTLIGHT CTA BAND */}
        <section className="max-w-[1120px] mx-auto px-5 sm:px-7 py-6">
          <div
            onPointerMove={handleCtaMove}
            onPointerLeave={handleCtaLeave}
            style={
              {
                '--mx': ctaPos.mx,
                '--my': ctaPos.my,
                '--glow': ctaPos.glow,
              } as React.CSSProperties
            }
            className="gw-cta-spotlight bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-3xl px-6 py-12 sm:px-12 sm:py-16 text-center"
          >
            <div className="relative z-10 max-w-xl mx-auto space-y-5">
              <div className="text-[12px] font-mono-code uppercase tracking-[0.08em] text-[var(--gw-accent)] font-semibold">
                Tailored to your role &amp; level
              </div>
              <h2 className="font-display text-[30px] sm:text-[40px] font-bold tracking-[-0.03em] leading-[1.08] text-[var(--gw-ink)] m-0">
                Build your focused interview roadmap in seconds.
              </h2>
              <p className="text-[15.5px] text-[var(--gw-soft)] m-0 leading-relaxed">
                Choose Frontend, Backend, Embedded / Systems, Data Science, or Full-Stack—Fresher or Experienced—and start coding right away.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('guide', activeLang)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-[15px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Build study roadmap
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('learn', activeLang)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-[15px] font-semibold bg-[var(--gw-panel)] border border-[var(--gw-line2)] text-[var(--gw-ink)] hover:border-[var(--gw-accent)] transition-colors cursor-pointer"
                >
                  Jump into code editor
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section id="faq" className="max-w-[1120px] mx-auto px-5 sm:px-7 py-16 sm:py-20">
          <div className="max-w-xl mb-8">
            <div className="text-[12px] font-mono-code uppercase tracking-[0.08em] text-[var(--gw-accent)] font-semibold mb-1.5">
              Common questions
            </div>
            <h2 className="font-display text-[28px] sm:text-[34px] font-bold tracking-[-0.025em] text-[var(--gw-ink)] m-0">
              Frequently asked questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {FAQ_ITEMS.map((item, idx) => (
              <details
                key={idx}
                className="group bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 open:border-[var(--gw-line2)]"
              >
                <summary className="list-none cursor-pointer flex items-center justify-between gap-3 font-display text-[16px] font-bold text-[var(--gw-ink)]">
                  <span>{item.q}</span>
                  <span className="text-[var(--gw-muted)] font-mono-code text-[18px] leading-none group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="text-[14px] text-[var(--gw-soft)] leading-relaxed mt-3 mb-0 pt-3 border-t border-[var(--gw-line)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* HORIZON FOOTER */}
      <footer className="border-t border-[var(--gw-line)] pt-8 relative overflow-hidden">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-7 flex flex-wrap items-center justify-between gap-4 text-[13.5px] text-[var(--gw-muted)]">
          <div className="inline-flex items-center gap-2 font-display font-bold text-[var(--gw-ink)]">
            <BrandMark className="w-5 h-5" />
            <span>Gridwork</span>
            <span className="font-normal text-[var(--gw-muted)]">· Learn to code &amp; prepare for interviews</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenWorkspace('learn', activeLang)}
              className="hover:text-[var(--gw-ink)] transition-colors cursor-pointer"
            >
              Practice
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkspace('guide', activeLang)}
              className="hover:text-[var(--gw-ink)] transition-colors cursor-pointer"
            >
              Interview Guide
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkspace('concepts', activeLang)}
              className="hover:text-[var(--gw-ink)] transition-colors cursor-pointer"
            >
              Concepts
            </button>
            <button
              type="button"
              onClick={onOpenShowreel}
              className="hover:text-[var(--gw-ink)] transition-colors cursor-pointer"
            >
              Showreel
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkspace('qa', activeLang)}
              className="hover:text-[var(--gw-ink)] transition-colors cursor-pointer"
            >
              Interview Q&amp;A
            </button>
          </div>
        </div>
        <HorizonCanvas isDark={isDark} />
      </footer>
    </div>
  );
};
