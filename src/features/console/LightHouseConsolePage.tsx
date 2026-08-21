import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Home as HomeIcon,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import { AIWorkspaceView } from './components/AIWorkspaceView';
import { HomeView } from './components/HomeView';
import { useLighthouseShell } from './hooks/useLighthouseShell';

export function LightHouseConsolePage() {
  const {
    activeTab,
    applyCategory,
    applyMarket,
    applyWeek,
    categoriesList,
    handleNavChange,
    identity,
    isCopilotOpen,
    isMobileMenuOpen,
    isSidebarCollapsed,
    liveKpis,
    periodsList,
    queryInput,
    retailersList,
    selectedCategory,
    selectedMarket,
    selectedWeek,
    setIsCopilotOpen,
    setIsMobileMenuOpen,
    setIsSidebarCollapsed,
    setQueryInput,
    suggestedPrompts,
    businessFeed,
  } = useLighthouseShell();

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[#F4F6F9] text-slate-800 font-sans antialiased selection:bg-blue-500 selection:text-white">
      <aside
        aria-label="Main Navigation"
        className={`h-screen bg-[#0A1224] text-slate-300 flex flex-col transition-all duration-300 ease-in-out shrink-0 border-r border-slate-800/80 shadow-2xl z-40 ${
          isSidebarCollapsed ? 'w-16' : 'w-56'
        } ${
          isMobileMenuOpen ? 'fixed inset-y-0 left-0 w-56 translate-x-0' : 'max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:-translate-x-full'
        } lg:relative lg:translate-x-0`}
      >
        <div className={`h-16 px-4 flex items-center shrink-0 ${isSidebarCollapsed ? 'justify-center' : 'justify-between'} border-b border-slate-800/60 bg-[#070D1B]`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 via-blue-500 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-blue-500/30 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            {!isSidebarCollapsed && (
              <div className="overflow-hidden transition-all duration-200">
                <h1 className="font-extrabold text-white text-xs tracking-wide leading-tight truncate">AI Lighthouse</h1>
                <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase truncate">PEPSICO</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close Mobile Navigation"
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1 text-xs custom-scrollbar">
          <button
            onClick={() => handleNavChange('home')}
            title="Home"
            className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-2.5 rounded-xl font-medium transition-all ${
              activeTab === 'home'
                ? 'bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <HomeIcon className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span className="truncate">Home</span>}
          </button>

          <button
            onClick={() => handleNavChange('workspace')}
            title="AI Workspace"
            className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-2.5 rounded-xl font-medium transition-all ${
              activeTab === 'workspace'
                ? 'bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span className="truncate">AI Workspace</span>}
          </button>
        </nav>

        <div className="shrink-0 border-t border-slate-800/80 bg-[#070D1B]">
          <div className="p-3">
            <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-blue-500 text-white font-bold text-xs flex items-center justify-center shadow shrink-0">
                  {identity.initials}
                </div>
                {!isSidebarCollapsed && (
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-white truncate">{identity.firstName}</p>
                    <p className="text-[10px] text-slate-400 truncate">Key Account Manager</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="hidden lg:flex px-2 pb-2 justify-center">
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="w-full flex items-center justify-center min-h-[36px] rounded-lg bg-transparent hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-30 lg:hidden"
          aria-hidden="true"
        />
      )}

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative">
        <header className="h-14 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 shrink-0 shadow-xs">
          <div className="flex items-center gap-3 overflow-x-auto py-1">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-extrabold tracking-wide shrink-0">
              <span className="text-blue-600 uppercase">AI LIGHTHOUSE</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-600 font-semibold capitalize">
                {activeTab === 'home' ? 'Home' : activeTab === 'workspace' ? 'AI Workspace' : activeTab}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-2 ml-2">
              <select
                value={selectedMarket}
                onChange={(e) => applyMarket(e.target.value)}
                className="appearance-none px-3 py-1 bg-blue-50 text-blue-600 font-bold text-xs rounded-lg border border-blue-200 outline-none cursor-pointer hover:bg-blue-100 transition-all shadow-2xs"
              >
                {retailersList.map((retailer, index) => (
                  <option key={`${retailer}-${index}`} value={retailer}>
                    {retailer}
                  </option>
                ))}
              </select>

              <select
                value={selectedCategory}
                onChange={(e) => applyCategory(e.target.value)}
                className="appearance-none px-3 py-1 bg-slate-50 text-slate-700 font-medium text-xs rounded-lg border border-slate-200 outline-none cursor-pointer hover:bg-slate-100 transition-all"
              >
                {categoriesList.map((c, i) => (
                  <option key={i} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={selectedWeek}
                onChange={(e) => applyWeek(e.target.value)}
                className="appearance-none px-3 py-1 bg-slate-50 text-slate-700 font-medium text-xs rounded-lg border border-slate-200 outline-none cursor-pointer hover:bg-slate-100 transition-all"
              >
                {periodsList.map((p, i) => (
                  <option key={i} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button className="relative p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500"></span>
            </button>

            <button
              onClick={() => {}}
              title="Edit Context"
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsCopilotOpen(!isCopilotOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                isCopilotOpen ? 'bg-purple-100 text-purple-800 border-purple-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-slate-600" />
              <span>Copilot</span>
            </button>

            <div className="w-7 h-7 rounded-full bg-blue-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">{identity.initials}</div>
          </div>
        </header>

        {isCopilotOpen && (
          <aside className="fixed top-14 right-0 z-40 w-72 h-[calc(100vh-3.5rem)] bg-white border-l border-slate-200 shadow-2xl p-4 overflow-y-auto flex flex-col justify-between animate-fadeIn">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center shadow-xs">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900">AI Copilot</h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                </div>
                <button onClick={() => setIsCopilotOpen(false)} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">CURRENT CONTEXT</span>
                <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-500">
                    <span>Market</span>
                    <strong className="text-slate-900 font-bold">{selectedMarket}</strong>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>Category</span>
                    <strong className="text-slate-900 font-bold">{selectedCategory}</strong>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>Period</span>
                    <strong className="text-slate-900 font-bold">{selectedWeek}</strong>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>vs</span>
                    <strong className="text-slate-900 font-bold">LY W22 2024</strong>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">PINNED KPIS</span>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white text-xs">
                    <span className="text-slate-600 font-medium">Value Sales (YTD)</span>
                    <span className="font-extrabold text-emerald-600">+5.1%</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white text-xs">
                    <span className="text-slate-600 font-medium">Unit Sales (YTD)</span>
                    <span className="font-extrabold text-emerald-600">+3.2%</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white text-xs">
                    <span className="text-slate-600 font-medium">Category Share</span>
                    <span className="font-extrabold text-emerald-600">+0.6pt</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">ASK GENIE</span>
                <div className="space-y-2 text-xs">
                  {suggestedPrompts.map((prompt, pIdx) => (
                    <button
                      key={pIdx}
                      onClick={() => {
                        setQueryInput(prompt);
                        handleNavChange('workspace');
                        setIsCopilotOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 font-medium leading-snug transition-all cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}

        <main className={`flex-1 ${activeTab === 'workspace' ? 'p-4 flex flex-col min-h-0' : 'p-4 md:p-6 space-y-6'}`}>
          {activeTab === 'home' && (
            <HomeView
              queryInput={queryInput}
              setQueryInput={setQueryInput}
              onNavigate={handleNavChange}
              suggestedPrompts={suggestedPrompts}
              liveKpis={liveKpis}
              selectedMarket={selectedMarket}
              selectedCategory={selectedCategory}
              selectedWeek={selectedWeek}
              userFirstName={identity.firstName}
              businessFeed={businessFeed}
            />
          )}

          {activeTab === 'workspace' && (
            <AIWorkspaceView
              queryInput={queryInput}
              setQueryInput={setQueryInput}
              userFirstName={identity.firstName}
              userInitials={identity.initials}
              selectedMarket={selectedMarket}
              selectedCategory={selectedCategory}
              selectedWeek={selectedWeek}
            />
          )}
        </main>
      </div>
    </div>
  );
}
