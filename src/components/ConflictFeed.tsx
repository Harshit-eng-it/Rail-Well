import React, { useState } from 'react';
import { 
  AlertCircle, 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Bell,
  Cpu,
  Check,
  Radio
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ConflictAlert, SystemNotification } from '../types';

interface ConflictFeedProps {
  conflicts: ConflictAlert[];
  notifications: SystemNotification[];
  onResolveConflict: (conflictId: string) => void;
  onDismissNotification?: (notifId: string) => void;
  onSelectConflict?: (location: string) => void;
}

export const ConflictFeed: React.FC<ConflictFeedProps> = ({
  conflicts,
  notifications,
  onResolveConflict,
  onDismissNotification,
  onSelectConflict
}) => {
  const [feedFilter, setFeedFilter] = useState<'ALL' | 'ALERTS' | 'WARNINGS' | 'AI' | 'RESOLVED'>('ALL');

  const unresolvedConflicts = conflicts.filter(c => !c.resolved);

  const displayedConflicts = conflicts.filter(c => {
    if (feedFilter === 'ALL') return true;
    if (feedFilter === 'ALERTS') return !c.resolved;
    if (feedFilter === 'RESOLVED') return c.resolved;
    return false;
  });

  const filteredNotifs = notifications.filter(n => {
    if (feedFilter === 'RESOLVED') return false; // Hide system warnings when inspecting resolved alerts
    if (feedFilter === 'ALL') return true;
    if (feedFilter === 'ALERTS') return n.type === 'ALERT';
    if (feedFilter === 'WARNINGS') return n.type === 'WARNING';
    if (feedFilter === 'AI') return n.type === 'AI_EVENT';
    return true;
  });

  return (
    <div 
      id="bottom-section-right-live-feed-panel" 
      className="bg-[#ffffff] rounded-xl border border-[#DCE1DB] shadow-xs flex flex-col h-full overflow-hidden"
    >
      {/* Header Bar */}
      <div className="p-4 border-b border-[#DCE1DB] bg-[#ffffff] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-[#741552]/10 text-[#741552] border border-[#741552]/20">
            <Bell className="w-4 h-4 text-[#741552]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0f172a] flex items-center gap-2">
              Live Feed & Conflict Alerts
              {unresolvedConflicts.length > 0 && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#741552] text-white font-bold animate-pulse">
                  {unresolvedConflicts.length} Alert
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 font-normal">
              Continuous headway monitoring and automated event stream
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg text-[11px] font-semibold">
          <button
            id="btn-feed-filter-all"
            onClick={() => setFeedFilter('ALL')}
            className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
              feedFilter === 'ALL'
                ? 'bg-white text-[#741552] shadow-2xs border border-slate-200 font-bold'
                : 'text-slate-600 hover:text-[#741552]'
            }`}
          >
            All
          </button>
          <button
            id="btn-feed-filter-alerts"
            onClick={() => setFeedFilter('ALERTS')}
            className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
              feedFilter === 'ALERTS'
                ? 'bg-white text-[#741552] shadow-2xs border border-slate-200 font-bold'
                : 'text-slate-600 hover:text-[#741552]'
            }`}
          >
            Alerts
          </button>
          <button
            id="btn-feed-filter-warnings"
            onClick={() => setFeedFilter('WARNINGS')}
            className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
              feedFilter === 'WARNINGS'
                ? 'bg-white text-[#d97706] shadow-2xs border border-slate-200 font-bold'
                : 'text-slate-600 hover:text-[#d97706]'
            }`}
          >
            Warnings
          </button>
          <button
            id="btn-feed-filter-ai"
            onClick={() => setFeedFilter('AI')}
            className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
              feedFilter === 'AI'
                ? 'bg-white text-[#206960] shadow-2xs border border-slate-200 font-bold'
                : 'text-slate-600 hover:text-[#206960]'
            }`}
          >
            AI
          </button>
        </div>
      </div>

      {/* Feed Content Area */}
      <div className="p-4 space-y-3.5 overflow-y-auto grow">
        
        {/* 1. Schedule Alert Conflict Cards (Red/Wine Pompadour #741552 & Genoa #206960) */}
        {(feedFilter === 'ALL' || feedFilter === 'ALERTS') && displayedConflicts.length > 0 && (
          <div className="space-y-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span className="flex items-center gap-1 text-[#741552]">
                <AlertCircle className="w-3.5 h-3.5 text-[#741552]" />
                Schedule Conflicts & Resolutions
              </span>
              <span className="font-mono text-xs text-[#741552] font-bold">
                {unresolvedConflicts.length} Active / {displayedConflicts.length - unresolvedConflicts.length} Solved
              </span>
            </div>

            <AnimatePresence mode="popLayout">
              {displayedConflicts.map((alert) => {
                const isResolved = alert.resolved;
                const activeColor = '#741552'; // Pompadour
                const resolvedColor = '#206960'; // Genoa
                const conflictType = alert.conflict_type || (
                  alert.severity === 'CRITICAL'
                    ? 'Direct Overlap'
                    : alert.severity === 'WARNING'
                      ? 'Headway Violation'
                      : 'Cascading Delay'
                );
                const blockRef = alert.block_id || alert.blockId;
                const reasonText = alert.plain_english_reason || alert.description;
                const fixText = alert.recommended_fix || alert.suggestedMitigation;
                const overlapMins = alert.overlap_minutes;
                const delayImpact = alert.delay_impact_minutes;
                const entities = alert.involved_entities && alert.involved_entities.length > 0
                  ? alert.involved_entities
                  : [blockRef, `Train #${alert.trainNumber} (${alert.trainName})`];

                return (
                  <motion.div
                    key={alert.id}
                    id={`conflict-card-${alert.id.toLowerCase()}`}
                    layout
                    initial={{ opacity: 0, y: -20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, y: -12, transition: { duration: 0.25 } }}
                    transition={{
                      type: 'spring',
                      stiffness: 450,
                      damping: 30,
                      mass: 0.8
                    }}
                    className={`p-3.5 rounded-xl bg-white border ${
                      isResolved ? 'border-[#206960]/30 shadow-2xs' : 'border-[#741552]/40 shadow-xs'
                    } space-y-2.5 relative overflow-hidden`}
                  >
                    <div 
                      className="absolute top-0 left-0 bottom-0 w-1" 
                      style={{ backgroundColor: isResolved ? resolvedColor : activeColor }}
                    />

                    {/* Top: Conflict Type Badge, Block ID & Time Window */}
                    <div className="flex items-start justify-between gap-2 pl-1.5 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span 
                          className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase font-mono text-white"
                          style={{ backgroundColor: isResolved ? resolvedColor : activeColor }}
                        >
                          {isResolved ? `Resolved • ${conflictType}` : conflictType}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {blockRef}
                        </span>
                        {typeof overlapMins === 'number' && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#dc2626]/10 text-[#dc2626] border border-[#dc2626]/20">
                            {overlapMins}m overlap
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 font-semibold">
                        {alert.timeWindow}
                      </span>
                    </div>

                    {/* Section & Involved Entities */}
                    <div className="pl-1.5 space-y-1.5">
                      <div className="text-xs font-bold text-[#0f172a]">
                        {alert.location}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {entities.map((entity, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-200 text-[10px] font-medium"
                          >
                            {entity}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Plain-English Reason */}
                    <p className="text-xs text-slate-700 leading-snug pl-1.5 font-normal">
                      {reasonText}
                    </p>

                    {/* Recommended Resolution & Impact */}
                    <div 
                      className={`p-2.5 rounded-lg border space-y-1 ml-1.5 ${
                        isResolved ? 'bg-emerald-50/10 border-[#206960]/20' : 'bg-[#EDE8EB]/40 border-[#741552]/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div 
                          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider"
                          style={{ color: isResolved ? resolvedColor : '#741552' }}
                        >
                          <Sparkles className="w-3 h-3" />
                          {isResolved ? 'Resolution Applied' : 'Recommended Resolution'}
                        </div>
                        {typeof delayImpact === 'number' && (
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/80 border border-slate-200 text-slate-700">
                            {isResolved ? `Saved ~${delayImpact}m delay` : `Delay risk: +${delayImpact}m`}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-700 leading-relaxed font-normal">
                        {fixText}
                      </p>
                    </div>

                    {/* Action Button or Success Badge */}
                    <div className="flex items-center justify-between pt-1 pr-0.5">
                      <button
                        onClick={() => onSelectConflict?.(alert.location)}
                        className="text-[11px] font-bold text-slate-500 hover:text-[#741552] flex items-center gap-1 bg-slate-50 border border-slate-200 px-2 py-1 rounded-md transition cursor-pointer hover:bg-slate-100"
                        title="Zoom to conflict area on Map"
                      >
                        <Radio className="w-3.5 h-3.5 animate-pulse text-rose-500" />
                        <span>Jump to Map</span>
                      </button>

                      {isResolved ? (
                        <div className="flex items-center gap-1.5 text-xs text-[#206960] font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#206960]" />
                          <span>Autonomously Resolved</span>
                        </div>
                      ) : (
                        <button
                          id={`btn-auto-mitigate-${alert.id}`}
                          onClick={() => onResolveConflict(alert.id)}
                          className="px-3 py-1 rounded-lg text-white font-bold text-xs shadow-2xs transition active:scale-98 flex items-center gap-1.5 cursor-pointer hover:scale-102"
                          style={{ backgroundColor: activeColor }}
                        >
                          <Sparkles className="w-3 h-3 text-white" />
                          <span>Apply Fix</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* 2. System Notifications List */}
        <div className="space-y-2.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>System Notifications & Audit Stream</span>
            <span className="font-mono text-[10px] text-slate-400">{filteredNotifs.length} items</span>
          </div>

          {filteredNotifs.length === 0 ? (
            <div className="p-4 text-center text-slate-400 text-xs font-normal">
              No notifications matching this filter.
            </div>
          ) : (
            <AnimatePresence initial={false} mode="popLayout">
              {filteredNotifs.map((notif, index) => {
                const isAlert = notif.type === 'ALERT';
                const isWarning = notif.type === 'WARNING';
                const isAi = notif.type === 'AI_EVENT';
                const isApproved = notif.type === 'APPROVED';

                // Determine border accent color based on notification type for immediate visual scanning
                const borderAccent = isAlert 
                  ? 'border-l-4 border-l-[#741552]' 
                  : isWarning 
                  ? 'border-l-4 border-l-[#d97706]' 
                  : isAi 
                  ? 'border-l-4 border-l-[#206960]' 
                  : 'border-l-4 border-l-[#206960]';

                const isTopItem = index === 0;

                return (
                  <motion.div
                    key={notif.id}
                    id={`notif-card-${notif.id.toLowerCase()}`}
                    layout="position"
                    initial={{ opacity: 0, y: -22, scale: 0.94, filter: 'blur(3px)' }}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.92, y: -10, transition: { duration: 0.2 } }}
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 30,
                      mass: 0.75
                    }}
                    className={`p-3 rounded-lg bg-white border border-[#DCE1DB] ${borderAccent} hover:border-[#DCE1DB]/80 transition-colors space-y-1.5 relative group overflow-hidden shadow-2xs`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isAlert && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#741552]/10 text-[#741552] border border-[#741552]/20 shrink-0">
                            <AlertCircle className="w-3 h-3 text-[#741552]" />
                            Alert
                          </span>
                        )}
                        {isWarning && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#d97706]/10 text-[#d97706] border border-[#d97706]/20 shrink-0">
                            <AlertTriangle className="w-3 h-3 text-[#d97706]" />
                            Warning
                          </span>
                        )}
                        {isAi && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#206960]/10 text-[#206960] border border-[#206960]/20 shrink-0">
                            <Sparkles className="w-3 h-3 text-[#206960]" />
                            AI Highlight
                          </span>
                        )}
                        {isApproved && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#206960]/10 text-[#206960] border border-[#206960]/20 shrink-0">
                            <CheckCircle2 className="w-3 h-3 text-[#206960]" />
                            Approved
                          </span>
                        )}
                        <h4 className="text-xs font-bold text-[#0f172a] truncate">
                          {notif.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isTopItem && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                            </span>
                            Live
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-slate-400 font-semibold">
                          {notif.timestamp}
                        </span>
                        {onDismissNotification && (
                          <button
                            onClick={() => onDismissNotification(notif.id)}
                            className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition opacity-0 group-hover:opacity-100"
                            title="Dismiss notification"
                          >
                            <span className="text-xs">&times;</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-snug font-normal pl-0.5">
                      {notif.description}
                    </p>

                    {notif.section && (
                      <div className="text-[10px] text-slate-500 font-medium pt-0.5 pl-0.5 flex items-center gap-1">
                        <span className="text-slate-400">Section:</span> 
                        <span className="font-semibold text-slate-700">{notif.section}</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

      </div>

      {/* Footer System Status */}
      <div className="p-3 bg-[#f8fafc] border-t border-[#DCE1DB] flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#206960]"></span>
          COA Real-Time Dispatch Link Active
        </span>
        <span className="font-mono text-[10px] text-slate-400">Heartbeat 100%</span>
      </div>
    </div>
  );
};
