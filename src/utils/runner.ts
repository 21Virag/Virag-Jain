import type {
  ConceptItem,
  ExperienceLevel,
  JobRole,
  LangId,
  Lesson,
  QaItem,
  StudyRoadmap,
} from '../types/gridwork';
import { ROADMAP_TEMPLATES } from '../data/interviewGuide';

export interface RunResult {
  mode: 'live' | 'structural';
  logs: string[];
  tests: { label: string; passed: boolean }[];
  passedAll: boolean;
  error: { name: string; message: string } | null;
}

export function formatValue(v: unknown): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'object' && v !== null) {
    try {
      return JSON.stringify(v);
    } catch {
      return String(v);
    }
  }
  return String(v);
}

export function normalizeCode(source: string): string {
  return source.replace(/\s+/g, '').replace(/"/g, "'");
}

export function runJsLesson(lesson: Lesson, code: string): RunResult {
  const logs: string[] = [];
  const con = {
    log: (...args: unknown[]) => {
      logs.push(args.map(formatValue).join(' '));
    },
  };

  let err: { name: string; message: string } | null = null;
  try {
    // eslint-disable-next-line no-new-func
    new Function('console', code)(con);
  } catch (e) {
    const errorObj = e as Error;
    err = {
      name: errorObj?.name || 'Error',
      message: errorObj?.message || String(e),
    };
  }

  if (err) {
    return {
      mode: 'live',
      logs,
      tests: [],
      passedAll: false,
      error: err,
    };
  }

  const quiet = { log: () => {} };
  const env = {
    logs,
    ev: (expr: string) => {
      // eslint-disable-next-line no-new-func
      return new Function('console', `${code}\n;return (${expr});`)(quiet);
    },
  };

  let rawTests: [string, boolean][] = [];
  try {
    rawTests = lesson.tests ? lesson.tests(env) : [];
  } catch (e) {
    const errorObj = e as Error;
    return {
      mode: 'live',
      logs,
      tests: [],
      passedAll: false,
      error: {
        name: errorObj?.name || 'Error',
        message: errorObj?.message || String(e),
      },
    };
  }

  const tests = rawTests.map(([label, passed]) => ({ label, passed: Boolean(passed) }));
  return {
    mode: 'live',
    logs,
    tests,
    passedAll: tests.length > 0 && tests.every((t) => t.passed),
    error: null,
  };
}

export function runStructuralCheck(lesson: Lesson, code: string): RunResult {
  const normalized = normalizeCode(code);
  const checks = lesson.checks || [];
  const tests = checks.map((check) => ({
    label: check.label,
    passed: check.patterns.some((pattern) => normalized.includes(normalizeCode(pattern))),
  }));

  return {
    mode: 'structural',
    logs: [],
    tests,
    passedAll: tests.length > 0 && tests.every((t) => t.passed),
    error: null,
  };
}

export function executeLesson(lesson: Lesson, code: string): RunResult {
  if (lesson.checks && !lesson.tests) {
    return runStructuralCheck(lesson, code);
  }
  return runJsLesson(lesson, code);
}

export function computeProgress(completedCount: number, totalCount: number): {
  completed: number;
  total: number;
  percent: number;
} {
  const safeTotal = Math.max(0, totalCount);
  const safeDone = Math.max(0, Math.min(completedCount, safeTotal));
  const percent = safeTotal === 0 ? 0 : Math.round((safeDone / safeTotal) * 100);
  return { completed: safeDone, total: safeTotal, percent };
}

export function filterConcepts(items: ConceptItem[], query: string): ConceptItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.body.toLowerCase().includes(q) ||
      (item.code && item.code.toLowerCase().includes(q))
  );
}

export function filterQaItems(items: QaItem[], query: string): QaItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (item) => item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
  );
}

export function buildStudyRoadmap(role: JobRole, level: ExperienceLevel): StudyRoadmap {
  return ROADMAP_TEMPLATES[role][level];
}

export function countCheckedIds(ids: string[], checkedMap: Record<string, boolean>): number {
  let count = 0;
  for (const id of ids) {
    if (checkedMap[id]) count += 1;
  }
  return count;
}

/* Deterministic 3D Stipple Orb & Horizon math (from Gridwork visual system) */
export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 1831565813) >>> 0;
    let e = s;
    e = Math.imul(e ^ (e >>> 15), e | 1);
    e ^= e + Math.imul(e ^ (e >>> 7), e | 61);
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function buildSpherePoints(count: number, seed: number): Float32Array {
  const rng = createRng(seed);
  const out = new Float32Array(count * 5);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i + (rng() - 0.5) * 0.35;
    out[i * 5] = Math.cos(theta) * r;
    out[i * 5 + 1] = y;
    out[i * 5 + 2] = Math.sin(theta) * r;
    const jitter = rng();
    out[i * 5 + 3] = 1 + jitter * jitter * jitter * 0.16 - 0.015;
    out[i * 5 + 4] = rng();
  }
  return out;
}

export function buildHorizonPoints(count: number, seed: number): Float32Array {
  const rng = createRng(seed);
  const out = new Float32Array(count * 5);
  for (let i = 0; i < count; i++) {
    const radius = Math.sqrt(-2 * Math.log(1 - rng() * 0.999)) * 0.42;
    const angle = Math.PI + rng() * Math.PI;
    out[i * 5] = Math.cos(angle) * radius;
    out[i * 5 + 1] = Math.sin(angle) * radius;
    out[i * 5 + 2] = rng();
    out[i * 5 + 3] = 0.4 + rng() * 0.6;
    out[i * 5 + 4] = rng();
  }
  return out;
}

export function parseHexRgb(hex: string): [number, number, number] {
  let clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (!Number.isFinite(num) || clean.length < 6) return [128, 128, 128];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function buildColorRamp(
  from: [number, number, number],
  to: [number, number, number],
  steps: number
): string[] {
  const ramp: string[] = [];
  for (let i = 0; i < steps; i++) {
    const t = steps === 1 ? 1 : i / (steps - 1);
    ramp.push(
      `rgb(${Math.round(from[0] + (to[0] - from[0]) * t)},${Math.round(
        from[1] + (to[1] - from[1]) * t
      )},${Math.round(from[2] + (to[2] - from[2]) * t)})`
    );
  }
  return ramp;
}

export function isValidLang(value: string): value is LangId {
  return value === 'c' || value === 'cpp' || value === 'java' || value === 'py' || value === 'js';
}
