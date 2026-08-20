import { useMemo } from 'react';
import type { HeaderSummaryProps } from '../types';

export function DashboardHeaderSummary({
  userFirstName = 'Sarah',
  selectedWeek = 'W22',
  decisionsCount = 4,
  kpiData = {
    valueSalesYtd: { value: '£48.7M', growth: '+5.1% vs LY', isPositive: true },
    unitSalesYtd: { value: '12.4M', growth: '+3.2% vs LY', isPositive: true },
    categoryShareYtd: { value: '28.4%', growth: '+0.6pt vs LY', isPositive: true },
    avgSellingPriceYtd: { value: '£3.93', growth: '+1.8% vs LY', isPositive: true },
  },
}: HeaderSummaryProps) {
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          {greeting}, {userFirstName}.
        </h2>
        <p className="text-sm font-medium text-slate-500">
          {selectedWeek} data is ready.{' '}
          <span className="font-semibold text-blue-600 cursor-pointer hover:underline">{decisionsCount} commercial decisions</span>{' '}
          require your attention.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-right">
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">VALUE SALES YTD</span>
          <span className="text-lg font-black text-slate-900 block mt-0.5">{kpiData.valueSalesYtd.value}</span>
          <span className="text-[11px] font-bold text-emerald-600 flex items-center justify-end gap-0.5">▲ {kpiData.valueSalesYtd.growth}</span>
        </div>

        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">UNIT SALES YTD</span>
          <span className="text-lg font-black text-slate-900 block mt-0.5">{kpiData.unitSalesYtd.value}</span>
          <span className="text-[11px] font-bold text-emerald-600 flex items-center justify-end gap-0.5">▲ {kpiData.unitSalesYtd.growth}</span>
        </div>

        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">CATEGORY SHARE</span>
          <span className="text-lg font-black text-slate-900 block mt-0.5">{kpiData.categoryShareYtd.value}</span>
          <span className="text-[11px] font-bold text-emerald-600 flex items-center justify-end gap-0.5">▲ {kpiData.categoryShareYtd.growth}</span>
        </div>

        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">AVG SELLING PRICE</span>
          <span className="text-lg font-black text-slate-900 block mt-0.5">{kpiData.avgSellingPriceYtd.value}</span>
          <span className="text-[11px] font-bold text-emerald-600 flex items-center justify-end gap-0.5">▲ {kpiData.avgSellingPriceYtd.growth}</span>
        </div>
      </div>
    </div>
  );
}
