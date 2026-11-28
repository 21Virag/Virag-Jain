import type {
  ExperienceLevel,
  JobRole,
  LangId,
  PersistedState,
  WorkspaceMode,
} from '../types/gridwork';

async function authFetch<T>(
  url: string,
  token: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = 'Request failed';
    try {
      const data = (await response.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function fetchWorkspaceState(token: string): Promise<PersistedState> {
  const data = await authFetch<{ state: PersistedState }>('/api/workspace', token, {
    method: 'GET',
  });
  return data.state;
}

export async function syncWorkspaceState(
  token: string,
  localState: Partial<PersistedState>
): Promise<PersistedState> {
  const data = await authFetch<{ state: PersistedState }>('/api/workspace/sync', token, {
    method: 'POST',
    body: JSON.stringify({ localState }),
  });
  return data.state;
}

export async function saveWorkspacePreferences(
  token: string,
  prefs: {
    lang?: LangId;
    mode?: WorkspaceMode;
    role?: JobRole;
    level?: ExperienceLevel;
    theme?: '' | 'light' | 'dark';
    cur?: Record<LangId, number>;
  }
): Promise<void> {
  await authFetch<{ ok: boolean }>('/api/workspace/preferences', token, {
    method: 'PATCH',
    body: JSON.stringify(prefs),
  });
}

export async function saveLessonProgress(
  token: string,
  payload: {
    lessonKey: string;
    lang: LangId;
    code?: string;
    completed?: boolean;
  }
): Promise<void> {
  await authFetch<{ ok: boolean }>('/api/workspace/lesson', token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function saveChecklistItem(
  token: string,
  payload: {
    itemType: 'topic' | 'known';
    itemKey: string;
    checked: boolean;
  }
): Promise<void> {
  await authFetch<{ ok: boolean }>('/api/workspace/checklist', token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
