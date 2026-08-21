import { API_BASE } from '../constants';

// NOTE: browsers refuse to let JS set the `Cookie` header on fetch/XHR requests
// (it's a forbidden header name), so a hardcoded session cookie can never
// actually be sent from here. Auth is instead handled by the Vite dev proxy
// in vite.config.ts, which injects the Databricks session cookie server-side
// when forwarding `/api/*` requests.

  const getAuthHeaders = () => {
  return {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    // 'Cookie' intentionally omitted: browsers reject it as a forbidden
    // request header, so it can never actually be sent by fetch/XHR.
  };
};

export interface AskApiPayload {
  question: string;
  market?: string;
  category?: string;
  week?: string;
}

export interface AskApiResponse {
  answer_text: string;
  contextTag: string;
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

// Default Fallback Mock Data
export const MOCK_DEFAULT_RESPONSE = (context: string) =>
  `Based on the selected context (${context}), Value Sales are up +5.1% vs LY with Unit Sales growing +3.2%. Category Share has improved +0.6pt. The key area of concern is Carbonated Soft Drinks, which is declining -3.1% vs LY for the fourth consecutive week. Sports & Energy is the primary growth driver at +8.4% Value Sales. Average Selling Price is up +1.8%, indicating a positive mix shift toward premium SKUs. Recommended next step: drill into CSD category to identify which brands and SKUs are driving the decline.`;

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

export const consoleApi = {

    getRetailers: async (): Promise<{ retailers?: string[] }> => {
    try {
      const response = await fetch(`${API_BASE}/api/retailers`, {
        method: 'GET',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.warn('Retailers API call failed, using default list:', error);
      return { retailers: ['Total Market', 'Tesco', 'Sainsburys', 'Asda', 'Morrisons'] };
    }
  },

  /**
   * Send question to Genie API with live API call & mock fallback.
   * Accepts either a string question or an AskApiPayload object.
   */
    async ask(input: any): Promise<any> {
    const question = typeof input === 'string' ? input : input.question;
    const market = typeof input === 'string' ? 'Total Market' : input.market || 'Total Market';
    const category = typeof input === 'string' ? 'All Categories' : input.category || 'All Categories';
    const week = typeof input === 'string' ? 'W22 2025' : input.week || 'W22 2025';

    const contextTag = `${market} Â· ${category} Â· ${week}`;

    try {
      const response = await fetch(`${API_BASE}/api/ask`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({ question, agent_mode: true }),
      });
      return await response.json();
    } catch (error) {
      console.error('Ask API failed:', error);
    }
  },

  getStatus: async (): Promise<StatusResponse> => readJson(await fetch(`${API_BASE}/api/status`, { credentials: 'include' })),

  getSpace: async (): Promise<{ suggested_questions?: string[] }> => readJson(await fetch(`${API_BASE}/api/space`)),

    getCategories: async (): Promise<{ categories?: string[] }> =>
    readJson(await fetch(`${API_BASE}/api/categories`, { credentials: 'include' })),


    getPeriods: async (): Promise<{ periods?: string[] }> =>
    readJson(await fetch(`${API_BASE}/api/periods`, { credentials: 'include' })),


  getKpis: async (retailer: string, category: string, period: string): Promise<{ metrics?: unknown }> =>
    readJson(
      await fetch(
        `${API_BASE}/api/kpis?retailer=${encodeURIComponent(retailer)}&category=${encodeURIComponent(category)}&period=${encodeURIComponent(period)}`
      )
    ),

  getFeed: async (retailer: string, category: string, period: string): Promise<{ pointers?: string[] }> =>
    readJson(
      await fetch(
        `${API_BASE}/api/feed?retailer=${encodeURIComponent(retailer)}&category=${encodeURIComponent(category)}&period=${encodeURIComponent(period)}`
      )
    ),

  login: async (): Promise<{ auth_url?: string }> => readJson(await fetch(`${API_BASE}/api/login`, { method: 'POST' })),

  logout: async (): Promise<void> => {
    await fetch(`${API_BASE}/api/logout`, { method: 'POST' });
  },
};

// import { API_BASE } from '../constants';
// import type { KPiItem, GenieAnswerState } from '../types';


// export interface AskApiPayload {
//   question: string;
//   market?: string;
//   category?: string;
//   week?: string;
// }

// export interface AskApiResponse {
//   answer_text: string;
//   contextTag: string;
// }

// // Default Fallback Mock Data
// export const MOCK_DEFAULT_RESPONSE = (context: string) =>
//   `Based on the selected context (${context}), Value Sales are up +5.1% vs LY with Unit Sales growing +3.2%. Category Share has improved +0.6pt. The key area of concern is Carbonated Soft Drinks, which is declining -3.1% vs LY for the fourth consecutive week. Sports & Energy is the primary growth driver at +8.4% Value Sales. Average Selling Price is up +1.8%, indicating a positive mix shift toward premium SKUs. Recommended next step: drill into CSD category to identify which brands and SKUs are driving the decline.`;

// async function readJson<T>(response: Response): Promise<T> {
//   if (!response.ok) {
//     throw new Error(`HTTP ${response.status}`);
//   }
//   return (await response.json()) as T;
// }

// export interface StatusResponse {
//   authenticated?: boolean;
//   connection_state?: string;
//   first_name?: string;
//   full_name?: string;
//   initials?: string;
//   email?: string;
//   username?: string;
//   user_id?: string;
//   session_expires_in_seconds?: number;
// }

// export const consoleApi = {
//     /**
//    * Send question to Genie API. Replace the fetch endpoint once real API is live.
//    */
//   async ask(payload: AskApiPayload): Promise<AskApiResponse> {
//     const contextTag = `${payload.market || 'Total Market'} Â· ${payload.category || 'All Categories'} Â· ${payload.week || 'W22'}`;
//     return {
//       answer_text: MOCK_DEFAULT_RESPONSE(contextTag),
//       contextTag,
//     };
//   },

//   try{
//         // Simulate network latency for mock response
//       await new Promise((resolve) => setTimeout(resolve, 500));
//       return {
//         answer_text: MOCK_DEFAULT_RESPONSE(contextTag),
//         contextTag,
//       };
//     } catch (error) {
//       console.error('API call failed, using fallback:', error);
//       return {
//         answer_text: MOCK_DEFAULT_RESPONSE(contextTag),
//         contextTag,
//       };
//     },

  
//   getStatus: async (): Promise<StatusResponse> => readJson(await fetch(`${API_BASE}/api/status`)),

//   getSpace: async (): Promise<{ suggested_questions?: string[] }> => readJson(await fetch(`${API_BASE}/api/space`)),

//   getRetailers: async (): Promise<{ retailers?: string[] }> => readJson(await fetch(`${API_BASE}/api/retailers`)),

//   getCategories: async (): Promise<{ categories?: string[] }> => readJson(await fetch(`${API_BASE}/api/categories`)),

//   getPeriods: async (): Promise<{ periods?: string[] }> => readJson(await fetch(`${API_BASE}/api/periods`)),

//   getKpis: async (retailer: string, category: string, period: string): Promise<{ metrics?: unknown }> =>
//     readJson(
//       await fetch(
//         `${API_BASE}/api/kpis?retailer=${encodeURIComponent(retailer)}&category=${encodeURIComponent(category)}&period=${encodeURIComponent(period)}`,
//       ),
//     ),

//   getFeed: async (retailer: string, category: string, period: string): Promise<{ pointers?: string[] }> =>
//     readJson(
//       await fetch(
//         `${API_BASE}/api/feed?retailer=${encodeURIComponent(retailer)}&category=${encodeURIComponent(category)}&period=${encodeURIComponent(period)}`,
//       ),
//     ),

//   login: async (): Promise<{ auth_url?: string }> => readJson(await fetch(`${API_BASE}/api/login`, { method: 'POST' })),

//   logout: async (): Promise<void> => {
//     await fetch(`${API_BASE}/api/logout`, { method: 'POST' });
//   },

//   ask: async (question: string): Promise<{ answer_text?: string }> =>
//     readJson(
//       await fetch(`${API_BASE}/api/ask`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ question, agent_mode: true }),
//       }),
//     ),
// };


