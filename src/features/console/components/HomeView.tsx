import { useState } from 'react';
import { AlertTriangle, History, Mic, Sparkles, Send } from 'lucide-react';
import { DashboardHeaderSummary } from './DashboardHeaderSummary';
import type { HomeViewProps } from '../types';
import { useHomeAnalytics, useCountUp } from '../hooks/useHomeAnalytics';
import { KpiCard } from './KpiCard';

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
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  // State changed to string[] to allow multiple cards to remain expanded simultaneously
  const [expandedKpiIds, setExpandedKpiIds] = useState<string[]>([]);

  // Toggle handler to add or remove card IDs independently
  const handleToggleCard = (id: string) => {
    setExpandedKpiIds((prev) =>
      prev.includes(id) ? prev.filter((cardId) => cardId !== id) : [...prev, id]
    );
  };

    // Custom hook containing all API, state, and animation logic
  const {
    isLoading,
    activeAnswer,
    displayedText,
    isTyping,
    handleAskGenie,
    handlePromptClick,
  } = useHomeAnalytics(
    queryInput,
    setQueryInput,
    selectedMarket,
    selectedCategory,
    selectedWeek
  );

    // Animated Sales Count Up Value
  const animatedValueSales = useCountUp(liveKpis.value_sales || '£48.7M', 1200);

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

  const getDefaultResponse = (context: string) => {
    return `Based on the selected context (${context}), Value Sales are up +5.1% vs LY with Unit Sales growing +3.2%. Category Share has improved +0.6pt. The key area of concern is Carbonated Soft Drinks, which is declining -3.1% vs LY for the fourth consecutive week. Sports & Energy is the primary growth driver at +8.4% Value Sales. Average Selling Price is up +1.8%, indicating a positive mix shift toward premium SKUs. Recommended next step: drill into CSD category to identify which brands and SKUs are driving the decline.`;
  };

  const executiveKpis = [
    { id: 'value-sales', title: 'VALUE SALES (YTD)', val: animatedValueSales, change: '+5.1% vs LY', conf: '94% conf' },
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
            valueSalesYtd: { value: animatedValueSales, growth: '+5.1% vs LY', isPositive: true },
            unitSalesYtd: { value: liveKpis.unit_sales || '12.4M', growth: '+3.2% vs LY', isPositive: true },
            categoryShareYtd: { value: liveKpis.category_share || '28.4%', growth: '+0.6pt vs LY', isPositive: true },
            avgSellingPriceYtd: { value: liveKpis.avg_price || '£3.93', growth: '+1.8% vs LY', isPositive: true },
          }}
        />

          <div className="mt-6 space-y-4">
          <div className="relative flex items-center rounded-2xl bg-white border border-slate-200/90 p-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all shadow-2xs">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center ml-1 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAskGenie()}
              placeholder="Ask Genie anything about your sales data..."
              className="w-full bg-transparent px-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none font-medium"
            />
            <div className="flex items-center gap-2 shrink-0 pr-1">
              <button aria-label="Microphone" className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors">
                <Mic className="w-4 h-4" />
              </button>
              <button
                onClick={handleAskGenie}
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                >
                <span>{isLoading ? 'Thinking...' : 'Ask Genie'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Genie Answer Result Container */}
          {activeAnswer && (
            <div className="p-5 rounded-2xl bg-purple-50/60 border border-purple-100/80 space-y-3 animate-fadeIn">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-purple-700">
                  Genie · {activeAnswer.contextTag}
                </span>
              </div>
              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                {displayedText}
                {isTyping && <span className="inline-block w-1.5 h-3.5 ml-1 bg-purple-600 animate-pulse align-middle" />}

              </p>
            </div>
          )}

          {/* Suggested Prompts List */}
          <div className="flex flex-wrap gap-2 pt-1">
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handlePromptClick(prompt)}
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

      {/* Executive Snapshot Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {executiveKpis.map((card) => {
          const isExpanded = expandedKpiIds.includes(card.id);

          return (
            <KpiCard
              key={card.id}
              id={card.id}
              title={card.title}
              val={card.val}
              change={card.change}
              conf={card.conf}
              isExpanded={isExpanded}
              summary={kpiDetailsMap[card.id]?.summary}
              onToggle={handleToggleCard}
              onActionClick={(action, cardTitle) => {
                setQueryInput(`${action} ${cardTitle} performance`);
                onNavigate('workspace');
              }}
            />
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
