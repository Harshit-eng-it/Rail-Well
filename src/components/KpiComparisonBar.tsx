import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FlaskConical,
  ShieldCheck,
  Sparkles,
  Wrench
} from 'lucide-react';
import { KpiSummary } from '../types';

interface KpiComparisonBarProps {
  kpiSummary: KpiSummary;
  isDemoMode?: boolean;
  isDark?: boolean;
  onResolveAllDemo?: () => void;
  onReloadDemo?: () => void;
}

export const KpiComparisonBar: React.FC<KpiComparisonBarProps> = ({
  kpiSummary,
  isDemoMode = false,
  isDark = false,
  onResolveAllDemo,
  onReloadDemo
}) => {
  const { before, after } = kpiSummary;
  const conflictDelta = Math.max(0, before.total_conflicts - after.total_conflicts);
  const delayDelta = Math.max(0, before.total_train_delay_mins - after.total_train_delay_mins);
  const preservedDelta = after.maintenance_window_preserved_pct - before.maintenance_window_preserved_pct;

  const containerBg = isDark
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-[#DCE1DB] text-[#0f172a]';
  const metricBg = isDark
    ? 'bg-slate-800/60 border-slate-700/70'
    : 'bg-[#f8fafc] border-[#DCE1DB]';

  return (
    <section
      id="kpi-before-after-summary-bar"
      className={`${containerBg} rounded-xl border p-4 shadow-xs space-y-3`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#DCE1DB] dark:border-slate-800">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-8 h-8 rounded-lg bg-[#206960]/10 text-[#206960] border border-[#206960]/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xs sm:text-sm font-extrabold tracking-tight">
                De-Confliction Impact: Before vs. After KPI Summary
              </h2>
              {isDemoMode && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold font-mono bg-[#741552]/10 text-[#741552] border border-[#741552]/20">
                  <FlaskConical className="w-3 h-3" />
                  GOLDEN DEMO (SEC-01 → SEC-06)
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Comparing baseline uncoordinated schedule clashes against active de-conflicted plan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isDemoMode && after.total_conflicts > 0 && onResolveAllDemo && (
            <button
              id="btn-resolve-all-demo-conflicts"
              type="button"
              onClick={onResolveAllDemo}
              className="px-3 py-1.5 rounded-lg bg-[#206960] hover:bg-[#174d46] text-white text-xs font-bold shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apply All Recommended Fixes</span>
            </button>
          )}
          {isDemoMode && onReloadDemo && (
            <button
              id="btn-reset-golden-demo"
              type="button"
              onClick={onReloadDemo}
              className="px-2.5 py-1.5 rounded-lg border border-[#DCE1DB] dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition cursor-pointer"
            >
              Reset Demo
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* KPI 1: Total Conflicts */}
        <div id="kpi-bar-total-conflicts" className={`${metricBg} rounded-xl border p-3.5 flex items-center justify-between gap-3`}>
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#dc2626]" />
              Total Conflicts
            </span>
            <div className="flex items-center gap-2 font-mono">
              <span className="text-lg font-bold text-[#dc2626] line-through opacity-75">
                {before.total_conflicts}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <span className={`text-2xl font-black ${after.total_conflicts === 0 ? 'text-[#206960]' : 'text-[#741552]'}`}>
                {after.total_conflicts}
              </span>
            </div>
          </div>
          <span className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold border ${
            after.total_conflicts === 0
              ? 'bg-[#206960]/10 text-[#206960] border-[#206960]/20'
              : 'bg-[#741552]/10 text-[#741552] border-[#741552]/20'
          }`}>
            {conflictDelta > 0 ? `-${conflictDelta} Resolved` : `${after.total_conflicts} Active`}
          </span>
        </div>

        {/* KPI 2: Total Train Delay (mins) */}
        <div id="kpi-bar-train-delay" className={`${metricBg} rounded-xl border p-3.5 flex items-center justify-between gap-3`}>
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#741552]" />
              Total Train Delay (mins)
            </span>
            <div className="flex items-center gap-2 font-mono">
              <span className="text-lg font-bold text-slate-500 line-through">
                {before.total_train_delay_mins}m
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-2xl font-black text-[#0f172a] dark:text-white">
                {after.total_train_delay_mins}m
              </span>
            </div>
          </div>
          <span className="px-2 py-1 rounded-lg text-[11px] font-mono font-bold bg-[#206960]/10 text-[#206960] border border-[#206960]/20">
            {delayDelta > 0 ? `-${delayDelta}m Saved` : 'Baseline'}
          </span>
        </div>

        {/* KPI 3: Maintenance Window Preserved (%) */}
        <div id="kpi-bar-window-preserved" className={`${metricBg} rounded-xl border p-3.5 flex items-center justify-between gap-3`}>
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-[#206960]" />
              Maintenance Window Preserved (%)
            </span>
            <div className="flex items-center gap-2 font-mono">
              <span className="text-lg font-bold text-slate-500">
                {before.maintenance_window_preserved_pct}%
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-2xl font-black text-[#206960]">
                {after.maintenance_window_preserved_pct}%
              </span>
            </div>
          </div>
          <span className="px-2 py-1 rounded-lg text-[11px] font-mono font-bold bg-[#206960]/10 text-[#206960] border border-[#206960]/20 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            {preservedDelta > 0 ? `+${preservedDelta}%` : `${after.maintenance_window_preserved_pct}%`}
          </span>
        </div>
      </div>
    </section>
  );
};
