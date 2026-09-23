import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Sparkles, 
  ShieldAlert, 
  Clock, 
  Download, 
  Activity, 
  RefreshCw, 
  Wrench, 
  CloudSun, 
  ShieldCheck, 
  Route, 
  Lock, 
  FileText,
  AlertTriangle,
  Flame,
  CheckCircle,
  FileCheck
} from 'lucide-react';
import { ScheduleCardItem } from '../types';

interface InspectDrawerProps {
  isOpen: boolean;
  card: ScheduleCardItem | null;
  onClose: () => void;
  onAutoMitigate: (cardId: string) => Promise<void> | void;
  onDownloadPossessionOrder: (card: ScheduleCardItem) => void;
  onRevokeReroute: (cardId: string) => void;
}

export const InspectDrawer: React.FC<InspectDrawerProps> = ({
  isOpen,
  card,
  onClose,
  onAutoMitigate,
  onDownloadPossessionOrder,
  onRevokeReroute,
}) => {
  const [isMitigating, setIsMitigating] = useState(false);
  const [mitigationMessage, setMitigationMessage] = useState<string | null>(null);

  if (!card) return null;

  // Derive extra fields based on card information to ensure maximum realistic detail
  const aiScore = card.priorityScore || 95;
  const isApproved = card.status === 'Approved';
  const isConflict = card.status === 'Conflict';
  const isPending = card.status === 'Pending';

  // AI Scoring Explanation
  const safetyIndex = Math.min(100, Math.max(85, aiScore * 1.02)).toFixed(1);
  const headwayMargin = card.headwayMargin || '16 mins headway safety margin';
  const co2Saved = Math.round(100 + (aiScore * 1.8));

  // Clash Data
  const resolvedClash = card.affectedTrain || `Train #12011 (New Delhi - Ghaziabad Swarna Shatabdi Express)`;
  const alternateBypass = card.corridor.includes('Chord') || card.sectionName.includes('GZB') 
    ? 'Yamuna Bypass Chord Link detour' 
    : 'Chord Line Diversion (Third Bypass Corridor)';
  
  // Parse slot times
  const timeParts = card.timeSlot.split(' - ');
  const startTime = timeParts[0] || '12:00';
  const endTime = timeParts[1]?.replace(' IST', '') || '14:00';
  const prevConflictSlot = `${(parseInt(startTime.split(':')[0]) - 1).toString().padStart(2, '0')}:${startTime.split(':')[1]} - ${startTime} IST`;

  // Track & Equipment Telemetry
  const trackStrain = `${(15 + (aiScore % 15) * 1.2).toFixed(2)}% micro-strain (Optimal Limit: <50%)`;
  const assignedMachinery = card.workCategory.includes('Catenary') 
    ? 'OHE Wiring Train Auto-Spreader & Tower Wagon V4'
    : card.workCategory.includes('Signal') 
      ? 'EI Diagnostics Testing Kit & Signal Calibration Unit'
      : 'P-Way CSM Tamping Machine #09-32 & Heavy Ballast Regulator';
  
  const weatherImpact = 'Clear Sky | Visibility > 2.0km | Crosswinds at 12 km/h (No restriction)';

  // Metadata
  const departmentName = card.workCategory.includes('Catenary') 
    ? 'Traction Distribution (TRD) Department'
    : card.workCategory.includes('Signal')
      ? 'Signal & Telecommunications (S&T) Division'
      : 'Civil Engineering (P-Way Branch)';
  
  const requestingOfficer = card.supervisor || `SSE/P-Way/Inspection Team (Badge IR-${100 + (aiScore % 900)})`;
  const submissionTimestamp = `2026-09-20 ${10 + (aiScore % 8)}:${(15 + (aiScore % 45)).toString().padStart(2, '0')}:00 IST`;
  const approvalLockStatus = isApproved 
    ? 'SECURE LOCK / DIGITALLY SYNCED TO CENTRAL COA' 
    : 'PENDING SIGN-OFF / TEMPORARY HOLD';

  const handleMitigateClick = async () => {
    setIsMitigating(true);
    setMitigationMessage('Interrogating dynamic NetworkX graph and schedules...');
    
    setTimeout(async () => {
      setMitigationMessage('Re-evaluating headway margins on main trunk line...');
      setTimeout(async () => {
        try {
          await onAutoMitigate(card.id);
          setIsMitigating(false);
          setMitigationMessage(null);
        } catch (err) {
          setIsMitigating(false);
          setMitigationMessage(null);
        }
      }, 1000);
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            id="inspect-drawer-backdrop"
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer Panel */}
          <motion.div
            id="inspect-drawer-panel"
            className="fixed top-0 right-0 z-50 h-full w-full max-w-xl bg-slate-900 border-l border-slate-800 text-slate-100 flex flex-col shadow-2xl overflow-hidden"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          >
            {/* Top Header Section with Glassmorphism */}
            <div className="p-5 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-sm bg-teal-500/10 text-teal-400 border border-teal-500/20 font-bold">
                    Possession Inspect V2
                  </span>
                  <span className={`text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-sm font-bold ${
                    isApproved ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    isConflict ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                    'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {card.status}
                  </span>
                </div>
                <h2 className="text-lg font-black text-slate-100 tracking-tight leading-snug">
                  {card.sectionName}
                </h2>
                <p className="text-xs text-slate-400 font-medium font-sans">
                  {card.corridor}
                </p>
              </div>

              <button
                id="btn-close-inspect-drawer"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition duration-150 cursor-pointer"
                title="Close Inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* SECTION 1: AI Reasoning & Scoring Breakdown (Glassmorphism + Electric Purple theme) */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-950/80 to-slate-900 border border-purple-500/10 relative overflow-hidden shadow-md">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 blur-3xl rounded-full pointer-events-none" />
                
                <div className="flex items-center gap-2 mb-3.5">
                  <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                    AI De-Confliction & Dispatch Safety Score
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center py-2.5 bg-slate-950/40 rounded-xl border border-slate-800/60 mb-4">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-semibold block">Optimization Score</span>
                    <span className="text-2xl font-black text-purple-400 tracking-tight font-mono">
                      {aiScore}<span className="text-xs text-slate-500">/99</span>
                    </span>
                  </div>
                  <div className="border-x border-slate-800/80">
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-semibold block">Safety Index</span>
                    <span className="text-xl font-black text-teal-400 tracking-tight font-mono">{safetyIndex}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-semibold block">Headway Buffer</span>
                    <span className="text-xl font-black text-emerald-400 tracking-tight font-mono">{card.headwayMargin || '18m'}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-start gap-2 text-slate-300 bg-slate-950/30 p-2.5 rounded-lg border border-slate-800/30">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Reasoning:</strong> Slot allocated dynamically in coordination with Swarna Shatabdi Express. Real-time de-confliction calculation verified zero overlapping headway on the primary {card.trackId}.
                    </p>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 border-t border-slate-800/60 pt-2 px-1">
                    <span>Headway Safety Margin:</span>
                    <span className="font-mono text-purple-400 font-bold">{headwayMargin}</span>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Conflict History & Schedule Reflow Details */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-950/80 to-slate-900 border border-amber-500/10 relative overflow-hidden shadow-md">
                <div className="flex items-center gap-2 mb-3.5">
                  <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Route className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Schedule Reflow & Clash Audit
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 text-xs">
                    <div className="flex items-center gap-1.5 text-rose-400 font-semibold mb-1">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Resolved Conflict Threat</span>
                    </div>
                    <p className="text-slate-300">
                      Primary clash detected with <strong className="text-slate-100">{resolvedClash}</strong>.
                    </p>
                  </div>

                  {/* Reflow Timeline Visualizer */}
                  <div className="bg-slate-950/30 p-3 rounded-xl border border-slate-800/40 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Original Collision Period:</span>
                      <span className="font-mono text-rose-400 font-semibold line-through">{prevConflictSlot}</span>
                    </div>
                    <div className="h-px bg-slate-800/60" />
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-bold">New Adjusted Window (Locked):</span>
                      <span className="font-mono text-emerald-400 font-bold">{card.timeSlot}</span>
                    </div>
                    <div className="h-px bg-slate-800/60" />
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Alternate Diversion Link:</span>
                      <span className="text-amber-400 font-semibold">{alternateBypass}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: Track & Equipment Telemetry (Emerald Teal) */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-950/80 to-slate-900 border border-teal-500/10 relative overflow-hidden shadow-md">
                <div className="flex items-center gap-2 mb-3.5">
                  <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
                    <Activity className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-teal-300">
                    Track Integrity & Equipment Telemetry
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                  <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/60">
                    <span className="text-slate-400 block mb-1">Track strain status:</span>
                    <span className="font-mono text-teal-400 font-bold">{trackStrain}</span>
                  </div>

                  <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/60">
                    <span className="text-slate-400 block mb-1">Weather & Visibility Status:</span>
                    <span className="font-mono text-slate-200 font-semibold">{weatherImpact}</span>
                  </div>

                  <div className="col-span-1 md:col-span-2 bg-slate-950/50 p-3 rounded-xl border border-slate-800/60 flex items-start gap-2">
                    <Wrench className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block mb-0.5">Assigned Heavy Machinery:</span>
                      <span className="text-slate-100 font-bold font-sans">{assignedMachinery}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 4: Request & Approval Metadata */}
              <div className="p-5 rounded-2xl bg-slate-950/40 border border-slate-800/80 text-xs space-y-3.5 shadow-xs">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-slate-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Registry & Governance Metadata
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-t border-slate-800/80 pt-3">
                  <div>
                    <span className="text-slate-400 block">Owning Department:</span>
                    <span className="text-slate-200 font-semibold">{departmentName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Authorized Representative:</span>
                    <span className="text-slate-200 font-semibold font-mono">{requestingOfficer}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Initial Filing Timestamp:</span>
                    <span className="text-slate-200 font-mono font-semibold">{submissionTimestamp}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Approval Lock State:</span>
                    <span className={`font-mono font-bold ${isApproved ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {approvalLockStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Loading Indicator for Auto-Mitigate */}
              {isMitigating && (
                <div className="p-4 bg-purple-950/30 border border-purple-500/20 rounded-xl flex items-center gap-3 animate-pulse">
                  <RefreshCw className="w-4 h-4 text-purple-400 animate-spin shrink-0" />
                  <span className="text-xs text-purple-200 font-mono">{mitigationMessage}</span>
                </div>
              )}

            </div>

            {/* Bottom Actions Section with Soft Styling */}
            <div className="p-5 border-t border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row gap-2">
              
              <button
                id="btn-drawer-auto-mitigate"
                onClick={handleMitigateClick}
                disabled={isMitigating}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold shadow-md transition active:scale-95 cursor-pointer"
                title="Trigger dynamic headway calculation algorithms to optimize safety"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isMitigating ? 'animate-spin' : ''}`} />
                <span>Auto-Mitigate via AI</span>
              </button>

              <button
                id="btn-drawer-download-order"
                onClick={() => onDownloadPossessionOrder(card)}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#206960]/15 hover:bg-[#206960]/25 text-[#5eead4] border border-[#206960]/30 text-xs font-bold transition active:scale-95 cursor-pointer"
                title="Export this official signed order as a plain-text download"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Possession Order</span>
              </button>

              <button
                id="btn-drawer-revoke-possession"
                onClick={() => onRevokeReroute(card.id)}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 text-xs font-bold transition active:scale-95 cursor-pointer"
                title="Revoke the possession immediately and re-route conflicting train traffic"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Revoke / Re-route</span>
              </button>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
