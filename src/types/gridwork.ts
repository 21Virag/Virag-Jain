export type LangId = 'js' | 'py' | 'java' | 'cpp' | 'c';

export type WorkspaceMode = 'learn' | 'guide' | 'concepts' | 'qa';

export type JobRole = 'frontend' | 'backend' | 'embedded' | 'datascience' | 'fullstack';

export type ExperienceLevel = 'fresher' | 'experienced';

export interface LessonStep {
  title: string;
  explanation: string;
  code?: string;
}

export interface JsTestResult {
  label: string;
  passed: boolean;
}

export interface JsRunnerEnv {
  logs: string[];
  ev: (expr: string) => unknown;
}

export interface StructuralCheck {
  label: string;
  patterns: string[];
}

export interface Lesson {
  id: string;
  title: string;
  category?: string;
  lede: string;
  task: string;
  starter: string;
  hint: string;
  steps: LessonStep[];
  solution: string;
  fileExt: string;
  /** Live executable tests for JavaScript */
  tests?: (env: JsRunnerEnv) => [string, boolean][];
  /** Structural pattern checks for C, C++, Java, Python */
  checks?: StructuralCheck[];
  expectedOutput?: string;
}

export interface ConceptItem {
  id: string;
  title: string;
  body: string;
  code?: string;
}

export interface QaItem {
  id: string;
  question: string;
  answer: string;
}

export interface UniversalCoreTopic {
  id: string;
  title: string;
  summary: string;
  appliesTo: string;
  practiceByLang: Record<LangId, string>;
  subtopics: {
    id: string;
    name: string;
    detail: string;
  }[];
  interviewTip: string;
}

export interface ChecklistCategory {
  id: string;
  title: string;
  summary: string;
  practiceLessonId: string;
  items: {
    id: string;
    label: string;
    detail: string;
    code?: string;
  }[];
}

export interface LanguageInterviewChecklist {
  lang: LangId;
  name: string;
  focus: string;
  overview: string;
  categories: ChecklistCategory[];
}

export interface ComparisonRow {
  feature: string;
  values: Record<LangId, string>;
  note: string;
}

export interface RoadmapPhase {
  phase: string;
  duration: string;
  title: string;
  focusItems: string[];
  recommendedLang?: LangId;
}

export interface StudyRoadmap {
  role: JobRole;
  level: ExperienceLevel;
  roleLabel: string;
  levelLabel: string;
  headline: string;
  summary: string;
  primaryLanguages: LangId[];
  secondaryLanguages: LangId[];
  phases: RoadmapPhase[];
  commonQuestions: {
    topic: string;
    question: string;
    hint: string;
  }[];
}

export interface PersistedState {
  done: Record<string, boolean>;
  code: Record<string, string>;
  cur: Record<LangId, number>;
  theme: '' | 'light' | 'dark';
  lang: LangId;
  mode: WorkspaceMode;
  known: Record<string, boolean>;
  checkedTopics: Record<string, boolean>;
  role: JobRole;
  level: ExperienceLevel;
}
