export type NavigationTab = 'home' | 'workspace';

export type AuthLifecycle =
  | 'UNAUTHENTICATED'
  | 'AUTHENTICATING'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'SESSION_EXPIRING'
  | 'SESSION_EXPIRED'
  | 'ERROR';

export interface UserIdentity {
  firstName: string;
  fullName: string;
  initials: string;
  email: string;
  username: string;
  userId: string;
}

export interface LiveKpis {
  value_sales: string;
  unit_sales: string;
  avg_price: string;
  category_share: string;
  cy_vs_ly: string;
  weekly_trend: string;
}

export interface HistoryItem {
  id: number;
  title: string;
  time: string;
  sub: string;
}

export interface WorkspaceMessage {
  id: number;
  sender: string;
  text: string;
  time: string;
  prompt_question?: string;
}

export interface InsightMessage extends WorkspaceMessage {}

export interface KpiItem {
  value: string;
  growth: string;
  isPositive: boolean;
}

export interface HeaderSummaryProps {
  userFirstName?: string;
  selectedWeek?: string;
  decisionsCount?: number;
  kpiData?: {
    valueSalesYtd: KpiItem;
    unitSalesYtd: KpiItem;
    categoryShareYtd: KpiItem;
    avgSellingPriceYtd: KpiItem;
  };
}

export interface HomeViewProps {
  queryInput: string;
  setQueryInput: (val: string) => void;
  onNavigate: (tab: NavigationTab) => void;
  suggestedPrompts: string[];
  liveKpis: LiveKpis;
  selectedMarket: string;
  selectedCategory: string;
  selectedWeek: string;
  userFirstName: string;
  businessFeed?: string[];
}

export interface AIWorkspaceViewProps {
  queryInput: string;
  setQueryInput: (val: string) => void;
  userFirstName?: string;
  userInitials?: string;
  selectedMarket?: string;
  selectedCategory?: string;
  selectedWeek?: string;
}

export interface GenieAnswerState {
  question: string;
  fullText: string;
  contextTag: string;
}