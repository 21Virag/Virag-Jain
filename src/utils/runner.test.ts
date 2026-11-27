import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudyRoadmap,
  computeProgress,
  countCheckedIds,
  executeLesson,
  filterConcepts,
  filterQaItems,
  normalizeCode,
} from './runner';
import { LESSON_BANK } from '../data/lessons';
import { LANGUAGE_CHECKLISTS, QUICK_REVISION_COMPARISON, UNIVERSAL_CORE_CONCEPTS } from '../data/interviewGuide';

test('All 12 JavaScript live lessons pass their solutions and fail incomplete starters', () => {
  assert.equal(LESSON_BANK.js.length, 12);
  for (const lesson of LESSON_BANK.js) {
    const failRes = executeLesson(lesson, lesson.starter);
    assert.equal(
      failRes.passedAll,
      false,
      `Expected js/${lesson.id} starter to fail live tests`
    );

    const passRes = executeLesson(lesson, lesson.solution);
    assert.equal(
      passRes.passedAll,
      true,
      `Expected js/${lesson.id} solution to pass live tests (error: ${passRes.error?.message ?? 'none'})`
    );
    assert.equal(passRes.error, null);
    assert.equal(passRes.tests.every((t) => t.passed), true);
  }
});

test('JavaScript live runner captures console.log output accurately', () => {
  const logLesson = LESSON_BANK.js[1];
  const res = executeLesson(logLesson, logLesson.solution);
  assert.equal(res.passedAll, true);
  assert.deepEqual(res.logs, ['Hello, world', '42']);
});

test('JavaScript live runner catches syntax errors safely', () => {
  const fnLesson = LESSON_BANK.js[2];
  const res = executeLesson(fnLesson, 'function double(n { return');
  assert.equal(res.passedAll, false);
  assert.ok(res.error !== null);
});

test('Structural runner passes all 40 C, C++, Java, and Python solutions and fails starters', () => {
  for (const lang of ['c', 'cpp', 'java', 'py'] as const) {
    assert.equal(LESSON_BANK[lang].length, 10, `Expected 10 lessons for ${lang}`);
    for (const lesson of LESSON_BANK[lang]) {
      const res = executeLesson(lesson, lesson.solution);
      assert.equal(
        res.passedAll,
        true,
        `Expected ${lang}/${lesson.id} solution to pass structural checks`
      );
      const starterRes = executeLesson(lesson, lesson.starter);
      assert.equal(
        starterRes.passedAll,
        false,
        `Expected ${lang}/${lesson.id} starter to fail structural checks`
      );
    }
  }
});

test('Every Universal Core concept and Language Checklist category maps to a valid practice lesson', () => {
  const langs = ['c', 'cpp', 'java', 'py', 'js'] as const;
  for (const core of UNIVERSAL_CORE_CONCEPTS) {
    for (const lang of langs) {
      const lessonId = core.practiceByLang[lang];
      assert.ok(
        LESSON_BANK[lang].some((l) => l.id === lessonId),
        `Missing lesson ${lang}/${lessonId} referenced by ${core.id}`
      );
    }
  }
  for (const lang of langs) {
    for (const cat of LANGUAGE_CHECKLISTS[lang].categories) {
      assert.ok(
        LESSON_BANK[lang].some((l) => l.id === cat.practiceLessonId),
        `Missing lesson ${lang}/${cat.practiceLessonId} referenced by ${cat.id}`
      );
    }
  }
});

test('normalizeCode strips whitespace and normalizes quotes', () => {
  assert.equal(normalizeCode('  printf( "Hello" ); \n'), "printf('Hello');");
});

test('computeProgress clamps bounds and computes percentages', () => {
  assert.deepEqual(computeProgress(3, 6), { completed: 3, total: 6, percent: 50 });
  assert.deepEqual(computeProgress(10, 4), { completed: 4, total: 4, percent: 100 });
  assert.deepEqual(computeProgress(0, 0), { completed: 0, total: 0, percent: 0 });
});

test('All 5 languages exist in checklists and comparison matrix', () => {
  const langs = ['c', 'cpp', 'java', 'py', 'js'] as const;
  assert.equal(UNIVERSAL_CORE_CONCEPTS.length, 3);
  for (const lang of langs) {
    assert.ok(LANGUAGE_CHECKLISTS[lang], `Checklist missing for ${lang}`);
    assert.equal(LANGUAGE_CHECKLISTS[lang].categories.length, 4);
  }
  assert.equal(QUICK_REVISION_COMPARISON.length, 4);
  for (const row of QUICK_REVISION_COMPARISON) {
    for (const lang of langs) {
      assert.ok(row.values[lang].length > 0);
    }
  }
});

test('buildStudyRoadmap tailors primary languages and questions to role and level', () => {
  const embeddedExp = buildStudyRoadmap('embedded', 'experienced');
  assert.deepEqual(embeddedExp.primaryLanguages, ['c', 'cpp']);
  assert.ok(embeddedExp.phases.length >= 3);
  assert.ok(embeddedExp.commonQuestions.length >= 3);

  const frontendFresh = buildStudyRoadmap('frontend', 'fresher');
  assert.deepEqual(frontendFresh.primaryLanguages, ['js']);
});

test('filterConcepts, filterQaItems, and countCheckedIds work accurately', () => {
  const concepts = [
    { id: '1', title: 'Pointers & Memory', body: 'malloc and free', code: 'free(p);' },
    { id: '2', title: 'Closures', body: 'lexical scope' },
  ];
  assert.equal(filterConcepts(concepts, 'malloc').length, 1);
  assert.equal(filterConcepts(concepts, '').length, 2);

  const qas = [
    { id: 'q1', question: 'What is GIL?', answer: 'Global Interpreter Lock' },
    { id: 'q2', question: 'What is RAII?', answer: 'Resource Acquisition Is Initialization' },
  ];
  assert.equal(filterQaItems(qas, 'raii').length, 1);
  assert.equal(countCheckedIds(['a', 'b', 'c'], { a: true, c: true }), 2);
});
