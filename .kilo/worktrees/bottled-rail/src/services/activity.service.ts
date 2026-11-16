import type { ActivityLog } from '@/types';
import { MOCK_ACTIVITY } from './mock/org';
import { ENDPOINTS, resolve } from './http';

export interface ActivityQuery {
  search?: string;
  actions?: string[];
  results?: ActivityLog['result'][];
  environments?: ActivityLog['environment'][];
}

export const list = (query: ActivityQuery = {}) =>
  resolve(ENDPOINTS.activity.list, () =>
    MOCK_ACTIVITY.filter((entry) => {
      if (query.actions?.length && !query.actions.includes(entry.action)) return false;
      if (query.results?.length && !query.results.includes(entry.result)) return false;
      if (query.environments?.length && !query.environments.includes(entry.environment)) return false;
      if (query.search) {
        const needle = query.search.toLowerCase();
        const hay = [entry.actor, entry.label, entry.target, entry.detail, entry.ip, entry.sessionId].join(' ').toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    }),
  );

export const all = (): ActivityLog[] => MOCK_ACTIVITY;
