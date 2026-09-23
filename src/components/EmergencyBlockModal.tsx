import React, { useState } from 'react';
import { 
  AlertOctagon, 
  X, 
  Clock, 
  MapPin, 
  Cpu, 
  Layers, 
  ShieldAlert, 
  Check, 
  Send
} from 'lucide-react';
import { MaintenanceBlock, TrackType, WorkCategory } from '../types';
import { STATIONS } from '../data/mockData';

interface EmergencyBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitEmergencyBlock: (block: Partial<MaintenanceBlock>) => void;
}

export const EmergencyBlockModal: React.FC<EmergencyBlockModalProps> = ({
  isOpen,
  onClose,
  onSubmitEmergencyBlock
}) => {
  if (!isOpen) return null;

  const [trackId, setTrackId] = useState<TrackType>('UP Main Line');
  const [sectionCode, setSectionCode] = useState<string>('GZB-ALJN');
  const [durationMins, setDurationMins] = useState<number>(60);
  const [startTime, setStartTime] = useState<string>('07:30');
  const [hazardReason, setHazardReason] = useState<string>('Emergency Rail Weld Fracture detected by ultrasonic flaw inspection wagon. Urgent clamping and fishplating required.');
  const [workCategory, setWorkCategory] = useState<WorkCategory>('Track Maintenance & Tamping');

  const sectionOptions = [
    { id: 'NDLS-GZB', label: 'NDLS → GZB (MP 0.0 - 25.0)', from: 'NDLS', to: 'GZB', startKm: 0, endKm: 25 },
    { id: 'GZB-ALJN', label: 'GZB → ALJN (MP 25.0 - 126.0)', from: 'GZB', to: 'ALJN', startKm: 25, endKm: 126 },
    { id: 'ALJN-TDL', label: 'ALJN → TDL (MP 126.0 - 204.0)', from: 'ALJN', to: 'TDL', startKm: 126, endKm: 204 },
    { id: 'TDL-CNB', label: 'TDL → CNB (MP 204.0 - 435.0)', from: 'TDL', to: 'CNB', startKm: 204, endKm: 435 }
  ];

  // Calculate End Time
  const calculateEndTime = (start: string, duration: number): string => {
    const [h, m] = start.split(':').map(Number);
    const totalMin = h * 60 + m + duration;
    const endH = Math.floor(totalMin / 60) % 24;
    const endM = totalMin % 60;
    return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selSection = sectionOptions.find(s => s.id === sectionCode) || sectionOptions[1];
    const computedEnd = calculateEndTime(startTime, durationMins);

    onSubmitEmergencyBlock({
      division: 'DLI',
      sectionName: `${selSection.label.split('(')[0].trim()} (Emergency Possession)`,
      fromStationCode: selSection.from,
      toStationCode: selSection.to,
      startKm: selSection.startKm,
      endKm: selSection.endKm,
      trackId: trackId,
      workCategory: workCategory,
      priorityScore: 99,
      startTime: startTime,
      endTime: computedEnd,
      durationMins: durationMins,
      status: 'EMERGENCY_ENFORCED',
      riskDescription: `Emergency Block Enforced: ${hazardReason}`,
      riskLevel: 'conflict',
      isEmergency: true,
      coaSynced: true,
      supervisorBadge: 'AXEN/P-Way/Emergency (E-991)',
      reason: hazardReason
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      
      <div 
        id="emergency-block-modal"
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Modal Header */}
        <div className="p-4 bg-red-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-red-700/80 border border-red-500">
              <AlertOctagon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Request Emergency Track Block
              </h3>
              <p className="text-xs text-red-100 font-medium">
                Immediate Section Possession for Safety Critical Hazards
              </p>
            </div>
          </div>
          <button
            id="btn-close-emergency-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-red-700 text-red-100 hover:text-white transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Section Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              Railway Section & Kilometerage
            </label>
            <select
              id="emergency-section-select"
              value={sectionCode}
              onChange={(e) => setSectionCode(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-red-600 focus:bg-white"
            >
              {sectionOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Track ID & Work Category Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                Track ID
              </label>
              <select
                id="emergency-track-id-select"
                value={trackId}
                onChange={(e) => setTrackId(e.target.value as TrackType)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-red-600 focus:bg-white"
              >
                <option value="UP Main Line">UP Main Line</option>
                <option value="DN Main Line">DN Main Line</option>
                <option value="3rd Line Chord">3rd Line Chord</option>
                <option value="Loop Line 2">Loop Line 2</option>
                <option value="Emergency Possession">Emergency Possession (Full)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Work Category
              </label>
              <select
                id="emergency-category-select"
                value={workCategory}
                onChange={(e) => setWorkCategory(e.target.value as WorkCategory)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-red-600 focus:bg-white"
              >
                <option value="Track Maintenance & Tamping">Rail Fracture / Weld Defect</option>
                <option value="Overhead Catenary (OHE)">OHE Wire Snap / Pantograph Hazard</option>
                <option value="Signal & Telecom (S&T)">Electronic Interlocking Signal Failure</option>
                <option value="Bridge & Turnout Renewal">Point / Turnout Jamming</option>
                <option value="Ultrasonic Flaw Detection">Urgent USFD Testing</option>
              </select>
            </div>
          </div>

          {/* Duration & Start Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Requested Duration (Minutes)
              </label>
              <div className="flex items-center gap-1.5">
                {[30, 45, 60, 90, 120].map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setDurationMins(dur)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition ${
                      durationMins === dur
                        ? 'bg-red-600 text-white border-red-600 shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {dur}m
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Possession Start Time (IST)
              </label>
              <input
                id="emergency-start-time"
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="07:30"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:ring-2 focus:ring-red-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Reason / Safety Hazard description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Hazard Description & Safety Justification
            </label>
            <textarea
              id="emergency-hazard-reason"
              rows={2}
              value={hazardReason}
              onChange={(e) => setHazardReason(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-red-600 focus:bg-white"
              required
            />
          </div>

          {/* AI Real-time Impact Computation Banner */}
          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-purple-900 text-[11px]">
              <Cpu className="w-3.5 h-3.5 text-purple-700" />
              <span>AI Automated Traffic Impact Analysis</span>
            </div>
            <p className="text-[11px] text-purple-950/80 leading-relaxed">
              Immediate possession of {trackId} for {durationMins}m will require regulating oncoming Freight Goods rake at loop line. Passenger trains will be diverted to alternate chord line with estimated headway delta of <strong>0 mins</strong>.
            </p>
          </div>

          {/* Form Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 text-xs font-semibold hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              id="btn-submit-emergency-block"
              type="submit"
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-600/25 transition active:scale-98 flex items-center gap-1.5"
            >
              <AlertOctagon className="w-4 h-4" />
              <span>Enforce Emergency Block</span>
            </button>
          </div>

        </form>

      </div>

    </div>
  );
};
