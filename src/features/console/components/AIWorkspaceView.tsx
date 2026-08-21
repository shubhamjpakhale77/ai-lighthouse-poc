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
    
    // Dynamically update user conversation history
    setUserHistory((prev) => [
      { id: Date.now(), title: text.length > 28 ? `${text.slice(0, 28)}...` : text, time: 'Just now', sub: text },
      ...prev,
    ]);
    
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
      }, 500);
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
      `DATABRICKS GENIE AI REPORT\nQuestion: ${msg.prompt_question || 'Analysis'}\nResponse:\n${msg.text}`,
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
    <div className="relative h-[calc(100vh-3.5rem)] flex flex-col bg-slate-50 text-slate-800">
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-slate-900 text-white text-xs font-medium px-3.5 py-2 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-fadeIn">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-12 gap-0 h-full bg-white overflow-hidden">
        {/* Left Analytical Tools Sidebar */}
        <aside className="col-span-3 bg-slate-50/40 border-r border-slate-200/80 flex flex-col justify-between p-3.5 overflow-y-auto custom-scrollbar">
          <div className="space-y-5">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-2.5">
                ANALYTICAL TOOLS
              </span>
              <div className="space-y-0.5">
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
                      className={`w-full text-left p-2 rounded-lg transition-all flex items-start gap-2.5 cursor-pointer ${
                        isActive ? 'bg-slate-200/60 text-slate-900 font-semibold' : 'hover:bg-slate-100/70 text-slate-600'
                      }`}
                    >
                      <tool.icon className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isActive ? 'text-slate-900' : 'text-slate-400'}`} />
                      <div>
                        <p className="text-xs leading-tight">{tool.title}</p>
                        <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{tool.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/60">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1.5">
                EXPORT
              </span>
              <div className="space-y-1 text-xs text-slate-600">
                {['Executive Brief', 'Weekly Report', 'CY vs LY Table'].map((exp) => (
                  <button
                    key={exp}
                    onClick={() => showToast(`Exporting ${exp}...`)}
                    className="w-full text-left py-1.5 px-2 hover:bg-slate-100/80 rounded-md flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-xs">{exp}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Center Main Workspace */}
        <section className="col-span-6 bg-slate-50/20 flex flex-col justify-between h-full border-r border-slate-200/80 relative overflow-hidden">
          {/* Workspace Header */}
          <div className="h-12 px-4 bg-white border-b border-slate-200/80 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <h3 className="text-xs font-semibold text-slate-900">Genie AI Workspace</h3>
              <span className="text-[11px] text-slate-400 ml-1">
                Context: {selectedMarket} · {selectedCategory} · {selectedWeek} · vs LY W22 2024
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setMessages([messages[0]]);
                  showToast('Started new conversation');
                }}
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium rounded-md border border-slate-200 transition-colors cursor-pointer"
              >
                New Chat
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  showToast('Conversation link copied!');
                }}
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium rounded-md border border-slate-200 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Share2 className="w-3 h-3 text-slate-500" /> Share
              </button>
            </div>
          </div>

          {/* Chat Stream Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex items-start gap-2.5 ${msg.sender !== 'Genie' ? 'flex-row-reverse' : ''}`}>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0 text-[11px] font-semibold ${
                    msg.sender === 'Genie' ? 'bg-purple-600' : 'bg-blue-600'
                  }`}
                >
                  {msg.sender === 'Genie' ? <Sparkles className="w-3.5 h-3.5" /> : userInitials}
                </div>

                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed space-y-2.5 ${
                    msg.sender === 'Genie'
                      ? 'bg-white border border-slate-200/80 text-slate-800 shadow-2xs'
                      : 'bg-blue-600 text-white font-normal'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.sender === 'Genie' && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-slate-100">
                      {[
                        { label: 'Drill deeper', action: () => handleSendMessage(msg.prompt_question || msg.text, 'Drill deeper') },
                        { label: 'Save insight', action: () => handleSaveInsight(msg) },
                        { label: 'Export', action: () => handleExportResponse(msg) },
                        { label: 'Add to brief', action: () => showToast('Added to Executive Brief!') },
                      ].map((btn) => (
                        <button
                          key={btn.label}
                          onClick={btn.action}
                          className="px-2.5 py-1 bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 text-[11px] font-medium rounded-md transition-colors cursor-pointer"
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <span className={`block text-[9px] text-right ${msg.sender === 'Genie' ? 'text-slate-400' : 'text-blue-100'}`}>
                    {msg.time}
                  </span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-purple-700 p-2.5 bg-purple-50/60 rounded-xl border border-purple-100 animate-pulse">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-600" />
                <span>Genie is analyzing sales data...</span>
              </div>
            )}
            <div ref={chatScrollRef} />
          </div>

          {/* Prompt Bar Input */}
          <div className="p-3 bg-white border-t border-slate-200/80 space-y-2 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="relative flex items-center rounded-xl bg-slate-50 border border-slate-200/80 p-1 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-200 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-600 ml-2 shrink-0" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Ask about sales, categories, brands, SKUs, CY vs LY..."
                className="w-full bg-transparent px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 outline-none"
              />
              <div className="flex items-center gap-1 shrink-0 pr-0.5">
                <button type="button" aria-label="Microphone" className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                  <Mic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-7 h-7 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center shrink-0 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>
            </form>

            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {[
                'Explain the decline in Unit Sales for the last four weeks.',
                'Summarise Category Performance for the selected market.',
                'Identify products driving Value Sales growth.',
                'Which brands are gaining market share this month?',
              ].map((chip, cIdx) => (
                <button
                  key={cIdx}
                  onClick={() => handleSendMessage(chip)}
                  className="text-[10px] bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-full border border-slate-200/80 transition-all text-left cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Workflows / History / Saved Right Sidebar */}
        <aside className="col-span-3 bg-white flex flex-col justify-between p-3.5 overflow-y-auto custom-scrollbar">
          <div className="space-y-3">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-2 text-xs font-semibold">
              {(['workflows', 'history', 'saved'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveRightTab(tab)}
                  className={`pb-1.5 capitalize border-b-2 transition-all cursor-pointer ${
                    activeRightTab === tab
                      ? 'text-blue-600 border-blue-600 font-bold'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Workflows Tab */}
            {activeRightTab === 'workflows' && (
              <div className="space-y-0.5">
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
                    className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-all cursor-pointer group"
                  >
                    <p className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{wf.title}</p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{wf.desc}</p>
                  </button>
                ))}
              </div>
            )}

            {/* History Tab */}
            {activeRightTab === 'history' && (
              <div className="space-y-1">
                {userHistory.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSendMessage(item.sub)}
                    className="w-full text-left p-2 rounded-lg bg-slate-50/70 hover:bg-slate-100/80 border border-slate-200/60 transition-all cursor-pointer space-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900 truncate">{item.title}</span>
                      <span className="text-[10px] text-slate-400">{item.time}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 truncate">{item.sub}</p>
                  </button>
                ))}
              </div>
            )}

            {/* Saved Tab */}
            {activeRightTab === 'saved' && (
              <div className="space-y-2">
                {savedInsights.length === 0 ? (
                  <p className="text-xs text-slate-400 italic text-center py-6">
                    No saved insights yet. Click "Save insight" on any AI response.
                  </p>
                ) : (
                  savedInsights.map((insight) => (
                    <div key={insight.id} className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-100 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-purple-700 uppercase bg-purple-100/80 px-1.5 py-0.5 rounded">
                          SAVED INSIGHT
                        </span>
                        <button
                          onClick={() => handleExportResponse(insight)}
                          className="text-slate-400 hover:text-slate-700 cursor-pointer"
                          title="Export Markdown"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-slate-900 leading-snug">
                        {insight.prompt_question || 'Saved Analysis'}
                      </p>
                      <p className="text-[10px] text-slate-600 line-clamp-3 leading-relaxed">
                        {insight.text}
                      </p>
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