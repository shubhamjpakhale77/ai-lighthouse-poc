import type { LiveKpis, UserIdentity } from './types';

//export const API_BASE = 'http://localhost:8005';
// Relative base: requests go through the Vite dev proxy (see vite.config.ts),
// which injects the Databricks session cookie server-side. Browsers block
// scripts from setting the `Cookie` header directly, so absolute cross-origin
// fetches to the Databricks Apps domain always get a 401.
export const API_BASE = '';

export const DEFAULT_IDENTITY: UserIdentity = {
  firstName: 'User',
  fullName: 'User',
  initials: 'U',
  email: '',
  username: '',
  userId: '',
};

export const DEFAULT_PROMPTS = [
  'Explain the decline in Unit Sales for the last four weeks.',
  'Summarise Category Performance for the selected market.',
  'Identify products driving Value Sales growth.',
  'Which brands are gaining market share this month?',
  'Explain the Average Selling Price movement in W22.',
  'Compare Category Performance CY vs LY for the top 5 categories.',
];

export const DEFAULT_LIVE_KPIS: LiveKpis = {
  value_sales: '£48.7M',
  unit_sales: '12.4M',
  avg_price: '£3.93',
  category_share: '28.4%',
  cy_vs_ly: '+£2.4M',
  weekly_trend: '+2.1%',
};

export const DEFAULT_RETAILERS = ['Total Market', 'Grocery', 'Convenience', 'Discounter', 'Online'];

export const DEFAULT_CATEGORIES = [
  'All Categories',
  'Carbonated Soft Drinks',
  'Juice & Juice Drinks',
  'Flavour Water',
  'Still Water',
];

export const DEFAULT_PERIODS = [
  '1 w/e 25/07/26',
  '1 w/e 18/07/26',
  '1 w/e 11/07/26',
  '1 w/e 04/07/26',
  '1 w/e 27/06/26',
  'Latest 4 Wks',
  'Latest 12 Wks',
  'Latest 52 Wks',
];
