import { and, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { lessonProgress, studyChecklistItems, users } from './schema.ts';
import type {
  ExperienceLevel,
  JobRole,
  LangId,
  PersistedState,
  WorkspaceMode,
} from '../types/gridwork.ts';

const VALID_LANGS = new Set<LangId>(['c', 'cpp', 'java', 'py', 'js']);
const VALID_MODES = new Set<WorkspaceMode>(['learn', 'guide', 'concepts', 'qa']);
const VALID_ROLES = new Set<JobRole>([
  'frontend',
  'backend',
  'embedded',
  'datascience',
  'fullstack',
]);
const VALID_LEVELS = new Set<ExperienceLevel>(['fresher', 'experienced']);

export function isValidLangId(value: unknown): value is LangId {
  return typeof value === 'string' && VALID_LANGS.has(value as LangId);
}

export interface UserIdentity {
  uid: string;
  email: string;
  displayName?: string | null;
  photoUrl?: string | null;
}

export async function getOrCreateUser(identity: UserIdentity) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid: identity.uid,
        email: identity.email,
        displayName: identity.displayName ?? null,
        photoUrl: identity.photoUrl ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: identity.email,
          displayName: identity.displayName ?? null,
          photoUrl: identity.photoUrl ?? null,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Unable to load user profile. Please try again later.', {
      cause: error,
    });
  }
}

export async function getUserWorkspaceState(
  identity: UserIdentity
): Promise<PersistedState> {
  try {
    const user = await getOrCreateUser(identity);

    const [progressRows, checklistRows] = await Promise.all([
      db
        .select()
        .from(lessonProgress)
        .where(eq(lessonProgress.userId, user.id)),
      db
        .select()
        .from(studyChecklistItems)
        .where(eq(studyChecklistItems.userId, user.id)),
    ]);

    const done: Record<string, boolean> = {};
    const code: Record<string, string> = {};
    for (const row of progressRows) {
      if (row.completed) {
        done[row.lessonKey] = true;
      }
      if (row.code.length > 0) {
        code[row.lessonKey] = row.code;
      }
    }

    const known: Record<string, boolean> = {};
    const checkedTopics: Record<string, boolean> = {};
    for (const row of checklistRows) {
      if (!row.checked) continue;
      if (row.itemType === 'known') {
        known[row.itemKey] = true;
      } else if (row.itemType === 'topic') {
        checkedTopics[row.itemKey] = true;
      }
    }

    let parsedCur: Partial<Record<LangId, number>> = {};
    try {
      parsedCur = JSON.parse(user.currentLessonsJson) as Partial<
        Record<LangId, number>
      >;
    } catch {
      parsedCur = {};
    }

    const lang: LangId = isValidLangId(user.activeLang) ? user.activeLang : 'js';
    const mode: WorkspaceMode = VALID_MODES.has(user.activeMode as WorkspaceMode)
      ? (user.activeMode as WorkspaceMode)
      : 'learn';
    const role: JobRole = VALID_ROLES.has(user.targetRole as JobRole)
      ? (user.targetRole as JobRole)
      : 'fullstack';
    const level: ExperienceLevel = VALID_LEVELS.has(
      user.experienceLevel as ExperienceLevel
    )
      ? (user.experienceLevel as ExperienceLevel)
      : 'fresher';
    const theme: '' | 'light' | 'dark' =
      user.theme === 'dark' || user.theme === 'light' ? user.theme : '';

    return {
      done,
      code,
      cur: {
        c: Number.isFinite(parsedCur.c) ? Number(parsedCur.c) : 0,
        cpp: Number.isFinite(parsedCur.cpp) ? Number(parsedCur.cpp) : 0,
        java: Number.isFinite(parsedCur.java) ? Number(parsedCur.java) : 0,
        py: Number.isFinite(parsedCur.py) ? Number(parsedCur.py) : 0,
        js: Number.isFinite(parsedCur.js) ? Number(parsedCur.js) : 0,
      },
      theme,
      lang,
      mode,
      known,
      checkedTopics,
      role,
      level,
    };
  } catch (error) {
    console.error('Database query failed in getUserWorkspaceState:', error);
    throw new Error('Unable to load learning progress. Please try again later.', {
      cause: error,
    });
  }
}

export async function updateUserPreferences(
  identity: UserIdentity,
  prefs: {
    lang?: LangId;
    mode?: WorkspaceMode;
    role?: JobRole;
    level?: ExperienceLevel;
    theme?: '' | 'light' | 'dark';
    cur?: Record<LangId, number>;
  }
) {
  try {
    const user = await getOrCreateUser(identity);
    const updateSet: Record<string, unknown> = { updatedAt: new Date() };

    if (prefs.lang && isValidLangId(prefs.lang)) {
      updateSet.activeLang = prefs.lang;
    }
    if (prefs.mode && VALID_MODES.has(prefs.mode)) {
      updateSet.activeMode = prefs.mode;
    }
    if (prefs.role && VALID_ROLES.has(prefs.role)) {
      updateSet.targetRole = prefs.role;
    }
    if (prefs.level && VALID_LEVELS.has(prefs.level)) {
      updateSet.experienceLevel = prefs.level;
    }
    if (prefs.theme === '' || prefs.theme === 'light' || prefs.theme === 'dark') {
      updateSet.theme = prefs.theme;
    }
    if (prefs.cur && typeof prefs.cur === 'object') {
      updateSet.currentLessonsJson = JSON.stringify({
        c: Math.max(0, Math.floor(Number(prefs.cur.c) || 0)),
        cpp: Math.max(0, Math.floor(Number(prefs.cur.cpp) || 0)),
        java: Math.max(0, Math.floor(Number(prefs.cur.java) || 0)),
        py: Math.max(0, Math.floor(Number(prefs.cur.py) || 0)),
        js: Math.max(0, Math.floor(Number(prefs.cur.js) || 0)),
      });
    }

    await db.update(users).set(updateSet).where(eq(users.id, user.id));
  } catch (error) {
    console.error('Database query failed in updateUserPreferences:', error);
    throw new Error('Unable to save preferences. Please try again later.', {
      cause: error,
    });
  }
}

export async function upsertLessonProgress(
  identity: UserIdentity,
  payload: {
    lessonKey: string;
    lang: LangId;
    code?: string;
    completed?: boolean;
  }
) {
  try {
    const user = await getOrCreateUser(identity);
    const existing = await db
      .select()
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, user.id),
          eq(lessonProgress.lessonKey, payload.lessonKey)
        )
      )
      .limit(1);

    const nextCode =
      payload.code !== undefined ? payload.code : (existing[0]?.code ?? '');
    const nextCompleted =
      payload.completed !== undefined
        ? payload.completed
        : (existing[0]?.completed ?? false);

    await db
      .insert(lessonProgress)
      .values({
        userId: user.id,
        lessonKey: payload.lessonKey,
        lang: payload.lang,
        code: nextCode,
        completed: nextCompleted,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonKey],
        set: {
          code: nextCode,
          completed: nextCompleted,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error('Database query failed in upsertLessonProgress:', error);
    throw new Error('Unable to save lesson progress. Please try again later.', {
      cause: error,
    });
  }
}

export async function upsertChecklistItem(
  identity: UserIdentity,
  payload: {
    itemType: 'topic' | 'known';
    itemKey: string;
    checked: boolean;
  }
) {
  try {
    const user = await getOrCreateUser(identity);

    await db
      .insert(studyChecklistItems)
      .values({
        userId: user.id,
        itemType: payload.itemType,
        itemKey: payload.itemKey,
        checked: payload.checked,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [
          studyChecklistItems.userId,
          studyChecklistItems.itemType,
          studyChecklistItems.itemKey,
        ],
        set: {
          checked: payload.checked,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error('Database query failed in upsertChecklistItem:', error);
    throw new Error('Unable to save checklist state. Please try again later.', {
      cause: error,
    });
  }
}

export async function mergeLocalWorkspaceState(
  identity: UserIdentity,
  localState: Partial<PersistedState>
): Promise<PersistedState> {
  try {
    const existingRows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, identity.uid))
      .limit(1);
    const isNewUser = existingRows.length === 0;

    const user = await getOrCreateUser(identity);

    if (
      isNewUser &&
      (localState.lang ||
        localState.mode ||
        localState.role ||
        localState.level ||
        localState.theme !== undefined ||
        localState.cur)
    ) {
      await updateUserPreferences(identity, {
        lang: localState.lang,
        mode: localState.mode,
        role: localState.role,
        level: localState.level,
        theme: localState.theme,
        cur: localState.cur,
      });
    }

    const doneEntries = localState.done ?? {};
    const codeEntries = localState.code ?? {};
    const allLessonKeys = new Set([
      ...Object.keys(doneEntries),
      ...Object.keys(codeEntries),
    ]);

    for (const lessonKey of allLessonKeys) {
      if (lessonKey.length > 120) continue;
      const [langPart] = lessonKey.split(':');
      if (!isValidLangId(langPart)) continue;
      const isDone = Boolean(doneEntries[lessonKey]);
      const codeVal =
        typeof codeEntries[lessonKey] === 'string'
          ? codeEntries[lessonKey].slice(0, 50000)
          : '';
      if (!isDone && !codeVal) continue;

      await db
        .insert(lessonProgress)
        .values({
          userId: user.id,
          lessonKey,
          lang: langPart,
          code: codeVal,
          completed: isDone,
          updatedAt: new Date(),
        })
        .onConflictDoNothing();
    }

    const topicEntries = localState.checkedTopics ?? {};
    for (const [itemKey, checked] of Object.entries(topicEntries)) {
      if (!checked) continue;
      await db
        .insert(studyChecklistItems)
        .values({
          userId: user.id,
          itemType: 'topic',
          itemKey,
          checked: true,
          updatedAt: new Date(),
        })
        .onConflictDoNothing();
    }

    const knownEntries = localState.known ?? {};
    for (const [itemKey, checked] of Object.entries(knownEntries)) {
      if (!checked) continue;
      await db
        .insert(studyChecklistItems)
        .values({
          userId: user.id,
          itemType: 'known',
          itemKey,
          checked: true,
          updatedAt: new Date(),
        })
        .onConflictDoNothing();
    }

    return await getUserWorkspaceState(identity);
  } catch (error) {
    console.error('Database query failed in mergeLocalWorkspaceState:', error);
    throw new Error('Unable to synchronize progress. Please try again later.', {
      cause: error,
    });
  }
}
