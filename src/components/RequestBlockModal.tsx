import React, { useState } from 'react';
import { 
  X, 
  Clock, 
  MapPin, 
  Layers, 
  Check, 
  Send,
  Calendar,
  AlertTriangle,
  GitCommit
} from 'lucide-react';
import { ScheduleCardItem } from '../types';

interface RequestBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitRequest: (blockData: {
    sectionName: string;
    corridor: string;
    timeSlot: string;
    trackId: string;
    workCategory: string;
    priorityScore: number;
    supervisor: string;
  }) => void;
}

export const RequestBlockModal: React.FC<RequestBlockModalProps> = ({
  isOpen,
  onClose,
  onSubmitRequest
}) => {
  if (!isOpen) return null;

  const [sectionName, setSectionName] = useState<string>('Delhi - Agra');
  const [trackId, setTrackId] = useState<string>('UP Main Line (Track 1)');
  const [workCategory, setWorkCategory] = useState<string>('Track Tamping & High-Speed Alignment');
  const [startTime, setStartTime] = useState<string>('10:00');
  const [endTime, setEndTime] = useState<string>('12:00');
  const [supervisor, setSupervisor] = useState<string>('SSE/P-Way/Inspection Team (Badge IR-892)');

  const sectionsList = [
    { name: 'Delhi - Agra', corridor: 'Northern Trunk Main Line' },
    { name: 'Ambala - Ludhiana', corridor: 'Sirhind - Khanna High Density Section' },
    { name: 'Kanpur - Prayagraj', corridor: 'Fatehpur - Subedarganj Automatic Signalling Line' },
    { name: 'Ghaziabad - Moradabad', corridor: 'Hapur - Amroha Semi-Fast Route' },
    { name: 'Mumbai - Surat', corridor: 'Western Railway High Speed Coastal Corridor' },
    { name: 'Howrah - Asansol', corridor: 'Burdwan - Raniganj Coal Freight Chord' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sel = sectionsList.find(s => s.name === sectionName) || sectionsList[0];
    
    onSubmitRequest({
      sectionName: sel.name,
      corridor: sel.corridor,
      timeSlot: `${startTime} - ${endTime} IST`,
      trackId,
      workCategory,
      priorityScore: 92,
      supervisor
    });

    onClose();
  };

  return (
    <div 
      id="modal-request-block-overlay"
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div 
        id="modal-request-block-container"
        className="bg-white rounded-xl border border-[#DCE1DB] shadow-lg max-w-lg w-full overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 border-b border-[#DCE1DB] flex items-center justify-between bg-[#f8fafc]">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-[#206960]/10 text-[#206960]">
              <Calendar className="w-4 h-4 text-[#206960]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0f172a]">
                Request Track Maintenance Block
              </h3>
              <p className="text-xs text-slate-500">
                Submit corridor possession for AI slot optimization & COA approval
              </p>
            </div>
          </div>

          <button
            id="btn-close-modal-request-block"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {/* Section Selector */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#0f172a]">Corridor Train Section</label>
            <select
              value={sectionName}
              onChange={(e) => setSectionName(e.target.value)}
              className="w-full bg-[#f8fafc] border border-[#DCE1DB] text-xs font-semibold text-[#0f172a] px-3 py-2 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#206960]"
            >
              {sectionsList.map((sec) => (
                <option key={sec.name} value={sec.name}>
                  {sec.name} ({sec.corridor})
                </option>
              ))}
            </select>
          </div>

          {/* Track ID & Work Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-bold text-[#0f172a]">Track ID</label>
              <select
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                className="w-full bg-[#f8fafc] border border-[#DCE1DB] text-xs font-semibold text-[#0f172a] px-3 py-2 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#206960]"
              >
                <option value="UP Main Line (Track 1)">UP Main Line (Track 1)</option>
                <option value="DN Main Line (Track 2)">DN Main Line (Track 2)</option>
                <option value="3rd Line Chord">3rd Line Chord</option>
                <option value="Single Fast Line">Single Fast Line</option>
                <option value="UP Through Line">UP Through Line</option>
                <option value="DN Freight Bypass Line">DN Freight Bypass Line</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-[#0f172a]">Work Category</label>
              <select
                value={workCategory}
                onChange={(e) => setWorkCategory(e.target.value)}
                className="w-full bg-[#f8fafc] border border-[#DCE1DB] text-xs font-semibold text-[#0f172a] px-3 py-2 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#206960]"
              >
                <option value="Track Tamping & High-Speed Alignment">Track Tamping & Alignment</option>
                <option value="Overhead Catenary (OHE) Wire Renewal">Overhead Catenary (OHE)</option>
                <option value="Signal & Electronic Interlocking (EI)">Signal & Interlocking (S&T)</option>
                <option value="Ultrasonic Rail Flaw Detection (USFD)">Ultrasonic Flaw Detection</option>
                <option value="Bridge & Turnout Renewal">Bridge & Turnout Renewal</option>
              </select>
            </div>
          </div>

          {/* Time Slot */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-bold text-[#0f172a]">Start Time (IST)</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-[#f8fafc] border border-[#DCE1DB] text-xs font-mono font-bold text-[#0f172a] px-3 py-2 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#206960]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-[#0f172a]">End Time (IST)</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-[#f8fafc] border border-[#DCE1DB] text-xs font-mono font-bold text-[#0f172a] px-3 py-2 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#206960]"
              />
            </div>
          </div>

          {/* Supervisor Information */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#0f172a]">Supervisor / In-Charge Badge</label>
            <input
              type="text"
              value={supervisor}
              onChange={(e) => setSupervisor(e.target.value)}
              className="w-full bg-[#f8fafc] border border-[#DCE1DB] text-xs text-[#0f172a] px-3 py-2 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#206960]"
            />
          </div>

          {/* AI De-confliction Note */}
          <div className="p-3 rounded-lg bg-[#741552]/5 border border-[#741552]/20 text-[11px] text-slate-600 leading-snug">
            <span className="font-bold text-[#741552]">AI Pre-validation:</span> This requested window will be cross-checked against Indian Railways live timetables (Vande Bharat, Rajdhani, Shatabdi) to ensure zero speed restriction delay.
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#DCE1DB]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-[#DCE1DB] text-slate-600 hover:bg-slate-50 font-semibold text-xs transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-submit-request-block"
              className="px-4 py-2 rounded-lg bg-[#206960] hover:bg-[#174d46] text-white font-bold text-xs shadow-2xs transition active:scale-98 flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit for AI Approval</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
