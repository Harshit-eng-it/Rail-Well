import React, { useState } from 'react';
import { 
  Timer, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Zap, 
  ShieldCheck,
  BarChart2
} from 'lucide-react';

interface PlannedVsActualSummaryProps {
  totalPossessionHours?: number | string;
  isDark?: boolean;
}

interface CategoryMetric {
  id: string;
  name: string;
  department: string;
  plannedMinutes: number; // in mins
  actualMinutes: number;  // in mins
  color: string;
  bgColor: string;
  borderColor: string;
}

export const PlannedVsActualSummary: React.FC<PlannedVsActualSummaryProps> = ({
  totalPossessionHours = '12.3',
  isDark = false
}) => {
  const [showDepartmentBreakdown, setShowDepartmentBreakdown] = useState<boolean>(false);

  // Dynamic baseline calculations
  // Planned sanctioned window: 14.5 hours (870 mins)
  // Actual track utilization: 12.8 hours (768 mins)
  const numericPossession = typeof totalPossessionHours === 'number' 
    ? totalPossessionHours 
    : parseFloat(totalPossessionHours) || 12.3;

  const plannedTotalHours = 14.5;
  const actualTotalHours = Math.min(plannedTotalHours, Math.max(10.0, numericPossession + 0.5));
  
  const plannedPercentage = 100;
  const actualPercentage = Math.min(100, Math.round((actualTotalHours / plannedTotalHours) * 1000) / 10); // e.g. 88.3%
  const varianceHours = (plannedTotalHours - actualTotalHours).toFixed(1);
  const varianceMins = Math.round((plannedTotalHours - actualTotalHours) * 60);

  // Departmental breakdown data
  const departmentMetrics: CategoryMetric[] = [
    {
      id: 'p-way',
      name: 'Track Maintenance & Tamping',
      department: 'P-Way / Engineering',
      plannedMinutes: 360, // 6.0 hrs
      actualMinutes: 330,  // 5.5 hrs -> 91.7%
      color: 'bg-[#206960]',
      bgColor: 'bg-[#206960]/10',
      borderColor: 'border-[#206960]/20'
    },
    {
      id: 'ohe',
      name: 'Overhead Traction (OHE)',
      department: 'Electrical / TRD',
      plannedMinutes: 240, // 4.0 hrs
      actualMinutes: 204,  // 3.4 hrs -> 85.0%
      color: 'bg-[#741552]',
      bgColor: 'bg-[#741552]/10',
      borderColor: 'border-[#741552]/20'
    },
    {
      id: 'snt',
      name: 'Signal & Electronic Interlocking',
      department: 'S&T Division',
      plannedMinutes: 270, // 4.5 hrs
      actualMinutes: 234,  // 3.9 hrs -> 86.7%
      color: 'bg-[#2563eb]',
      bgColor: 'bg-[#2563eb]/10',
      borderColor: 'border-[#2563eb]/20'
    }
  ];

  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#DCE1DB]';
  const textPrimary = isDark ? 'text-slate-100' : 'text-[#0f172a]';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const trackBg = isDark ? 'bg-slate-800' : 'bg-slate-100';

  return (
    <div 
      id="summary-planned-vs-actual-duration"
      className={`${cardBg} rounded-xl border p-4 sm:p-5 shadow-xs transition-all duration-200`}
    >
      {/* Header with Title and Overall Metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#206960]/10 text-[#206960] flex items-center justify-center shrink-0 border border-[#206960]/20">
            <Timer className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm font-bold ${textPrimary} tracking-tight`}>
                Planned vs. Actual Maintenance Duration
              </h3>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#206960]/10 text-[#206960] border border-[#206960]/20 flex items-center gap-1">
                <CheckCircle2 className="w-2.5 h-2.5" />
                <span>On Target</span>
              </span>
            </div>
            <p className={`text-xs ${textSecondary} mt-0.5`}>
              Comparison of sanctioned possession quota against actual block utilization on live corridors
            </p>
          </div>
        </div>

        {/* Action button to toggle department breakdown */}
        <button
          id="btn-toggle-dept-duration-breakdown"
          type="button"
          onClick={() => setShowDepartmentBreakdown(!showDepartmentBreakdown)}
          className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition flex items-center gap-1.5 self-start sm:self-center ${
            showDepartmentBreakdown 
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700' 
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5 text-[#206960]" />
          <span>{showDepartmentBreakdown ? 'Hide Department Breakdown' : 'View Department Breakdown'}</span>
          {showDepartmentBreakdown ? (
            <ChevronUp className="w-3 h-3 text-slate-400" />
          ) : (
            <ChevronDown className="w-3 h-3 text-slate-400" />
          )}
        </button>
      </div>

      {/* Main Comparison KPI Metrics & Primary Progress Bar */}
      <div className="mt-4 space-y-3">
        
        {/* Metric Badges / Values */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          
          {/* Planned Window */}
          <div className={`p-2.5 rounded-lg border ${isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-[#f8fafc] border-slate-200/80'}`}>
            <div className={`text-[11px] font-semibold ${textSecondary} flex items-center gap-1`}>
              <Clock className="w-3 h-3 text-slate-400" />
              <span>Planned Window</span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className={`text-lg font-black font-mono ${textPrimary}`}>
                {plannedTotalHours.toFixed(1)}
              </span>
              <span className="text-slate-500 font-semibold text-[11px]">hrs (100%)</span>
            </div>
          </div>

          {/* Actual Duration */}
          <div className={`p-2.5 rounded-lg border ${isDark ? 'bg-[#206960]/5 border-[#206960]/20' : 'bg-[#206960]/5 border-[#206960]/20'}`}>
            <div className="text-[11px] font-semibold text-[#206960] flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-[#206960]" />
              <span>Actual Utilized</span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-lg font-black font-mono text-[#206960]">
                {actualTotalHours.toFixed(1)}
              </span>
              <span className="text-[#206960] font-bold text-[11px]">
                hrs ({actualPercentage}%)
              </span>
            </div>
          </div>

          {/* Variance / Time Returned */}
          <div className={`p-2.5 rounded-lg border ${isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-[#f8fafc] border-slate-200/80'}`}>
            <div className={`text-[11px] font-semibold ${textSecondary} flex items-center gap-1`}>
              <Zap className="w-3 h-3 text-[#d97706]" />
              <span>Headway Saved</span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className={`text-lg font-black font-mono ${textPrimary}`}>
                +{varianceHours}
              </span>
              <span className="text-slate-500 font-semibold text-[11px]">hrs ({varianceMins}m)</span>
            </div>
          </div>

          {/* Efficiency Index */}
          <div className={`p-2.5 rounded-lg border ${isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-[#f8fafc] border-slate-200/80'}`}>
            <div className={`text-[11px] font-semibold ${textSecondary} flex items-center gap-1`}>
              <ShieldCheck className="w-3 h-3 text-[#741552]" />
              <span>Execution Ratio</span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-lg font-black font-mono text-[#741552]">
                {actualPercentage}%
              </span>
              <span className="text-slate-500 font-semibold text-[11px]">High Precision</span>
            </div>
          </div>

        </div>

        {/* PRIMARY PROGRESS BAR COMPONENT */}
        <div id="progress-bar-planned-vs-actual-container" className="pt-2 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className={textPrimary}>Duration Utilization:</span>
              <span className="font-mono text-[#206960] font-bold">
                {actualPercentage}% of planned window
              </span>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#206960]"></span>
                <span>Actual ({actualTotalHours.toFixed(1)} hrs)</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 dark:bg-slate-600"></span>
                <span>Planned Quota (100% / {plannedTotalHours.toFixed(1)} hrs)</span>
              </span>
            </div>
          </div>

          {/* Progress Bar Track */}
          <div 
            id="bar-planned-vs-actual-track"
            className={`w-full h-4 ${trackBg} rounded-full overflow-hidden relative border border-slate-200/80 dark:border-slate-700/80 p-0.5`}
            title={`Planned: ${plannedTotalHours} hrs (100%) | Actual: ${actualTotalHours.toFixed(1)} hrs (${actualPercentage}%)`}
          >
            {/* Actual Duration Fill */}
            <div 
              id="bar-actual-fill"
              style={{ width: `${actualPercentage}%` }}
              className="h-full bg-gradient-to-r from-[#206960] to-[#14b8a6] rounded-full transition-all duration-500 ease-out relative flex items-center justify-end pr-2 shadow-2xs"
            >
              {actualPercentage > 15 && (
                <span className="text-[10px] font-mono font-bold text-white tracking-wider drop-shadow-xs">
                  {actualPercentage}%
                </span>
              )}
            </div>

            {/* 100% Planned Reference Marker */}
            <div 
              className="absolute top-0 bottom-0 right-0 w-0.5 bg-slate-400 dark:bg-slate-500" 
              title="100% Planned Duration Target"
            />
          </div>

          {/* Axis labels */}
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-0.5">
            <span>0.0 hrs (0%)</span>
            <span>7.25 hrs (50%)</span>
            <span className="font-bold text-slate-600 dark:text-slate-300">Target: 14.5 hrs (100%)</span>
          </div>
        </div>

        {/* OPTIONAL DEPARTMENT BREAKDOWN (EXPANDABLE) */}
        {showDepartmentBreakdown && (
          <div 
            id="department-duration-breakdown-panel"
            className={`mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3 animate-in fade-in duration-200`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold ${textPrimary}`}>
                Departmental Progress Breakdown
              </span>
              <span className={`text-[11px] ${textSecondary}`}>
                Real-time field telemetry vs sectional possession limits
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {departmentMetrics.map((dept) => {
                const plannedH = (dept.plannedMinutes / 60).toFixed(1);
                const actualH = (dept.actualMinutes / 60).toFixed(1);
                const pct = Math.round((dept.actualMinutes / dept.plannedMinutes) * 100);

                return (
                  <div 
                    key={dept.id}
                    id={`dept-bar-${dept.id}`}
                    className={`p-3 rounded-lg border ${dept.bgColor} ${dept.borderColor} space-y-2`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <div className={`text-xs font-bold ${textPrimary}`}>
                          {dept.name}
                        </div>
                        <div className={`text-[10px] ${textSecondary}`}>
                          {dept.department}
                        </div>
                      </div>
                      <span className="font-mono font-bold text-xs px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                        {pct}%
                      </span>
                    </div>

                    {/* Mini Progress Bar */}
                    <div className={`w-full h-2 ${trackBg} rounded-full overflow-hidden`}>
                      <div 
                        className={`h-full ${dept.color} rounded-full transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                      <span>Actual: <strong className={textPrimary}>{actualH}h</strong></span>
                      <span>Planned: {plannedH}h</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
