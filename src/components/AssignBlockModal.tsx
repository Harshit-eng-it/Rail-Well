import React, { useState, useEffect } from 'react';
import { 
  X, 
  UserCheck, 
  Wrench, 
  Radio, 
  Check, 
  Sparkles,
  Users
} from 'lucide-react';
import { MaintenanceBlock } from '../types';

interface AssignBlockModalProps {
  isOpen: boolean;
  block: MaintenanceBlock | null;
  onClose: () => void;
  onSaveAssign: (blockId: string, assignedCrew: string, equipmentAssigned: string) => void;
}

const CREW_PRESETS = [
  'SSE/P-Way Gang #12 (Track)',
  'SSE/Signal & Telecom Gang #03',
  'OHE Traction Crew Depo #4',
  'Ultrasonic Testing Team IR-88',
  'Bridge & Turnout Renewal Unit #7'
];

const EQUIPMENT_PRESETS = [
  'CSM Tamping Machine 09-3X',
  'OHE Tower Wagon (4-Wheeler)',
  'Ballast Regulator BRM-800',
  'Rail Ultrasonic Flaw Detector (USFD)',
  'Standard Track Lifting Jack & Gauges'
];

export const AssignBlockModal: React.FC<AssignBlockModalProps> = ({
  isOpen,
  block,
  onClose,
  onSaveAssign
}) => {
  const [crew, setCrew] = useState('');
  const [equipment, setEquipment] = useState('');

  useEffect(() => {
    if (block) {
      setCrew(block.assignedCrew || block.supervisorBadge || 'SSE/P-Way Gang #12 (Track)');
      setEquipment(block.equipmentAssigned || 'CSM Tamping Machine 09-3X');
    }
  }, [block]);

  if (!isOpen || !block) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!crew.trim()) return;
    onSaveAssign(block.id, crew.trim(), equipment.trim());
    onClose();
  };

  return (
    <div 
      id="modal-assign-block-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        id="modal-assign-block-container"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#741552]/10 text-[#741552] border border-[#741552]/20">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0f172a]">
                Assign Crew & Equipment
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Crew / Supervisor Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0f172a] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>Supervisor / Maintenance Gang</span>
            </label>
            <input
              id="input-assign-crew"
              type="text"
              value={crew}
              onChange={(e) => setCrew(e.target.value)}
              placeholder="e.g. SSE/P-Way Gang #12"
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-[#0f172a] focus:ring-2 focus:ring-[#741552] focus:outline-hidden"
              required
            />
            
            {/* Quick Crew Suggestions */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {CREW_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCrew(preset)}
                  className={`text-[10px] px-2 py-0.5 rounded-md border font-medium transition ${
                    crew === preset
                      ? 'bg-[#741552]/10 text-[#741552] border-[#741552]/30 font-bold'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Equipment Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0f172a] flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-slate-500" />
              <span>Assigned Machine / Engineering Machinery</span>
            </label>
            <input
              id="input-assign-equipment"
              type="text"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              placeholder="e.g. CSM Tamping Machine 09-3X"
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-[#0f172a] focus:ring-2 focus:ring-[#741552] focus:outline-hidden"
            />
            
            {/* Quick Equipment Suggestions */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {EQUIPMENT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setEquipment(preset)}
                  className={`text-[10px] px-2 py-0.5 rounded-md border font-medium transition ${
                    equipment === preset
                      ? 'bg-[#741552]/10 text-[#741552] border-[#741552]/30 font-bold'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Time Slot Confirmation notice */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 flex items-center justify-between font-mono">
            <span>Slot: {block.startTime} - {block.endTime} IST</span>
            <span className="text-[#741552] font-bold">{block.trackId}</span>
          </div>

          {/* Footer Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              id="btn-submit-assign-block"
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[#741552] hover:bg-[#5d1041] text-white font-bold text-xs shadow-2xs transition flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save Assignment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
