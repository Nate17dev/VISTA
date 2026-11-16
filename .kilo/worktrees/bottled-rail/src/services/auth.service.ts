import type { Session, User } from '@/types';
import { MOCK_USER, MOCK_TEAM, ROLE_MATRIX } from './mock/org';
import { ENDPOINTS, resolve, sleep } from './http';

const SESSION_KEY = 'vista.session';

export async function login(email: string, _password: string, remember: boolean): Promise<Session> {
  await sleep(720); // deliberate: sign-in should feel like it did something
  const user: User = { ...MOCK_USER, email: email.trim() || MOCK_USER.email };
  const session: Session = {
    token: 'demo-session-token',
    user,
    issuedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 8 * 3_600_000).toISOString(),
    environment: 'lab',
  };
  try {
    const store = remember ? window.localStorage : window.sessionStorage;
    store.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* storage is a convenience here, never load-bearing */
  }
  return session;
}

export function restore(): Session | null {
  for (const store of [window.localStorage, window.sessionStorage]) {
    try {
      const raw = store.getItem(SESSION_KEY);
      if (!raw) continue;
      const session = JSON.parse(raw) as Session;
      if (new Date(session.expiresAt).getTime() > Date.now()) return session;
      store.removeItem(SESSION_KEY);
    } catch {
      /* ignore unreadable storage */
    }
  }
  return null;
}

export function logout(): void {
  for (const store of [window.localStorage, window.sessionStorage]) {
    try {
      store.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }
}

export const getTeam = () => resolve(ENDPOINTS.settings.users, MOCK_TEAM);
export const getRoleMatrix = () => resolve(ENDPOINTS.settings.users, ROLE_MATRIX);
