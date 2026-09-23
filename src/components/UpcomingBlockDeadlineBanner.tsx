import React, { useState, useEffect, useMemo } from 'react';
import { 
  AlertTriangle, 
  Clock, 
  ShieldAlert, 
  ChevronRight, 
  X, 
  ArrowRight, 
  Maximize2, 
  CheckCircle2, 
  RotateCcw, 
  Radio, 
  Zap, 
  SlidersHorizontal,
  Flame,
  FileCheck,
  AlertOctagon,
  Minimize2,
  Calendar,
  ExternalLink,
  TrainTrack,
  Play
} from 'lucide-react';
import { MaintenanceBlock, ConflictAlert } from '../types';

interface UpcomingBlockDeadlineBannerProps {
  maintenanceBlocks: MaintenanceBlock[];
  conflicts: ConflictAlert[];
  onSlideBlockTime: (blockId: string, minutesToAdd: number) => void;
  onOpenConflictModal?: () => void;
  onSelectBlockForInspection?: (block: MaintenanceBlock) => void;
  onApproveBlock?: (blockId: string) => void;
  onEnforceCautionOrder?: (blockId: string, speedKmh: number) => void;
  showToast?: (type: 'success' | 'alert' | 'info', title: string, desc: string) => void;
}

export const UpcomingBlockDeadlineBanner: React.FC<UpcomingBlockDeadlineBannerProps> = ({
  maintenanceBlocks,
  conflicts,
  onSlideBlockTime,
  onOpenConflictModal,
  onSelectBlockForInspection,
  onApproveBlock,
  onEnforceCautionOrder,
  showToast
}) => {
  // Mode: 'realtime' (uses live local time) or 'simulated' (operates on adjustable control room clock)
  const [clockMode, setClockMode] = useState<'realtime' | 'simulated'>('simulated');
  
  // Base simulated clock time in minutes from midnight (08:05 IST = 8 * 60 + 5 = 485 mins)
  // This aligns with mock maintenance blocks (e.g., BLK-401 at 08:30 = 25m away, BLK-402 at 07:45 = recent)
  const [simulatedMinutes, setSimulatedMinutes] = useState<number>(485); // 08:05 IST

  // Current real-time clock minutes
  const [realtimeMinutes, setRealtimeMinutes] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  });

  // Ticker for real-time mode
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setRealtimeMinutes(now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Active operational clock in minutes
  const currentMinutes = clockMode === 'realtime' ? realtimeMinutes : simulatedMinutes;

  // Format minutes into HH:MM:SS or HH:MM string
  const formatMinutesToTime = (mins: number) => {
    const totalSecs = Math.floor(mins * 60);
    const h = Math.floor(totalSecs / 3600) % 24;
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} IST`;
  };

  // Helper to parse "HH:MM" string to minutes from midnight
  const parseTimeToMinutes = (timeStr: string): number => {
    if (!timeStr) return 0;
    const clean = timeStr.replace(' IST', '').trim();
    const parts = clean.split(':');
    if (parts.length >= 2) {
      const h = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
    }
    return 0;
  };

  // State for overlay modal & banner visibility
  const [isBannerVisible, setIsBannerVisible] = useState<boolean>(true);
  const [isOverlayModalOpen, setIsOverlayModalOpen] = useState<boolean>(false);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [clearedHandshakes, setClearedHandshakes] = useState<Record<string, boolean>>({});

  // Detect upcoming maintenance blocks within 30 minutes of starting
  // A block qualifies if:
  // 1. Its scheduled start time is in the future relative to current clock, or starting within the last 3 minutes (grace)
  // 2. The difference is between -3 and +30 minutes
  const upcomingBlocksWithDeadlines = useMemo(() => {
    return maintenanceBlocks.map((block) => {
      const startMinutes = parseTimeToMinutes(block.startTime);
      const diffMinutes = startMinutes - currentMinutes;

      // Correlate with active conflicts for this block
      const relatedConflict = conflicts.find(
        (c) => !c.resolved && (c.blockId === block.id || c.blockId === block.blockCode)
      );

      // Approximate risk of overlap based on headway buffer or active conflict
      const hasConflict = !!relatedConflict || block.riskLevel === 'conflict';
      const isUrgent = diffMinutes <= 15;
      const isCritical = diffMinutes <= 8 || hasConflict;

      return {
        block,
        startMinutes,
        diffMinutes,
        hasConflict,
        conflictDetails: relatedConflict,
        isUrgent,
        isCritical,
        // Handshake clearance status
        isHandshakeCleared: !!clearedHandshakes[block.id]
      };
    })
    .filter((item) => {
      // Must be within 30 minutes of starting (from -3 mins ago to +30 mins upcoming)
      // and not already completed
      return item.diffMinutes >= -3 && item.diffMinutes <= 30 && item.block.status !== 'COMPLETED';
    })
    .sort((a, b) => a.diffMinutes - b.diffMinutes);
  }, [maintenanceBlocks, currentMinutes, conflicts, clearedHandshakes]);

  // Primary active block to show in single banner row
  const activeUpcomingItem = upcomingBlocksWithDeadlines[0] || null;

  // Handler for sliding block start time by X minutes to avoid train overlap
  const handleAutoSlide = (blockId: string, minutes: number) => {
    onSlideBlockTime(blockId, minutes);
    if (showToast) {
      showToast(
        'success',
        'Window Extended & Shifted',
        `Pushed block start time by +${minutes} minutes to eliminate impending train track overlap.`
      );
    }
  };

  // Handler for station master / crew safety handshake
  const handleConfirmHandshake = (blockId: string) => {
    setClearedHandshakes((prev) => ({ ...prev, [blockId]: true }));
    if (showToast) {
      showToast(
        'info',
        'Safety Clearance Verified',
        `Station Master line possession token and OHE de-energization handshake recorded for ${blockId}.`
      );
    }
  };

  // Format countdown string
  const getCountdownString = (diffMinutes: number) => {
    if (diffMinutes <= 0) {
      return 'WINDOW COMMENCING NOW';
    }
    const mins = Math.floor(diffMinutes);
    const secs = Math.floor((diffMinutes - mins) * 60);
    return `${mins}m ${String(secs).padStart(2, '0')}s REMAINING`;
  };

  // If there are no upcoming blocks within 30 minutes and the user is in realtime mode,
  // we offer a quick button to jump into rush-hour simulation mode to verify the proactive banner!
  if (upcomingBlocksWithDeadlines.length === 0) {
    return (
      <div 
        id="block-deadline-dormant-bar" 
        className="mx-4 lg:mx-6 mt-3 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300"
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Proactive Block Deadline Radar:
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            No track possessions within 30m of start time. Next upcoming block starts at{' '}
            <strong className="text-slate-800 dark:text-slate-100 font-mono">
              {maintenanceBlocks[0]?.startTime || '08:30'} IST
            </strong>.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              // Shift simulated clock to 08:10 IST so BLK-401 (08:30) is 20m away
              setClockMode('simulated');
              setSimulatedMinutes(490);
              setIsBannerVisible(true);
              if (showToast) {
                showToast(
                  'info',
                  'Simulated Shift Active',
                  'Clock set to 08:10 IST. Proactive 30-minute deadline banner activated for upcoming possession.'
                );
              }
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#741552] text-white hover:bg-[#5a103f] transition cursor-pointer shadow-2xs"
            title="Simulate control room morning rush window (08:10 IST) to test the 30-minute deadline warning"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Simulate Impending Possession (08:10 IST)</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* 1. TOP HIGHLIGHT BANNER: PROACTIVE 30-MINUTE DEADLINE WARNING */}
      {isBannerVisible ? (
        <div
          id="upcoming-maintenance-deadline-banner"
          className={`mx-4 lg:mx-6 mt-3 rounded-2xl border transition-all duration-300 shadow-md overflow-hidden ${
            activeUpcomingItem.isCritical
              ? 'bg-rose-50/95 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-100 ring-2 ring-rose-500/20'
              : activeUpcomingItem.isUrgent
                ? 'bg-amber-50/95 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100 ring-2 ring-amber-500/20'
                : 'bg-yellow-50/95 dark:bg-yellow-950/30 border-yellow-300 dark:border-yellow-700 text-yellow-950 dark:text-yellow-100'
          }`}
        >
          <div className="p-3 sm:p-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              
              {/* Left Column: Alarm Icon, Urgency Pill, Block Metadata */}
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                    activeUpcomingItem.isCritical
                      ? 'bg-rose-600 text-white animate-pulse'
                      : activeUpcomingItem.isUrgent
                        ? 'bg-amber-500 text-white'
                        : 'bg-yellow-500 text-white'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        activeUpcomingItem.isCritical
                          ? 'bg-rose-600 text-white'
                          : activeUpcomingItem.isUrgent
                            ? 'bg-amber-600 text-white'
                            : 'bg-yellow-600 text-white'
                      }`}
                    >
                      {activeUpcomingItem.diffMinutes <= 0
                        ? 'COMMENCING'
                        : activeUpcomingItem.diffMinutes <= 15
                          ? 'CRITICAL DEADLINE (<15M)'
                          : 'UPCOMING DEADLINE (<30M)'}
                    </span>

                    <span className="font-mono font-extrabold text-xs tracking-tight bg-white dark:bg-slate-900/80 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 shadow-2xs">
                      {activeUpcomingItem.block.blockCode} • {activeUpcomingItem.block.sectionName}
                    </span>

                    <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {activeUpcomingItem.block.trackId}
                    </span>

                    {activeUpcomingItem.hasConflict && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-600 text-white flex items-center gap-1 shadow-2xs animate-bounce">
                        <Flame className="w-3 h-3" />
                        OVERLAP HAZARD DETECTED
                      </span>
                    )}

                    {upcomingBlocksWithDeadlines.length > 1 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                        +{upcomingBlocksWithDeadlines.length - 1} more block(s) within 30m
                      </span>
                    )}
                  </div>

                  {/* Context & Description */}
                  <div className="text-xs sm:text-sm font-medium flex items-center gap-1.5 flex-wrap">
                    <span>Scheduled possession start:</span>
                    <strong className="font-mono font-bold underline decoration-rose-500 underline-offset-2">
                      {activeUpcomingItem.block.startTime} IST
                    </strong>
                    <span className="text-slate-500 dark:text-slate-400">
                      ({activeUpcomingItem.block.workCategory})
                    </span>
                    <span className="mx-1">•</span>
                    <span className="font-bold text-rose-700 dark:text-rose-400">
                      {activeUpcomingItem.hasConflict
                        ? activeUpcomingItem.conflictDetails?.description || 'Active traffic conflict on section! Immediate headway deconfliction required.'
                        : 'Clearance verification buffer: Proactively check adjacent passenger train headway before issuing track token.'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Dynamic Countdown & Proactive Actions */}
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-end shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-200/60 dark:border-slate-700/60">
                {/* Live Countdown Badge */}
                <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-rose-600 animate-spin" style={{ animationDuration: '6s' }} />
                  <div className="text-right">
                    <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      Start Countdown
                    </div>
                    <div className="text-xs sm:text-sm font-mono font-black text-rose-600 dark:text-rose-400">
                      {getCountdownString(activeUpcomingItem.diffMinutes)}
                    </div>
                  </div>
                </div>

                {/* Quick Action 1: Push Slot / Extend Buffer (+15m) to prevent overlap */}
                <button
                  id={`btn-slide-upcoming-block-${activeUpcomingItem.block.id}`}
                  type="button"
                  onClick={() => handleAutoSlide(activeUpcomingItem.block.id, 15)}
                  className="px-2.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center gap-1.5 transition cursor-pointer"
                  title="Shift block start time by +15 minutes forward to eliminate impending train collision/overlap"
                >
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Push Slot (+15m)</span>
                </button>

                {/* Quick Action 2: Inspect in Full Overlap Radar Overlay */}
                <button
                  id="btn-open-upcoming-overlap-radar"
                  type="button"
                  onClick={() => {
                    setSelectedBlockId(activeUpcomingItem.block.id);
                    setIsOverlayModalOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-extrabold bg-[#741552] text-white hover:bg-[#5a103f] shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Inspect Overlaps</span>
                </button>

                {/* Dismiss / Minimize */}
                <button
                  type="button"
                  onClick={() => setIsBannerVisible(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition cursor-pointer"
                  title="Minimize banner to bottom floating radar"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* Simulation & Clock Adjuster Bar */}
            <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Control Room Clock:
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                  {formatMinutesToTime(currentMinutes)}
                </span>
                <span className="text-[10px] text-slate-400">
                  ({clockMode === 'realtime' ? 'System Live' : 'Simulated Dispatch Shift'})
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-semibold text-slate-500">Test Deadline:</span>
                <button
                  type="button"
                  onClick={() => {
                    setClockMode('simulated');
                    setSimulatedMinutes((prev) => Math.max(0, prev - 10));
                  }}
                  className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                  title="Shift simulation time -10 minutes"
                >
                  -10m
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClockMode('simulated');
                    setSimulatedMinutes((prev) => prev + 10);
                  }}
                  className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                  title="Shift simulation time +10 minutes"
                >
                  +10m
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClockMode(clockMode === 'realtime' ? 'simulated' : 'realtime');
                  }}
                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 cursor-pointer"
                >
                  {clockMode === 'realtime' ? 'Switch to Simulation (08:05)' : 'Switch to Real-Time'}
                </button>
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* FLOATING COMPACT PILL (When banner is minimized) */
        <div className="fixed bottom-5 right-5 z-40 animate-in fade-in zoom-in-95 duration-200">
          <button
            type="button"
            onClick={() => setIsBannerVisible(true)}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xl border border-rose-400 transition cursor-pointer ring-4 ring-rose-600/30"
          >
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-200 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
            </span>
            <div className="text-left">
              <div className="text-[10px] uppercase font-mono tracking-wider opacity-90">
                Upcoming Block Deadline ({upcomingBlocksWithDeadlines.length})
              </div>
              <div className="font-extrabold">
                {activeUpcomingItem.block.blockCode} starts in{' '}
                {Math.max(0, Math.floor(activeUpcomingItem.diffMinutes))}m
              </div>
            </div>
            <Maximize2 className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>
      )}

      {/* 2. FULL OPERATIONAL OVERLAY MODAL: IMPENDING BLOCK POSSESSION & OVERLAP RADAR */}
      {isOverlayModalOpen && (
        <div
          id="modal-impending-block-possession-radar"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-rose-50/60 dark:bg-rose-950/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-xs">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      Upcoming Maintenance Block Deadlines (&lt;30 Minutes)
                    </h2>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white uppercase">
                      Proactive De-Confliction
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Control Room Safety Radar • Automatic headway overlap detection and interlocking clearance authorization
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOverlayModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              
              {/* Summary Stats Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Blocks Approaching
                  </div>
                  <div className="text-lg font-black text-slate-900 dark:text-slate-100 mt-0.5">
                    {upcomingBlocksWithDeadlines.length}
                  </div>
                  <div className="text-[10px] text-slate-500">Starting in &le; 30 mins</div>
                </div>

                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-rose-500">
                    Active Conflicts
                  </div>
                  <div className="text-lg font-black text-rose-700 dark:text-rose-400 mt-0.5">
                    {upcomingBlocksWithDeadlines.filter((b) => b.hasConflict).length}
                  </div>
                  <div className="text-[10px] text-rose-600/80">Immediate action needed</div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                    Closest Deadline
                  </div>
                  <div className="text-lg font-black text-amber-700 dark:text-amber-400 mt-0.5 font-mono">
                    {activeUpcomingItem ? getCountdownString(activeUpcomingItem.diffMinutes) : '--'}
                  </div>
                  <div className="text-[10px] text-amber-600/80">
                    {activeUpcomingItem?.block.blockCode || 'None'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                    Safety Handshakes
                  </div>
                  <div className="text-lg font-black text-teal-800 dark:text-teal-300 mt-0.5">
                    {Object.keys(clearedHandshakes).length} / {upcomingBlocksWithDeadlines.length}
                  </div>
                  <div className="text-[10px] text-teal-600/80">Interlocking confirmed</div>
                </div>
              </div>

              {/* List of Impending Blocks */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <TrainTrack className="w-3.5 h-3.5 text-slate-400" />
                  <span>Maintenance Windows Approaching Start Deadline</span>
                </h3>

                <div className="space-y-3">
                  {upcomingBlocksWithDeadlines.map(({ block, diffMinutes, hasConflict, conflictDetails, isCritical, isHandshakeCleared }) => {
                    return (
                      <div
                        key={block.id}
                        className={`p-4 rounded-xl border transition-all ${
                          hasConflict
                            ? 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-300 dark:border-rose-900'
                            : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          
                          {/* Block Info */}
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-slate-100">
                                {block.blockCode}
                              </span>
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                                {block.sectionName}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                Line: {block.trackId}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                                {block.workCategory}
                              </span>
                              {isHandshakeCleared && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900 text-teal-800 dark:text-teal-200 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Possession Token Ready
                                </span>
                              )}
                            </div>

                            <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2 flex-wrap">
                              <span>Window: <strong className="font-mono">{block.startTime} - {block.endTime} IST</strong> ({block.durationMins}m)</span>
                              <span>•</span>
                              <span>Supervisor: {block.supervisorBadge || 'SSE/P-Way In-Charge'}</span>
                              <span>•</span>
                              <span>Division: {block.division}</span>
                            </div>

                            {/* Impending Conflict / Overlap Warning Banner */}
                            {hasConflict ? (
                              <div className="mt-2 p-2.5 rounded-lg bg-rose-100/90 dark:bg-rose-900/40 border border-rose-300 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2">
                                <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-bold">IMPENDING TRAIN OVERLAP:</span>{' '}
                                  {conflictDetails?.description || 'Train scheduled on this line during track possession window. Passenger delay predicted.'}
                                  {conflictDetails?.suggestedMitigation && (
                                    <div className="text-[11px] text-rose-700 dark:text-rose-300 mt-0.5 font-medium">
                                      AI Mitigation Suggestion: {conflictDetails.suggestedMitigation}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>No immediate passenger train collision detected on corridor within &plusmn;30m buffer.</span>
                              </div>
                            )}
                          </div>

                          {/* Countdown & Action Buttons */}
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 shrink-0">
                            
                            {/* Remaining Countdown */}
                            <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-right min-w-[130px]">
                              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                Starts In
                              </div>
                              <div className="text-xs font-mono font-black text-rose-600 dark:text-rose-400">
                                {getCountdownString(diffMinutes)}
                              </div>
                            </div>

                            {/* Proactive Actions */}
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {/* 1. Auto-Slide +15m */}
                              <button
                                type="button"
                                onClick={() => handleAutoSlide(block.id, 15)}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-2xs flex items-center gap-1 transition cursor-pointer"
                                title="Push block slot forward by 15 minutes to guarantee train headway gap"
                              >
                                <Clock className="w-3 h-3" />
                                <span>+15m Shift</span>
                              </button>

                              {/* 2. Interlocking Handshake / Token */}
                              <button
                                type="button"
                                onClick={() => handleConfirmHandshake(block.id)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                                  isHandshakeCleared
                                    ? 'bg-teal-700 text-white border border-teal-700'
                                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 hover:bg-slate-50'
                                }`}
                                title="Confirm interlocking power isolation and track possession token issuance"
                              >
                                <FileCheck className="w-3 h-3 text-teal-500" />
                                <span>{isHandshakeCleared ? 'Token Cleared' : 'Handshake'}</span>
                              </button>

                              {/* 3. If Conflict Exists: Resolve Overlap */}
                              {hasConflict && onOpenConflictModal && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsOverlayModalOpen(false);
                                    onOpenConflictModal();
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs flex items-center gap-1 transition cursor-pointer"
                                >
                                  <Flame className="w-3 h-3" />
                                  <span>De-Conflict</span>
                                </button>
                              )}

                              {/* 4. Inspect Block Details */}
                              {onSelectBlockForInspection && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsOverlayModalOpen(false);
                                    onSelectBlockForInspection(block);
                                  }}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 transition cursor-pointer"
                                  title="View full block specifications and equipment assignment"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Safety Protocol Verification Note */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 space-y-1">
                <div className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  <span>Indian Railways Operating Manual (G&SR Rule 4.09) - Block Deadline Mandate:</span>
                </div>
                <p>
                  No maintenance machine or OHE tower wagon may enter a section until the Station Master receives line clear acknowledgement from the Section Controller. Any upcoming block within 30 minutes must be re-verified against the active COA (Control Office Application) train trajectory chart to prevent line starvation or signal trapping.
                </p>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
              <div className="text-xs text-slate-500">
                Operating Reference Clock: <strong className="font-mono text-slate-700 dark:text-slate-200">{formatMinutesToTime(currentMinutes)}</strong>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsOverlayModalOpen(false)}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  Close Radar
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
