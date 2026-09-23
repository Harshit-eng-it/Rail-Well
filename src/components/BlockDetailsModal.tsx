import React from 'react';
import { 
  X, 
  FileText, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  UserCheck, 
  Flag, 
  Sparkles,
  Layers,
  Wrench,
  Check
} from 'lucide-react';
import { MaintenanceBlock } from '../types';

interface BlockDetailsModalProps {
  isOpen: boolean;
  block: MaintenanceBlock | null;
  onClose: () => void;
  onApprove: (id: string) => void;
  onOpenAssign: (block: MaintenanceBlock) => void;
  onOpenFlag: (block: MaintenanceBlock) => void;
  onAiOptimize?: (id: string) => void;
}

export const BlockDetailsModal: React.FC<BlockDetailsModalProps> = ({
  isOpen,
  block,
  onClose,
  onApprove,
  onOpenAssign,
  onOpenFlag,
  onAiOptimize
}) => {
  if (!isOpen || !block) return null;

  const isApproved = block.status === 'SCHEDULED' || block.coaSynced;

  return (
    <div 
      id="modal-block-details-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        id="modal-block-details-container"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-start justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#206960]/10 text-[#206960] border border-[#206960]/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-black text-[#0f172a]">
                  {block.blockCode}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-700 font-mono">
                  {block.trackId}
                </span>
                {block.flagged && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#dc2626]/10 text-[#dc2626] border border-[#dc2626]/20">
                    <Flag className="w-2.5 h-2.5 fill-[#dc2626]" />
                    Flagged
                  </span>
                )}
                {isApproved ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#206960]/10 text-[#206960] border border-[#206960]/20">
                    <CheckCircle2 className="w-3 h-3" />
                    COA Synced
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#d97706]/10 text-[#d97706] border border-[#d97706]/20">
                    Pending Sign-Off
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-800 mt-0.5">
                {block.sectionName}
              </h3>
            </div>
          </div>
          <button
            id="btn-close-block-details"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-4 overflow-y-auto">
          
          {/* Flagged Alert Banner if active */}
          {block.flagged && (
            <div className="p-3 rounded-xl bg-[#dc2626]/10 border border-[#dc2626]/20 flex items-start gap-2.5 text-xs text-[#dc2626]">
              <Flag className="w-4 h-4 text-[#dc2626] shrink-0 mt-0.5 fill-[#dc2626]" />
              <div>
                <span className="font-bold block">Operational Inspection Flag Active</span>
                <p className="text-[11px] text-slate-700 mt-0.5">
                  {block.flagReason || 'Requires Chief Section Controller review prior to track handover.'}
                </p>
              </div>
            </div>
          )}

          {/* Primary Parameters Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Time Window
              </span>
              <div className="font-mono text-xs font-bold text-[#0f172a] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{block.startTime} - {block.endTime}</span>
              </div>
              <span className="text-[10px] text-slate-500 block">
                {block.durationMins} minutes allocated
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                AI Priority Score
              </span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-base font-black text-[#741552]">
                  {block.priorityScore}
                </span>
                <span className="text-[10px] text-[#741552] font-bold bg-[#741552]/10 px-1.5 py-0.5 rounded">
                  High Safe
                </span>
              </div>
              <span className="text-[10px] text-slate-500 block">Optimal Headway</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Track Kilometer Span
              </span>
              <div className="font-mono text-xs font-bold text-[#0f172a]">
                KM {block.startKm} — KM {block.endKm}
              </div>
              <span className="text-[10px] text-slate-500 block">
                Stations: {block.fromStationCode} to {block.toStationCode}
              </span>
            </div>
          </div>

          {/* Operational Details */}
          <div className="p-3.5 rounded-xl border border-slate-200 space-y-2.5">
            <div className="text-xs font-bold text-[#0f172a] flex items-center gap-2">
              <Wrench className="w-3.5 h-3.5 text-slate-500" />
              <span>Work Category & Engineering Execution</span>
            </div>
            <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="font-semibold text-slate-900 block">{block.workCategory}</span>
              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                {block.riskDescription || 'Scheduled track possession slot verified against sectional train charts with automatic signal protection.'}
              </p>
            </div>
          </div>

          {/* Assigned Crew & Equipment */}
          <div className="p-3.5 rounded-xl border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-[#0f172a] flex items-center gap-2">
                <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                <span>Personnel & Equipment Allocation</span>
              </div>
              <button
                onClick={() => onOpenAssign(block)}
                className="text-[11px] font-bold text-[#741552] hover:underline"
              >
                {block.assignedCrew || block.supervisorBadge ? 'Change' : '+ Assign'}
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block font-semibold">Supervisor / Gang</span>
                <span className="font-bold text-slate-800">
                  {block.assignedCrew || block.supervisorBadge || 'Unassigned (Awaiting Gang Sign-Off)'}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block font-semibold">Machine / Equipment</span>
                <span className="font-bold text-slate-800">
                  {block.equipmentAssigned || 'Standard P-Way Toolkit & Trolley'}
                </span>
              </div>
            </div>
          </div>

          {/* COA Interlocking Note */}
          <div className="p-3 rounded-xl bg-[#206960]/5 border border-[#206960]/20 flex items-start gap-2.5 text-xs text-slate-700">
            <ShieldCheck className="w-4 h-4 text-[#206960] shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <strong className="text-[#0f172a]">Indian Railways COA Integration:</strong> Approval of this block automatically marks signal locks and generates caution order notifications for sectional passenger trains.
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              id="btn-details-flag-block"
              onClick={() => onOpenFlag(block)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 border ${
                block.flagged
                  ? 'bg-[#dc2626]/10 text-[#dc2626] border-[#dc2626]/30 hover:bg-[#dc2626]/20'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Flag className={`w-3.5 h-3.5 ${block.flagged ? 'fill-[#dc2626]' : 'text-slate-500'}`} />
              <span>{block.flagged ? 'Modify Flag' : 'Flag Block'}</span>
            </button>

            <button
              id="btn-details-assign-crew"
              onClick={() => onOpenAssign(block)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold transition flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#741552]" />
              <span>Assign Crew</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200/70 transition"
            >
              Close
            </button>
            {!isApproved && onAiOptimize && (
              <button
                id="btn-details-ai-optimize"
                onClick={() => {
                  onAiOptimize(block.id);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold text-xs shadow-2xs transition flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Optimize Window</span>
              </button>
            )}
            {!isApproved && (
              <button
                id="btn-details-approve-block"
                onClick={() => {
                  onApprove(block.id);
                  onClose();
                }}
                className="px-4 py-1.5 rounded-lg bg-[#206960] hover:bg-[#174d46] text-white font-bold text-xs shadow-2xs transition flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Approve & Sync COA</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
