import { API_BASE } from '../constants';

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

export interface StatusResponse {
  authenticated?: boolean;
  connection_state?: string;
  first_name?: string;
  full_name?: string;
  initials?: string;
  email?: string;
  username?: string;
  user_id?: string;
  session_expires_in_seconds?: number;
}

export const consoleApi = {
  getStatus: async (): Promise<StatusResponse> => readJson(await fetch(`${API_BASE}/api/status`)),

  getSpace: async (): Promise<{ suggested_questions?: string[] }> => readJson(await fetch(`${API_BASE}/api/space`)),

  getRetailers: async (): Promise<{ retailers?: string[] }> => readJson(await fetch(`${API_BASE}/api/retailers`)),

  getCategories: async (): Promise<{ categories?: string[] }> => readJson(await fetch(`${API_BASE}/api/categories`)),

  getPeriods: async (): Promise<{ periods?: string[] }> => readJson(await fetch(`${API_BASE}/api/periods`)),

  getKpis: async (retailer: string, category: string, period: string): Promise<{ metrics?: unknown }> =>
    readJson(
      await fetch(
        `${API_BASE}/api/kpis?retailer=${encodeURIComponent(retailer)}&category=${encodeURIComponent(category)}&period=${encodeURIComponent(period)}`,
      ),
    ),

  getFeed: async (retailer: string, category: string, period: string): Promise<{ pointers?: string[] }> =>
    readJson(
      await fetch(
        `${API_BASE}/api/feed?retailer=${encodeURIComponent(retailer)}&category=${encodeURIComponent(category)}&period=${encodeURIComponent(period)}`,
      ),
    ),

  login: async (): Promise<{ auth_url?: string }> => readJson(await fetch(`${API_BASE}/api/login`, { method: 'POST' })),

  logout: async (): Promise<void> => {
    await fetch(`${API_BASE}/api/logout`, { method: 'POST' });
  },

  ask: async (question: string): Promise<{ answer_text?: string }> =>
    readJson(
      await fetch(`${API_BASE}/api/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, agent_mode: true }),
      }),
    ),
};
