import { useState } from 'react';
import { AlertTriangle, History, Mic, Sparkles, Zap } from 'lucide-react';
import { DashboardHeaderSummary } from './DashboardHeaderSummary';
import type { HomeViewProps } from '../types';

export function HomeView({
  queryInput,
  setQueryInput,
  onNavigate,
  suggestedPrompts,
  liveKpis,
  selectedMarket,
  selectedCategory,
  selectedWeek,
  userFirstName,
}: HomeViewProps) {
  const [expandedKpiId, setExpandedKpiId] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const kpiDetailsMap: Record<string, { summary: string; confidence: string }> = {
    'value-sales': {
      summary: 'Value Sales growth (+5.1%) driven by premium SKU mix shift and price realization in Superstores.',
      confidence: '94% conf',
    },
    'unit-sales': {
      summary: 'Unit Sales growth concentrated in Sports & Energy (+8.4%) and Water (+5.1%). CSD units flat vs last year.',
      confidence: '88% conf',
    },
    'avg-price': {
      summary: 'Average Selling Price uplift (+1.8%) supported by price-marked pack optimization and reduced promo depth.',
      confidence: '91% conf',
    },
    'category-share': {
      summary: 'Category share (+0.6pt) expanded across Grocery channels, offsetting slight losses in Convenience.',
      confidence: '89% conf',
    },
    'cy-vs-ly': {
      summary: 'Net revenue variance vs LY sits at +£2.4M YTD, maintaining positive trajectory despite soft CSD sales.',
      confidence: '92% conf',
    },
    'weekly-trend': {
      summary: 'Latest weekly trend (+2.1%) shows strong WoW recovery following weekend promotional features.',
      confidence: '86% conf',
    },
  };

  const executiveKpis = [
    { id: 'value-sales', title: 'VALUE SALES (YTD)', val: liveKpis.value_sales || '£48.7M', change: '+5.1% vs LY', conf: '94% conf' },
    { id: 'unit-sales', title: 'UNIT SALES (YTD)', val: liveKpis.unit_sales || '12.4M', change: '+3.2% vs LY', conf: '88% conf' },
    { id: 'avg-price', title: 'AVG SELLING PRICE', val: liveKpis.avg_price || '£3.93', change: '+1.8% vs LY', conf: '91% conf' },
    { id: 'category-share', title: 'CATEGORY SHARE', val: liveKpis.category_share || '28.4%', change: '+0.6pt vs LY', conf: '89% conf' },
    { id: 'cy-vs-ly', title: 'CY VS LY GROWTH', val: liveKpis.cy_vs_ly || '+£2.4M', change: '+5.1% vs LY', conf: '92% conf' },
    { id: 'weekly-trend', title: 'WEEKLY TREND (W22)', val: liveKpis.weekly_trend || '+2.1%', change: 'vs W21 vs LY', conf: '86% conf' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs relative">
        <DashboardHeaderSummary
          userFirstName={userFirstName || 'Sarah'}
          selectedWeek={selectedWeek}
          kpiData={{
            valueSalesYtd: { value: liveKpis.value_sales || '£48.7M', growth: '+5.1% vs LY', isPositive: true },
            unitSalesYtd: { value: liveKpis.unit_sales || '12.4M', growth: '+3.2% vs LY', isPositive: true },
            categoryShareYtd: { value: liveKpis.category_share || '28.4%', growth: '+0.6pt vs LY', isPositive: true },
            avgSellingPriceYtd: { value: liveKpis.avg_price || '£3.93', growth: '+1.8% vs LY', isPositive: true },
          }}
        />

        <div className="mt-6 space-y-3">
          <div className="relative flex items-center rounded-2xl bg-white border border-slate-200/90 p-1.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all shadow-2xs">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center ml-1.5 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Ask Genie anything about your sales data..."
              className="w-full bg-transparent px-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none font-medium"
            />
            <div className="flex items-center gap-2 shrink-0 pr-1">
              <button aria-label="Microphone" className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors">
                <Mic className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('workspace')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>Ask Genie</span>
                <Zap className="w-3.5 h-3.5 fill-current" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setQueryInput(prompt);
                  onNavigate('workspace');
                }}
                className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 px-3.5 py-1.5 rounded-full border border-slate-200 transition-all text-left cursor-pointer font-medium"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Executive Snapshot</h3>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Based on current filter selections · Click any card for AI explanation · All metrics vs Last Year (LY)
          </p>
        </div>

        <div className="flex items-center gap-3 relative">
          <span className="text-xs font-semibold text-slate-500">
            Context: <strong className="text-slate-700 font-bold">{selectedMarket} · {selectedCategory} · {selectedWeek} · vs LY</strong>
          </span>

          <div className="relative">
            <button
              onClick={() => setIsHistoryOpen(!isHistoryOpen)}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-slate-500" />
              <span>History</span>
            </button>

            {isHistoryOpen && (
              <div className="absolute right-0 top-9 z-30 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl p-3 space-y-2 animate-fadeIn">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 px-1">
                  <span className="text-xs font-extrabold text-slate-900">Recent Conversations</span>
                  <button onClick={() => onNavigate('workspace')} className="text-[11px] font-bold text-blue-600 hover:underline">
                    View all
                  </button>
                </div>
                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                  {[
                    { title: 'CSD decline root cause', time: 'Today', sub: 'Explain the decline in Unit Sales for Carbonate...' },
                    { title: 'Category share summary', time: 'Yesterday', sub: 'Summarise Category Share performance for t...' },
                    { title: 'Top growing products', time: 'Mon', sub: 'Identify the products driving Value Sales grow...' },
                    { title: 'CY vs LY variance', time: 'Fri', sub: 'Explain the variance between Current Year an...' },
                  ].map((h, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setIsHistoryOpen(false);
                        onNavigate('workspace');
                      }}
                      className="w-full p-2 rounded-xl hover:bg-slate-50 text-left transition-colors flex items-start gap-2.5 cursor-pointer"
                    >
                      <div className="w-6 h-6 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles className="w-3 h-3" />
                      </div>
                      <div className="overflow-hidden flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-extrabold text-slate-800 truncate">{h.title}</p>
                          <span className="text-[10px] text-slate-400 font-medium">{h.time}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate mt-0.5">{h.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {executiveKpis.map((card) => {
          const isExpanded = expandedKpiId === card.id;
          const details = kpiDetailsMap[card.id];

          return (
            <article
              key={card.id}
              onClick={() => setExpandedKpiId(isExpanded ? null : card.id)}
              className={`bg-white rounded-2xl p-4 border transition-all cursor-pointer ${
                isExpanded
                  ? 'border-blue-400 ring-2 ring-blue-100 shadow-md col-span-1 sm:col-span-2'
                  : 'border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">{card.title}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    card.conf.includes('94') || card.conf.includes('91') || card.conf.includes('92')
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {card.conf}
                </span>
              </div>

              <div className="flex items-baseline justify-between my-1">
                <span className="text-2xl font-black text-slate-900 tracking-tight">{card.val}</span>
                <span className="text-xs font-extrabold text-emerald-600 flex items-center gap-0.5">▲ {card.change}</span>
              </div>

              <div className="my-2 h-6 flex items-end">
                <svg className="w-full h-full text-emerald-500" viewBox="0 0 100 25" preserveAspectRatio="none">
                  <path d="M 0 20 Q 20 5, 40 18 T 80 8 L 100 2" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>

              {isExpanded && details && (
                <div className="mt-3 pt-3 border-t border-slate-100 space-y-3 animate-fadeIn">
                  <div className="flex items-start gap-2 bg-purple-50/70 p-2.5 rounded-xl border border-purple-100">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-700 font-medium leading-relaxed">{details.summary}</p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setQueryInput(`Explain ${card.title} performance in detail`);
                        onNavigate('workspace');
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      Explain
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setQueryInput(`Show 12-week trend for ${card.title}`);
                        onNavigate('workspace');
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      Trend
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setQueryInput(`Compare CY vs LY for ${card.title}`);
                        onNavigate('workspace');
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      CY vs LY
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <section className="space-y-3 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Priority Alerts</h3>
            <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 text-xs font-black flex items-center justify-center">3</span>
          </div>
          <button onClick={() => onNavigate('workspace')} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">
            View all alerts
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs border-l-4 border-l-rose-500 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:shadow-xs transition-all">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-extrabold text-slate-900">CSD Value Sales below LY threshold — W19 to W22</h4>
                  <span className="text-[9px] font-black uppercase bg-rose-100 text-rose-800 px-2 py-0.5 rounded">CRITICAL</span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  CSD Value Sales running -3.1% vs LY for four consecutive weeks. No single root cause confirmed. Requires commercial investigation.
                </p>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-medium shrink-0 self-end sm:self-auto">1h ago</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs border-l-4 border-l-amber-500 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:shadow-xs transition-all">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-extrabold text-slate-900">Market Share declining — Total Beverages W20–W22</h4>
                  <span className="text-[9px] font-black uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded">HIGH</span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Market share -0.4pt over three weeks. Competitor brand gaining in Flavoured Water and Energy. Share report updated.
                </p>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-medium shrink-0 self-end sm:self-auto">2h ago</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs border-l-4 border-l-amber-500 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:shadow-xs transition-all">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-extrabold text-slate-900">W23 Value Sales forecast revised downward</h4>
                  <span className="text-[9px] font-black uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded">HIGH</span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Forecast model updated with W22 actuals. W23 Value Sales projected -1.4% vs LY. CSD drag of -2.8% partially offset by Sports & Energy growth.
                </p>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-medium shrink-0 self-end sm:self-auto">4h ago</span>
          </div>
        </div>
      </section>
    </div>
  );
}
