import React from 'react';
import { 
  Clock, 
  CheckCircle2, 
  Layers, 
  ArrowUpRight, 
  ShieldCheck,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface DashboardStatsRowProps {
  pendingBlocksCount: number;
  pendingScheduleCount: number;
  pendingAiCount: number;
  conflictsResolvedToday: number;
  totalPossessionHours: number | string;
  isDark?: boolean;
  onRequestBlock?: () => void;
  activeTrainsCount?: number;
  fleetUtilization?: number;
}

export const DashboardStatsRow: React.FC<DashboardStatsRowProps> = ({
  pendingBlocksCount,
  pendingScheduleCount,
  pendingAiCount,
  conflictsResolvedToday,
  totalPossessionHours,
  isDark = false,
  onRequestBlock,
  activeTrainsCount = 12,
  fleetUtilization = 86
}) => {
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#DCE1DB]';
  const textPrimary = isDark ? 'text-slate-100' : 'text-[#0f172a]';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const subBg = isDark ? 'bg-slate-800/60 border-slate-700/60' : 'bg-[#f8fafc] border-[#DCE1DB]';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="dashboard-statistics-row">
      
      {/* 1. Metric: Pending Blocks */}
      <div 
        id="stat-card-pending-blocks" 
        className={`${cardBg} rounded-xl border p-4 sm:p-5 shadow-xs transition-all duration-200 hover:border-slate-300 flex flex-col justify-between`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-600 tracking-normal block">
              Pending Blocks
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl sm:text-3xl font-black ${textPrimary} tracking-tight font-mono`}>
                {pendingBlocksCount}
              </span>
              <span className="text-xs font-bold text-[#d97706] bg-[#d97706]/10 px-2 py-0.5 rounded-full border border-[#d97706]/20">
                Action Required
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#d97706]/10 text-[#d97706] flex items-center justify-center shrink-0 border border-[#d97706]/20">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className={`${textSecondary} flex items-center gap-1.5`}>
            <AlertCircle className="w-3.5 h-3.5 text-[#d97706] shrink-0" />
            <span>
              <strong className={textPrimary}>{pendingScheduleCount}</strong> corridor • <strong className={textPrimary}>{pendingAiCount}</strong> AI slots
            </span>
          </div>
          {onRequestBlock && (
            <button
              onClick={onRequestBlock}
              className="text-[#206960] hover:text-[#174d46] font-bold text-xs flex items-center gap-0.5 transition"
            >
              <span>Review</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Metric: Conflicts Resolved Today */}
      <div 
        id="stat-card-conflicts-resolved" 
        className={`${cardBg} rounded-xl border p-4 sm:p-5 shadow-xs transition-all duration-200 hover:border-slate-300 flex flex-col justify-between`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-600 tracking-normal block">
              Conflicts Resolved Today
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl sm:text-3xl font-black ${textPrimary} tracking-tight font-mono`}>
                {conflictsResolvedToday}
              </span>
              <span className="text-xs font-bold text-[#206960] bg-[#206960]/10 px-2 py-0.5 rounded-full border border-[#206960]/20 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>100% Safe</span>
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#206960]/10 text-[#206960] flex items-center justify-center shrink-0 border border-[#206960]/20">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className={`${textSecondary} flex items-center gap-1.5`}>
            <TrendingUp className="w-3.5 h-3.5 text-[#206960] shrink-0" />
            <span>Zero passenger headway infringements</span>
          </div>
          <span className="font-mono text-[11px] font-semibold text-slate-400">
            COA Linked
          </span>
        </div>
      </div>

      {/* 3. Metric: Total Daily Possession Hours */}
      <div 
        id="stat-card-possession-hours" 
        className={`${cardBg} rounded-xl border p-4 sm:p-5 shadow-xs transition-all duration-200 hover:border-slate-300 flex flex-col justify-between`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-600 tracking-normal block">
              Total Daily Possession Hours
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl sm:text-3xl font-black ${textPrimary} tracking-tight font-mono`}>
                {totalPossessionHours}
                <span className="text-base font-bold text-slate-500 ml-1 font-sans">hrs</span>
              </span>
              <span className="text-xs font-bold text-[#741552] bg-[#741552]/10 px-2 py-0.5 rounded-full border border-[#741552]/20">
                Divisional Quota
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#741552]/10 text-[#741552] flex items-center justify-center shrink-0 border border-[#741552]/20">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className={`${textSecondary} flex items-center gap-1.5`}>
            <span className="w-2 h-2 rounded-full bg-[#741552]"></span>
            <span>Allocated across primary & chord lines</span>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#741552]">
            Target: 16.0h
          </span>
        </div>
      </div>

      {/* 4. Metric: Active Train Fleet & Utilization */}
      <div 
        id="stat-card-active-trains-fleet" 
        className={`${cardBg} rounded-xl border p-4 sm:p-5 shadow-xs transition-all duration-200 hover:border-slate-300 flex flex-col justify-between`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-600 tracking-normal block">
              Total Active Trains
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl sm:text-3xl font-black ${textPrimary} tracking-tight font-mono`}>
                {activeTrainsCount}
              </span>
              <span className="text-xs font-bold text-[#206960] bg-[#206960]/10 px-2 py-0.5 rounded-full border border-[#206960]/20 font-mono">
                {fleetUtilization}% Utilized
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center shrink-0 border border-teal-500/20">
            <TrendingUp className="w-5 h-5 text-teal-600" />
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className={`${textSecondary} flex items-center gap-1.5`}>
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
            <span>Live telemetry traction monitoring</span>
          </div>
          <span className="font-mono text-[11px] font-bold text-teal-600">
            Active Fleet
          </span>
        </div>
      </div>

    </div>
  );
};
