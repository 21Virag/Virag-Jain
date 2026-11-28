import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getUserWorkspaceState,
  isValidLangId,
  mergeLocalWorkspaceState,
  updateUserPreferences,
  upsertChecklistItem,
  upsertLessonProgress,
  type UserIdentity,
} from './src/db/repository.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import type {
  ExperienceLevel,
  JobRole,
  LangId,
  PersistedState,
  WorkspaceMode,
} from './src/types/gridwork.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function extractIdentity(req: AuthRequest): UserIdentity | null {
  const user = req.user;
  if (!user?.uid) return null;
  return {
    uid: user.uid,
    email: user.email || `${user.uid}@users.gridwork.local`,
    displayName: typeof user.name === 'string' ? user.name : null,
    photoUrl: typeof user.picture === 'string' ? user.picture : null,
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Authenticated workspace API routes
  app.get('/api/workspace', requireAuth, async (req: AuthRequest, res: Response) => {
    const identity = extractIdentity(req);
    if (!identity) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    try {
      const state = await getUserWorkspaceState(identity);
      return res.json({ state });
    } catch (error) {
      console.error('GET /api/workspace failed:', error);
      return res
        .status(503)
        .json({ error: 'Unable to load your saved progress right now.' });
    }
  });

  app.post('/api/workspace/sync', requireAuth, async (req: AuthRequest, res: Response) => {
    const identity = extractIdentity(req);
    if (!identity) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const body = req.body as { localState?: Partial<PersistedState> } | undefined;
    const localState =
      body?.localState && typeof body.localState === 'object' ? body.localState : {};

    try {
      const state = await mergeLocalWorkspaceState(identity, localState);
      return res.json({ state });
    } catch (error) {
      console.error('POST /api/workspace/sync failed:', error);
      return res
        .status(503)
        .json({ error: 'Unable to synchronize your progress right now.' });
    }
  });

  app.patch(
    '/api/workspace/preferences',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const identity = extractIdentity(req);
      if (!identity) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const body = (req.body ?? {}) as {
        lang?: LangId;
        mode?: WorkspaceMode;
        role?: JobRole;
        level?: ExperienceLevel;
        theme?: '' | 'light' | 'dark';
        cur?: Record<LangId, number>;
      };

      try {
        await updateUserPreferences(identity, {
          lang: body.lang,
          mode: body.mode,
          role: body.role,
          level: body.level,
          theme: body.theme,
          cur: body.cur,
        });
        return res.json({ ok: true });
      } catch (error) {
        console.error('PATCH /api/workspace/preferences failed:', error);
        return res
          .status(503)
          .json({ error: 'Unable to save your preferences right now.' });
      }
    }
  );

  app.put('/api/workspace/lesson', requireAuth, async (req: AuthRequest, res: Response) => {
    const identity = extractIdentity(req);
    if (!identity) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const body = (req.body ?? {}) as {
      lessonKey?: unknown;
      lang?: unknown;
      code?: unknown;
      completed?: unknown;
    };

    if (
      typeof body.lessonKey !== 'string' ||
      body.lessonKey.trim().length === 0 ||
      body.lessonKey.length > 120 ||
      !isValidLangId(body.lang)
    ) {
      return res.status(400).json({ error: 'Invalid lesson payload.' });
    }

    if (body.code !== undefined && (typeof body.code !== 'string' || body.code.length > 50000)) {
      return res.status(400).json({ error: 'Invalid lesson code.' });
    }

    if (body.completed !== undefined && typeof body.completed !== 'boolean') {
      return res.status(400).json({ error: 'Invalid lesson completion state.' });
    }

    try {
      await upsertLessonProgress(identity, {
        lessonKey: body.lessonKey.trim(),
        lang: body.lang,
        code: body.code,
        completed: body.completed,
      });
      return res.json({ ok: true });
    } catch (error) {
      console.error('PUT /api/workspace/lesson failed:', error);
      return res
        .status(503)
        .json({ error: 'Unable to save lesson progress right now.' });
    }
  });

  app.put(
    '/api/workspace/checklist',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const identity = extractIdentity(req);
      if (!identity) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const body = (req.body ?? {}) as {
        itemType?: unknown;
        itemKey?: unknown;
        checked?: unknown;
      };

      if (
        (body.itemType !== 'topic' && body.itemType !== 'known') ||
        typeof body.itemKey !== 'string' ||
        body.itemKey.trim().length === 0 ||
        body.itemKey.length > 120 ||
        typeof body.checked !== 'boolean'
      ) {
        return res.status(400).json({ error: 'Invalid checklist payload.' });
      }

      try {
        await upsertChecklistItem(identity, {
          itemType: body.itemType,
          itemKey: body.itemKey.trim(),
          checked: body.checked,
        });
        return res.json({ ok: true });
      } catch (error) {
        console.error('PUT /api/workspace/checklist failed:', error);
        return res
          .status(503)
          .json({ error: 'Unable to save checklist state right now.' });
      }
    }
  );

  // Return JSON 404 for unknown API paths
  app.use('/api', (_req: Request, res: Response) => {
    return res.status(404).json({ error: 'Not found' });
  });

  // Mount Vite middleware in development or serve built static files in production
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response, next: NextFunction) => {
      if (fs.existsSync(indexHtml)) {
        return res.sendFile(indexHtml);
      }
      return next();
    });
  }

  // Fallback error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'An unexpected error occurred.' });
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gridwork server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Gridwork server:', error);
  process.exit(1);
});
