import React, { useState, useEffect } from 'react';
import { 
  X, 
  Flag, 
  AlertTriangle, 
  Check, 
  Trash2 
} from 'lucide-react';
import { MaintenanceBlock } from '../types';

interface FlagBlockModalProps {
  isOpen: boolean;
  block: MaintenanceBlock | null;
  onClose: () => void;
  onSaveFlag: (blockId: string, flagged: boolean, reason?: string) => void;
}

const REASON_PRESETS = [
  'Urgent track inspection required prior to possession',
  'High freight traffic volume / rake congestion expected',
  'Signal & telecommunication point testing conflict',
  'Overhead Catenary (OHE) voltage isolation verification needed',
  'Weather advisory / monsoon heavy rain alert'
];

export const FlagBlockModal: React.FC<FlagBlockModalProps> = ({
  isOpen,
  block,
  onClose,
  onSaveFlag
}) => {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (block) {
      setReason(block.flagReason || 'Urgent track inspection required prior to possession');
    }
  }, [block]);

  if (!isOpen || !block) return null;

  const handleApplyFlag = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveFlag(block.id, true, reason.trim());
    onClose();
  };

  const handleRemoveFlag = () => {
    onSaveFlag(block.id, false, undefined);
    onClose();
  };

  return (
    <div 
      id="modal-flag-block-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        id="modal-flag-block-container"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#dc2626]/10 text-[#dc2626] border border-[#dc2626]/20">
              <Flag className="w-5 h-5 fill-[#dc2626]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0f172a]">
                {block.flagged ? 'Modify Operational Flag' : 'Flag Maintenance Block'}
              </h3>
              <p className="text-xs text-slate-500">
                Block <span className="font-mono font-bold text-slate-700">{block.blockCode}</span> • {block.sectionName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleApplyFlag} className="p-5 space-y-4">
          <div className="text-xs text-slate-600 leading-relaxed">
            Flagging marks this maintenance possession with high-priority controller attention, requiring confirmation before safety interlocking approval.
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0f172a] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#d97706]" />
              <span>Flag Reason / Operational Note</span>
            </label>
            <textarea
              id="input-flag-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide reason for flagging this block..."
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-lg p-2.5 text-xs text-[#0f172a] focus:ring-2 focus:ring-[#dc2626] focus:outline-hidden"
              required
            />

            {/* Presets */}
            <div className="space-y-1 pt-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Common Flag Reasons:
              </span>
              <div className="space-y-1">
                {REASON_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setReason(preset)}
                    className={`w-full text-left text-[11px] p-2 rounded-lg border transition ${
                      reason === preset
                        ? 'bg-[#dc2626]/10 text-[#dc2626] border-[#dc2626]/30 font-semibold'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    • {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            {block.flagged ? (
              <button
                id="btn-remove-flag"
                type="button"
                onClick={handleRemoveFlag}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-[#dc2626] hover:bg-[#dc2626]/10 transition flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Flag</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                id="btn-submit-flag-block"
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold text-xs shadow-2xs transition flex items-center gap-1.5"
              >
                <Flag className="w-3.5 h-3.5 fill-white" />
                <span>{block.flagged ? 'Update Flag' : 'Apply Flag'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
