import React, { useState, useEffect } from 'react';
import { 
  AlertOctagon, 
  AlertTriangle, 
  ShieldAlert, 
  Clock, 
  Zap, 
  Train, 
  ArrowRight, 
  CheckCircle2, 
  X, 
  Lock, 
  RefreshCw, 
  FileCheck,
  AlertCircle
} from 'lucide-react';
import { ConflictAlert } from '../types';

interface TrainConflictInterventionModalProps {
  isOpen: boolean;
  onClose: () => void;
  conflicts: ConflictAlert[];
  onResolveConflict: (conflictId: string, actionType: string, notes?: string) => void;
  selectedDivisionId?: string;
  isDark?: boolean;
}

export const TrainConflictInterventionModal: React.FC<TrainConflictInterventionModalProps> = ({
  isOpen,
  onClose,
  conflicts,
  onResolveConflict,
  selectedDivisionId = 'DLI',
  isDark = false
}) => {
  const unresolvedConflicts = conflicts.filter(c => !c.resolved);
  const [selectedConflictId, setSelectedConflictId] = useState<string>('');
  const [overrideRemarks, setOverrideRemarks] = useState<string>('');
  const [authPin, setAuthPin] = useState<string>('IR-9042');
  const [isAuthorizing, setIsAuthorizing] = useState<boolean>(false);

  // Sync selected conflict
  useEffect(() => {
    if (unresolvedConflicts.length > 0 && (!selectedConflictId || !unresolvedConflicts.some(c => c.id === selectedConflictId))) {
      setSelectedConflictId(unresolvedConflicts[0].id);
    }
  }, [unresolvedConflicts, selectedConflictId]);

  if (!isOpen) return null;

  const currentConflict = unresolvedConflicts.find(c => c.id === selectedConflictId) || unresolvedConflicts[0];

  const handleAction = (actionType: string) => {
    if (!currentConflict) return;
    setIsAuthorizing(true);
    setTimeout(() => {
      onResolveConflict(
        currentConflict.id, 
        actionType, 
        overrideRemarks || `Dispatcher Action: ${actionType} executed by Chief Controller (${authPin})`
      );
      setIsAuthorizing(false);
    }, 400);
  };

  return (
    <div 
      id="modal-train-conflict-intervention-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div 
        id="modal-train-conflict-intervention-card"
        className="w-full max-w-3xl bg-white dark:bg-slate-900 border-2 border-rose-600 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Urgent Emergency Header Banner */}
        <div className="bg-rose-600 text-white px-6 py-4 flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center animate-pulse">
              <AlertOctagon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black tracking-wide uppercase">
                  Safety Intervention: Train Conflict Interlock
                </h3>
                <span className="text-[10px] font-mono bg-white text-rose-700 px-2 py-0.5 rounded font-black">
                  HALT ENFORCED
                </span>
              </div>
              <p className="text-xs text-rose-100 mt-0.5">
                Background operations, auto-telemetry, and healing are frozen until authoritative action is selected.
              </p>
            </div>
          </div>

          <button
            id="btn-close-conflict-modal-top"
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            title="Temporarily dismiss without resolution"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-slate-800 dark:text-slate-100 flex-1">
          
          {/* Status Alert notice */}
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold">Indian Railways Operating Rule 4.12:</span> When temporal or physical line block conflicts arise between maintenance possessions and passenger express trains, the Chief Controller must explicitly issue a route bypass, headway buffer shift, or caution restriction.
            </div>
          </div>

          {/* Conflict Selector Pills (if multiple) */}
          {unresolvedConflicts.length > 1 && (
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Active Clashing Incidents ({unresolvedConflicts.length} Detected):
              </label>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {unresolvedConflicts.map((c, idx) => (
                  <button
                    key={c.id}
                    id={`btn-select-conflict-${c.id}`}
                    type="button"
                    onClick={() => setSelectedConflictId(c.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition shrink-0 flex items-center gap-2 cursor-pointer ${
                      selectedConflictId === c.id
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 ring-2 ring-rose-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    <span>Clash #{idx + 1}: {c.location}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentConflict ? (
            <div className="space-y-5">
              {/* Conflict Main Diagnostic Card */}
              <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black font-mono px-2 py-0.5 rounded bg-rose-600 text-white">
                      {currentConflict.id}
                    </span>
                    <span className="text-sm font-bold text-rose-950 dark:text-rose-200 font-mono">
                      {currentConflict.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-slate-500 dark:text-slate-400">Severity:</span>
                    <span className="font-bold text-rose-700 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/50 px-2 py-0.5 rounded">
                      {currentConflict.severity}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-rose-900 dark:text-rose-200 font-medium leading-relaxed">
                  {currentConflict.plain_english_reason || currentConflict.description}
                </p>

                {/* Train Clash Visual Diagram */}
                <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-rose-200/80 dark:border-rose-900/80 grid grid-cols-1 sm:grid-cols-3 items-center gap-3 text-center">
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Rail Service</div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100 font-mono mt-0.5">
                      {currentConflict.trainName} (#{currentConflict.trainNumber})
                    </div>
                    <div className="text-[10px] text-teal-600 font-mono">Time: {currentConflict.timeWindow}</div>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    <div className="text-[10px] font-mono font-bold text-rose-600 bg-rose-100 dark:bg-rose-950 px-2 py-0.5 rounded-full border border-rose-300 dark:border-rose-800 animate-pulse">
                      {currentConflict.conflict_type || 'Headway Violation'}
                    </div>
                    <div className="text-base my-0.5">⚡ VS ⚡</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {typeof currentConflict.overlap_minutes === 'number'
                        ? `${currentConflict.overlap_minutes}m overlap`
                        : 'Shared Line Segment'}
                    </div>
                  </div>

                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Track Possession</div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100 font-mono mt-0.5">
                      Block ID: {currentConflict.block_id || currentConflict.blockId}
                    </div>
                    <div className="text-[10px] text-amber-600 font-mono">
                      {typeof currentConflict.delay_impact_minutes === 'number'
                        ? `Delay Risk: +${currentConflict.delay_impact_minutes} mins`
                        : 'Status: Awaiting Dispatch Clear'}
                    </div>
                  </div>
                </div>

                {/* AI Recommendation Box */}
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-2.5">
                  <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <span className="font-bold text-emerald-900 dark:text-emerald-300 block">
                      Recommended Resolution:
                    </span>
                    <span className="text-emerald-800 dark:text-emerald-400">
                      {currentConflict.recommended_fix || currentConflict.suggestedMitigation}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Decision Center */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5 text-[#206960]" />
                    Select Authoritative Mitigation Order
                  </label>
                  <span className="text-[11px] font-mono text-slate-400">
                    Station: {selectedDivisionId} Control Room
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Action 1: Execute AI Detour */}
                  <button
                    id="btn-action-ai-reroute"
                    type="button"
                    disabled={isAuthorizing}
                    onClick={() => handleAction('AI Chord-Line Detour & Reroute')}
                    className="p-3.5 rounded-xl border border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 hover:bg-emerald-100 text-left transition flex flex-col justify-between cursor-pointer group shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-emerald-600" />
                          Reroute Train
                        </span>
                        <span className="text-[9px] bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-1.5 py-0.5 rounded font-bold">
                          ZERO DELAY
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-800 dark:text-emerald-400">
                        Divert train via chord line or loop line around maintenance territory.
                      </p>
                    </div>
                    <div className="mt-3 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Authorize Detour <ArrowRight className="w-3 h-3" />
                    </div>
                  </button>

                  {/* Action 2: Dynamic Time Window Reschedule */}
                  <button
                    id="btn-action-reschedule-block"
                    type="button"
                    disabled={isAuthorizing}
                    onClick={() => handleAction('Possession Time Slot Shift (+25m)')}
                    className="p-3.5 rounded-xl border border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 hover:bg-amber-100 text-left transition flex flex-col justify-between cursor-pointer group shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-xs text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          Shift Possession
                        </span>
                        <span className="text-[9px] bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200 px-1.5 py-0.5 rounded font-bold">
                          +25m SHIFT
                        </span>
                      </div>
                      <p className="text-[11px] text-amber-800 dark:text-amber-400">
                        Shift maintenance window past train passing time; preserves schedule.
                      </p>
                    </div>
                    <div className="mt-3 text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Authorize Shift <ArrowRight className="w-3 h-3" />
                    </div>
                  </button>

                  {/* Action 3: Enforce TSR Caution Order */}
                  <button
                    id="btn-action-tsr-caution"
                    type="button"
                    disabled={isAuthorizing}
                    onClick={() => handleAction('TSR 45 km/h Caution Order Issued')}
                    className="p-3.5 rounded-xl border border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 hover:bg-blue-100 text-left transition flex flex-col justify-between cursor-pointer group shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-xs text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-blue-600" />
                          Issue TSR Order
                        </span>
                        <span className="text-[9px] bg-blue-200 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-1.5 py-0.5 rounded font-bold">
                          45 KM/H
                        </span>
                      </div>
                      <p className="text-[11px] text-blue-800 dark:text-blue-400">
                        Impose temporary speed restriction through work zone with pilot escort.
                      </p>
                    </div>
                    <div className="mt-3 text-[11px] font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Issue Order <ArrowRight className="w-3 h-3" />
                    </div>
                  </button>
                </div>

                {/* Dispatcher Authorization & Notes */}
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">
                      Authorized Controller PIN / Badge ID:
                    </label>
                    <input
                      type="text"
                      value={authPin}
                      onChange={(e) => setAuthPin(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs font-mono font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      placeholder="Badge ID (e.g. IR-9042)"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">
                      Intervention Remarks (Logged into COA):
                    </label>
                    <input
                      type="text"
                      value={overrideRemarks}
                      onChange={(e) => setOverrideRemarks(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      placeholder="Optional remarks (e.g. Handshake confirmed with Station Master)"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <div className="font-bold text-slate-700 dark:text-slate-200">
                All Train Conflicts Resolved
              </div>
              <p className="text-xs">
                Zero interlocking conflicts detected. All corridors operating within safety buffers.
              </p>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <Lock className="w-3.5 h-3.5 text-rose-500" />
            <span>Action will unlock frozen simulation and notify all section controllers.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-conflict-modal-dismiss-footer"
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              Close Window
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
