import { Sparkles } from 'lucide-react';

export interface KpiCardProps {
  id: string;
  title: string;
  val: string;
  change: string;
  conf: string;
  isExpanded: boolean;
  summary?: string;
  onToggle: (id: string) => void;
  onActionClick: (action: string, title: string) => void;
}

export function KpiCard({
  id,
  title,
  val,
  change,
  conf,
  isExpanded,
  summary,
  onToggle,
  onActionClick,
}: KpiCardProps) {
  const isHighConf = conf.includes('94') || conf.includes('91') || conf.includes('92');

  return (
    <article
      onClick={() => onToggle(id)}
      className={`bg-white rounded-2xl p-4 border transition-all duration-200 cursor-pointer flex flex-col justify-between h-full ${
        isExpanded
          ? 'border-blue-500 ring-2 ring-blue-100 shadow-md'
          : 'border-slate-200/80 shadow-2xs hover:shadow-md hover:border-slate-300'
      }`}
    >
      <div>
        {/* Header: Title & Badge */}
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            {title}
          </span>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
              isHighConf
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {conf}
          </span>
        </div>

        {/* Metric Value & Growth */}
        <div className="flex items-baseline justify-between my-1">
          <span className="text-2xl font-black text-slate-900 tracking-tight">
            {val}
          </span>
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
            ▲ {change}
          </span>
        </div>

        {/* Sparkline Graph */}
        <div className="my-2 h-6 flex items-end">
          <svg
            className="w-full h-full text-emerald-500"
            viewBox="0 0 100 25"
            preserveAspectRatio="none"
          >
            <path
              d="M 0 20 Q 20 5, 40 18 T 80 8 L 100 2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Expanded AI Insight Block */}
      {isExpanded && summary && (
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-3 animate-fadeIn">
          <div className="flex items-start gap-2 bg-purple-50/60 p-2.5 rounded-xl border border-purple-100/80">
            <Sparkles className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-700 font-normal leading-relaxed">
              {summary}
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            {['Explain', 'Trend', 'CY vs LY'].map((action) => (
              <button
                key={action}
                onClick={(e) => {
                  e.stopPropagation();
                  onActionClick(action, title);
                }}
                className="px-3 py-1.5 bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}