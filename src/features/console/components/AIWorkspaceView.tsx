import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Box,
  Calendar,
  CheckCircle,
  Download,
  Layers,
  Loader2,
  Mic,
  Search,
  Share2,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { consoleApi } from '../services/consoleApi';
import type { AIWorkspaceViewProps, HistoryItem, InsightMessage, WorkspaceMessage } from '../types';

export function AIWorkspaceView({
  queryInput,
  setQueryInput,
  userFirstName = 'Sarah',
  userInitials = 'SJ',
  selectedMarket = 'Total Market',
  selectedCategory = 'All Categories',
  selectedWeek = 'W22 2025',
}: AIWorkspaceViewProps) {
  const [activeTool, setActiveTool] = useState('Executive Summary');
  const [messages, setMessages] = useState<WorkspaceMessage[]>([
    {
      id: 1,
      sender: 'Genie',
      text: `Good morning, ${userFirstName}. I'm Genie, your AI sales analyst. I have access to your EPOS data through Week 22 2025. My context is set to ${selectedMarket} · ${selectedCategory} · ${selectedWeek} vs LY. What would you like to explore?`,
      time: '08:14 AM',
    },
  ]);

  const [userHistory, setUserHistory] = useState<HistoryItem[]>([
    { id: 101, title: 'CSD decline root cause', time: 'Today', sub: 'Explain the decline in Unit Sales for Carbonated Soft Drinks...' },
    { id: 102, title: 'Category share summary', time: 'Yesterday', sub: 'Summarise Category Share performance for the selected market...' },
    { id: 103, title: 'Top growing products', time: 'Mon', sub: 'Identify the products driving Value Sales growth...' },
    { id: 104, title: 'CY vs LY variance', time: 'Fri', sub: 'Explain the variance between Current Year and Last Year...' },
  ]);

  const [savedInsights, setSavedInsights] = useState<InsightMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [activeRightTab, setActiveRightTab] = useState<'workflows' | 'history' | 'saved'>('workflows');

  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatScrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSendMessage = async (textToSend?: string, toolName?: string) => {
    const text = (textToSend || queryInput).trim();
    if (!text || isLoading) return;

    if (toolName) setActiveTool(toolName);

    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: WorkspaceMessage = { id: Date.now(), sender: userFirstName, text, time: timeNow };

    setMessages((prev) => [...prev, userMsg]);
    setUserHistory((prev) => [{ id: Date.now(), title: `${text.slice(0, 26)}...`, time: 'Just now', sub: text }, ...prev]);
    setQueryInput('');
    setIsLoading(true);

    try {
      const data = await consoleApi.ask(text);
      const aiMsg: WorkspaceMessage = {
        id: Date.now() + 1,
        sender: 'Genie',
        prompt_question: text,
        text:
          data.answer_text && data.answer_text.trim() !== ''
            ? data.answer_text
            : `Based on the current context (${selectedMarket} · ${selectedCategory} · ${selectedWeek} vs LY), here is the summary of performance:\n\nValue Sales are up +5.1% vs LY. Unit Sales growing +3.2%. Category Share improved +0.6pt to 28.4%. Average Selling Price up +1.8% to £3.93. The key divergence is between Sports & Energy (strong growth) and Carbonated Soft Drinks (4-week decline). W22 shows early signs of CSD recovery. Would you like me to drill deeper into any specific category, brand, or time period?`,
        time: timeNow,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setTimeout(() => {
        const mockAiMsg: WorkspaceMessage = {
          id: Date.now() + 1,
          sender: 'Genie',
          prompt_question: text,
          text: `Based on the current context (${selectedMarket} · ${selectedCategory} · ${selectedWeek} vs LY), here is the summary of performance:\n\nValue Sales are up +5.1% vs LY. Unit Sales growing +3.2%. Category Share improved +0.6pt to 28.4%. Average Selling Price up +1.8% to £3.93. The key divergence is between Sports & Energy (strong growth) and Carbonated Soft Drinks (4-week decline). W22 shows early signs of CSD recovery. Would you like me to drill deeper into any specific category, brand, or time period?`,
          time: timeNow,
        };
        setMessages((prev) => [...prev, mockAiMsg]);
        setIsLoading(false);
      }, 600);
      return;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveInsight = (msg: WorkspaceMessage) => {
    if (!savedInsights.some((s) => s.id === msg.id)) {
      setSavedInsights((prev) => [msg, ...prev]);
      showToast('Insight saved to Saved Analyses!');
    } else {
      showToast('Insight is already saved!');
    }
  };

  const handleExportResponse = (msg: WorkspaceMessage) => {
    const blob = new Blob([
      `DATABRICKS GENIE AI REPORT\nQuestion: ${msg.prompt_question}\nResponse:\n${msg.text}`,
    ], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Genie_Analysis_${msg.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Analysis exported as Markdown file!');
  };

  return (
    <div className="relative h-[calc(100vh-3.5rem)] flex flex-col bg-slate-100">
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-12 gap-0 h-full bg-white overflow-hidden">
        <aside className="col-span-3 bg-slate-50/60 border-r border-slate-200 flex flex-col justify-between p-4 overflow-y-auto custom-scrollbar">
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-3">ANALYTICAL TOOLS</span>
              <div className="space-y-1">
                {[
                  { title: 'Executive Summary', desc: 'AI weekly business summary', icon: BarChart3 },
                  { title: 'Weekly Performance', desc: 'WoW and CY vs LY analysis', icon: TrendingUp },
                  { title: 'CY vs LY', desc: 'Current Year vs Last Year', icon: Calendar },
                  { title: 'Variance Explanation', desc: 'Root cause of sales changes', icon: Search },
                  { title: 'Category Analysis', desc: 'Category-level deep dive', icon: Layers },
                  { title: 'Brand & SKU Analysis', desc: 'Brand and SKU comparison', icon: Box },
                ].map((tool) => {
                  const isActive = activeTool === tool.title;
                  return (
                    <button
                      key={tool.title}
                      onClick={() => handleSendMessage(`Perform ${tool.title}`, tool.title)}
                      className={`w-full text-left p-2.5 rounded-xl transition-all group flex items-start gap-3 cursor-pointer ${
                        isActive ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <tool.icon className={`w-4 h-4 shrink-0 mt-0.5 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-blue-600'}`} />
                      <div>
                        <p className={`text-xs font-bold ${isActive ? 'text-white' : 'text-slate-800 group-hover:text-blue-600'}`}>{tool.title}</p>
                        <p className={`text-[10px] leading-snug mt-0.5 ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>{tool.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/80">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-2">EXPORT</span>
              <div className="space-y-1 text-xs font-medium text-slate-700">
                <button
                  onClick={() => showToast('Exporting Executive Brief...')}
                  className="w-full text-left p-2 hover:bg-slate-100 rounded-lg flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-3.5 h-3.5 text-slate-400" /> Executive Brief
                  </span>
                </button>
                <button
                  onClick={() => showToast('Exporting Weekly Report...')}
                  className="w-full text-left p-2 hover:bg-slate-100 rounded-lg flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-3.5 h-3.5 text-slate-400" /> Weekly Report
                  </span>
                </button>
                <button
                  onClick={() => showToast('Exporting CY vs LY Table...')}
                  className="w-full text-left p-2 hover:bg-slate-100 rounded-lg flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-3.5 h-3.5 text-slate-400" /> CY vs LY Table
                  </span>
                </button>
              </div>
            </div>
          </div>
        </aside>

        <section className="col-span-6 bg-slate-50/30 flex flex-col justify-between h-full border-r border-slate-200 relative overflow-hidden">
          <div className="h-14 px-5 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <h3 className="text-sm font-extrabold text-slate-900">Genie AI Workspace</h3>
              <span className="text-[11px] text-slate-400 font-medium ml-2">
                Context: {selectedMarket} · {selectedCategory} · {selectedWeek} · vs LY W22 2024
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setMessages([messages[0]]);
                  showToast('Started new conversation');
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-colors cursor-pointer"
              >
                New Chat
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  showToast('Conversation link copied to clipboard!');
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Share
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex items-start gap-3 ${msg.sender !== 'Genie' ? 'flex-row-reverse' : ''}`}>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 shadow-xs text-xs font-extrabold ${
                    msg.sender === 'Genie' ? 'bg-purple-600' : 'bg-blue-600'
                  }`}
                >
                  {msg.sender === 'Genie' ? <Sparkles className="w-4 h-4" /> : userInitials}
                </div>

                <div
                  className={`max-w-xl p-4 rounded-2xl text-xs leading-relaxed space-y-3 ${
                    msg.sender === 'Genie' ? 'bg-white border border-slate-200 text-slate-800 shadow-2xs' : 'bg-blue-600 text-white font-medium shadow-sm'
                  }`}
                >
                  <p className="font-medium whitespace-pre-line">{msg.text}</p>

                  {msg.sender === 'Genie' && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => handleSendMessage(msg.prompt_question || msg.text, 'Drill deeper')}
                        className="px-3 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                      >
                        Drill deeper
                      </button>
                      <button
                        onClick={() => handleSaveInsight(msg)}
                        className="px-3 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                      >
                        Save insight
                      </button>
                      <button
                        onClick={() => handleExportResponse(msg)}
                        className="px-3 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                      >
                        Export
                      </button>
                      <button
                        onClick={() => showToast('Added to Executive Brief!')}
                        className="px-3 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                      >
                        Add to brief
                      </button>
                    </div>
                  )}

                  <span className={`block text-[9px] text-right ${msg.sender === 'Genie' ? 'text-slate-400' : 'text-blue-100'}`}>{msg.time}</span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-purple-700 p-3 bg-purple-50 rounded-2xl border border-purple-100 animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
                <span>Genie is analyzing sales data...</span>
              </div>
            )}
            <div ref={chatScrollRef} />
          </div>

          <div className="p-4 bg-white border-t border-slate-200 space-y-3 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="relative flex items-center rounded-2xl bg-slate-50 border border-slate-200 p-1.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all"
            >
              <Sparkles className="w-4 h-4 text-purple-600 ml-2.5 shrink-0" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Ask about sales, categories, brands, SKUs, CY vs LY..."
                className="w-full bg-transparent px-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none font-medium"
              />
              <div className="flex items-center gap-1.5 shrink-0 pr-1">
                <button type="button" aria-label="Microphone" className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                  <Mic className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center justify-center shrink-0 disabled:opacity-50 transition-colors cursor-pointer shadow-xs"
                >
                  <Zap className="w-4 h-4 fill-current" />
                </button>
              </div>
            </form>

            <div className="flex flex-wrap gap-2 pt-0.5">
              {[
                'Explain the decline in Unit Sales for the last four weeks.',
                'Summarise Category Performance for the selected market.',
                'Identify products driving Value Sales growth.',
                'Which brands are gaining market share this month?',
              ].map((chip, cIdx) => (
                <button
                  key={cIdx}
                  onClick={() => handleSendMessage(chip)}
                  className="text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-full border border-slate-200 transition-all text-left cursor-pointer font-medium"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </section>

        <aside className="col-span-3 bg-white flex flex-col justify-between p-4 overflow-y-auto custom-scrollbar">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs font-bold">
              <button
                onClick={() => setActiveRightTab('workflows')}
                className={`pb-2 border-b-2 transition-all ${
                  activeRightTab === 'workflows' ? 'text-blue-600 border-blue-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                Workflows
              </button>
              <button
                onClick={() => setActiveRightTab('history')}
                className={`pb-2 border-b-2 transition-all ${
                  activeRightTab === 'history' ? 'text-blue-600 border-blue-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                History
              </button>
              <button
                onClick={() => setActiveRightTab('saved')}
                className={`pb-2 border-b-2 transition-all ${
                  activeRightTab === 'saved' ? 'text-blue-600 border-blue-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                Saved
              </button>
            </div>

            {activeRightTab === 'workflows' && (
              <div className="space-y-1">
                {[
                  { title: 'Weekly Summary', desc: 'Generate a weekly sales performance summary' },
                  { title: 'CY vs LY', desc: 'Compare Current Year vs Last Year metrics' },
                  { title: 'Top Growers', desc: 'Identify the top 5 fastest-growing products' },
                  { title: 'Decliners', desc: 'Identify the categories and products declining' },
                  { title: 'ASP Story', desc: 'Explain the Average Selling Price movement' },
                  { title: 'Share Movers', desc: 'Show which categories gained and lost share' },
                  { title: 'Market Report', desc: 'Summarise market-level performance' },
                  { title: 'Export Brief', desc: 'Generate an executive summary suitable for leadership' },
                ].map((wf, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(`Run workflow: ${wf.title}`)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer group"
                  >
                    <p className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{wf.title}</p>
                    <p className="text-[10px] text-slate-400 truncate leading-snug mt-0.5">{wf.desc}</p>
                  </button>
                ))}
              </div>
            )}

            {activeRightTab === 'history' && (
              <div className="space-y-1.5">
                {userHistory.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSendMessage(item.sub)}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-all cursor-pointer space-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 truncate">{item.title}</span>
                      <span className="text-[10px] text-slate-400">{item.time}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 truncate">{item.sub}</p>
                  </button>
                ))}
              </div>
            )}

            {activeRightTab === 'saved' && (
              <div className="space-y-2">
                {savedInsights.length === 0 ? (
                  <p className="text-xs text-slate-400 italic text-center py-6">No saved insights yet. Click \"Save insight\" on any response.</p>
                ) : (
                  savedInsights.map((insight) => (
                    <div key={insight.id} className="p-3 rounded-xl bg-purple-50/70 border border-purple-100 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-purple-700 uppercase bg-purple-100 px-1.5 py-0.5 rounded">SAVED</span>
                        <button onClick={() => handleExportResponse(insight)} className="text-slate-400 hover:text-slate-700">
                          <Download className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-xs font-bold text-slate-900">{insight.prompt_question || 'Saved Analysis'}</p>
                      <p className="text-[10px] text-slate-600 line-clamp-2">{insight.text}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
