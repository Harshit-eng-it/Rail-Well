import React, { useState } from 'react';
import { 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle, 
  GitCommit, 
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Printer,
  Train,
  CheckSquare,
  Square,
  Filter
} from 'lucide-react';
import { ScheduleCardItem } from '../types';

const getStartTime = (timeSlot: string) => {
  const firstPart = timeSlot.split('-')[0]?.trim() || '';
  const match = firstPart.match(/(\d{2}):(\d{2})/);
  if (match) {
    return {
      hour: parseInt(match[1], 10),
      minute: parseInt(match[2], 10)
    };
  }
  return null;
};

const getRemainingTime = (timeSlot: string) => {
  const start = getStartTime(timeSlot);
  if (!start) return { label: 'Scheduled', colorClass: 'text-emerald-600 bg-emerald-50 border-emerald-200' };

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = start.hour * 60 + start.minute;

  let diffMins = startMinutes - currentMinutes;
  
  if (diffMins < -180) { 
    diffMins += 24 * 60;
  }

  if (diffMins <= 0) {
    return { 
      label: '⚡ Live / In Progress', 
      colorClass: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40' 
    };
  }

  let colorClass = '';
  if (diffMins < 30) {
    colorClass = 'text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-950/25 border-rose-200 dark:border-rose-900/40 font-bold animate-pulse';
  } else if (diffMins < 60) {
    colorClass = 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/30';
  } else {
    colorClass = 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/30';
  }

  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  const secs = 59 - (now.getSeconds() % 60);

  let labelStr = '';
  if (hours > 0) {
    labelStr = `Starts in ${hours}h ${mins}m`;
  } else {
    labelStr = `Starts in ${mins}m ${secs}s`;
  }

  return {
    label: labelStr,
    colorClass
  };
};

interface ScheduleCardsProps {
  scheduleCards: ScheduleCardItem[];
  onSelectSection?: (card: ScheduleCardItem) => void;
  onApproveCard?: (cardId: string) => void;
}

export const ScheduleCards: React.FC<ScheduleCardsProps> = ({
  scheduleCards,
  onSelectSection,
  onApproveCard
}) => {
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'Approved' | 'Pending' | 'Conflict'>('ALL');
  const [selectedCorridor, setSelectedCorridor] = useState<string>('ALL');
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedCardIds, setSelectedCardIds] = useState<Set<string>>(new Set());

  // Real-time tick to force component re-renders every 1s for ticking countdown
  const [, setTick] = useState<number>(0);
  React.useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Dynamically extract unique corridors
  const uniqueCorridors = Array.from(new Set(scheduleCards.map(c => c.corridor))).filter(Boolean);

  // Dynamically extract unique maintenance categories & division regions
  const uniqueWorkCategories = Array.from(new Set(scheduleCards.map(c => c.workCategory))).filter(Boolean);

  const filteredCards = scheduleCards.filter(card => {
    const statusMatch = filterStatus === 'ALL' || card.status === filterStatus;
    const corridorMatch = selectedCorridor === 'ALL' || card.corridor === selectedCorridor;
    const regionMatch = selectedRegion === 'ALL' || 
      card.workCategory === selectedRegion || 
      card.sectionName.toLowerCase().includes(selectedRegion.toLowerCase()) ||
      card.corridor.toLowerCase().includes(selectedRegion.toLowerCase());
    return statusMatch && corridorMatch && regionMatch;
  });

  const approvedCount = scheduleCards.filter(c => c.status === 'Approved').length;
  const pendingCount = scheduleCards.filter(c => c.status === 'Pending').length;
  const conflictCount = scheduleCards.filter(c => c.status === 'Conflict').length;

  const handlePrint = () => {
    window.print();
  };

  const handlePrintSelected = () => {
    if (selectedCardIds.size === 0) {
      alert("Please select at least one maintenance card to print.");
      return;
    }
    document.body.classList.add('print-selected-active');
    window.print();
    setTimeout(() => {
      document.body.classList.remove('print-selected-active');
    }, 500);
  };

  const toggleSelectCard = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = new Set(selectedCardIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedCardIds(next);
  };

  const handleSelectAllFiltered = () => {
    const allFilteredIds = filteredCards.map(c => c.id);
    const someUnselected = allFilteredIds.some(id => !selectedCardIds.has(id));
    
    const next = new Set(selectedCardIds);
    if (someUnselected) {
      allFilteredIds.forEach(id => next.add(id));
    } else {
      allFilteredIds.forEach(id => next.delete(id));
    }
    setSelectedCardIds(next);
  };

  const todayDateStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <section id="top-section-schedule-cards" className="space-y-3.5">
      
      {/* PRINT-ONLY OFFICIAL HEADER: Visible only when printing physical copies */}
      <div className="hidden print:block mb-4 p-4 border-2 border-slate-800 rounded bg-white text-black">
        <div className="flex items-center justify-between border-b-2 border-slate-800 pb-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded border-2 border-slate-800 flex items-center justify-center font-bold text-base font-serif">
              IR
            </div>
            <div>
              <h1 className="text-base font-black tracking-wide uppercase">
                Indian Railways &bull; Control Office Application (COA)
              </h1>
              <p className="text-xs font-semibold text-slate-700">
                Daily Track Possession & Section Maintenance Master Plan &bull; Delhi (DLI) Division
              </p>
            </div>
          </div>
          <div className="text-right text-xs">
            <div className="font-bold font-mono">DOCUMENT: IR-COA-SCHED-01</div>
            <div className="text-slate-600 font-medium">Issue Date: {todayDateStr}</div>
            <div className="text-slate-600 font-mono text-[10px]">Dispatch Shift: 06:00 - 18:00 IST</div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center text-xs font-semibold pt-1">
          <div className="p-1.5 border border-slate-300 rounded bg-slate-50">
            <span className="text-[10px] text-slate-500 uppercase block font-bold">Total Windows</span>
            <span className="font-mono text-sm font-bold">{scheduleCards.length}</span>
          </div>
          <div className="p-1.5 border border-slate-300 rounded bg-slate-50">
            <span className="text-[10px] text-slate-500 uppercase block font-bold">Approved</span>
            <span className="font-mono text-sm font-bold text-[#206960]">{approvedCount}</span>
          </div>
          <div className="p-1.5 border border-slate-300 rounded bg-slate-50">
            <span className="text-[10px] text-slate-500 uppercase block font-bold">Pending</span>
            <span className="font-mono text-sm font-bold text-[#d97706]">{pendingCount}</span>
          </div>
          <div className="p-1.5 border border-slate-300 rounded bg-slate-50">
            <span className="text-[10px] text-slate-500 uppercase block font-bold">Active Conflicts</span>
            <span className="font-mono text-sm font-bold text-[#dc2626]">{conflictCount}</span>
          </div>
        </div>
      </div>

      {/* Inject local CSS style block for clean print media queries targeting selected cards */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body.print-selected-active .schedule-card-item:not(.is-selected-card) {
            display: none !important;
          }
          body.print-selected-active .schedule-cards-grid {
            display: grid !important;
            grid-template-cols: repeat(2, minmax(0, 1fr)) !important;
            gap: 1.5rem !important;
          }
        }
      `}} />

      {/* Screen Section Header, Filters & Action Options */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-[#DCE1DB] shadow-xs screen-only">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-sm lg:text-base font-bold text-[#0f172a] tracking-tight flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#206960]" />
              Scheduled Maintenance Windows
            </h2>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
              Corridor Sections
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 font-normal">
            Real-time track possession slots coordinated with Indian Railways Central Dispatch & COA
          </p>
        </div>

        {/* Filters and Action buttons wrapper */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Corridor Select Dropdown Filter */}
          <div className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
            <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="font-semibold text-[11px]">Corridor:</span>
            <select
              id="corridor-filter-select"
              value={selectedCorridor}
              onChange={(e) => setSelectedCorridor(e.target.value)}
              className="bg-transparent border-none outline-none font-bold text-slate-800 text-[11px] cursor-pointer pr-1"
            >
              <option value="ALL">All Corridors ({scheduleCards.length})</option>
              {uniqueCorridors.map((corr) => (
                <option key={corr} value={corr}>{corr}</option>
              ))}
            </select>
          </div>

          {/* Division / Work Region Filter Dropdown */}
          <div className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
            <Train className="w-3.5 h-3.5 text-[#206960] shrink-0" />
            <span className="font-semibold text-[11px]">Category / Region:</span>
            <select
              id="division-region-filter-select"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-transparent border-none outline-none font-bold text-slate-800 text-[11px] cursor-pointer pr-1"
            >
              <option value="ALL">All Regions & Categories</option>
              <optgroup label="Work Categories">
                {uniqueWorkCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </optgroup>
              <optgroup label="Northern Railway Divisions">
                <option value="Delhi">Delhi Division (DLI)</option>
                <option value="Ambala">Ambala Division (UMB)</option>
                <option value="Moradabad">Moradabad Division (MB)</option>
                <option value="Firozpur">Firozpur Division (FZR)</option>
                <option value="Lucknow">Lucknow Division (LKO)</option>
              </optgroup>
            </select>
          </div>

          {/* Quick Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-lg border border-slate-200/80 text-xs font-medium">
            <button
              id="filter-all-cards"
              onClick={() => setFilterStatus('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                filterStatus === 'ALL'
                  ? 'bg-white text-[#0f172a] shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({scheduleCards.length})
            </button>
            
            <button
              id="filter-approved-cards"
              onClick={() => setFilterStatus('Approved')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                filterStatus === 'Approved'
                  ? 'bg-white text-[#206960] shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-[#206960]'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#206960]"></span>
              Approved ({approvedCount})
            </button>

            <button
              id="filter-pending-cards"
              onClick={() => setFilterStatus('Pending')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                filterStatus === 'Pending'
                  ? 'bg-white text-[#d97706] shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-[#d97706]'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#d97706]"></span>
              Pending ({pendingCount})
            </button>

            <button
              id="filter-conflict-cards"
              onClick={() => setFilterStatus('Conflict')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                filterStatus === 'Conflict'
                  ? 'bg-white text-[#dc2626] shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-[#dc2626]'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626]"></span>
              Conflict ({conflictCount})
            </button>
          </div>

          {/* Selection Utilities & Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              id="btn-select-all-filtered"
              type="button"
              onClick={handleSelectAllFiltered}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Toggle selection for all filtered cards"
            >
              {filteredCards.every(c => selectedCardIds.has(c.id)) ? (
                <CheckSquare className="w-3.5 h-3.5 text-[#206960]" />
              ) : (
                <Square className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>Select All ({filteredCards.length})</span>
            </button>

            {/* Print Selected Button */}
            <button
              id="btn-print-selected"
              type="button"
              onClick={handlePrintSelected}
              className="px-3 py-1.5 rounded-lg bg-[#206960] hover:bg-[#174d46] text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              disabled={selectedCardIds.size === 0}
              title="Print only the selected cards"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-300" />
              <span>Print Selected ({selectedCardIds.size})</span>
            </button>

            {/* Print Master Plan Button */}
            <button
              id="btn-print-schedule"
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-[#0f172a] hover:bg-slate-800 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 shrink-0"
              title="Generate physical copies of the daily maintenance plan (Window Print)"
            >
              <Printer className="w-3.5 h-3.5 text-[#206960]" />
              <span>Print All</span>
            </button>
          </div>

        </div>
      </div>

      {/* Horizontal Summary Grid / Print-Optimized Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 schedule-cards-grid">
        {filteredCards.map((card) => {
          const isApproved = card.status === 'Approved';
          const isPending = card.status === 'Pending';
          const isConflict = card.status === 'Conflict';
          const isSelectedForPrint = selectedCardIds.has(card.id);

          return (
            <div
              key={card.id}
              id={`schedule-card-${card.id.toLowerCase()}`}
              onClick={(e) => toggleSelectCard(card.id, e)}
              className={`group bg-white rounded-xl border p-4 flex flex-col justify-between schedule-card-item transition-all duration-300 hover:scale-[1.03] hover:-translate-y-1 hover:shadow-lg cursor-pointer ${
                isSelectedForPrint 
                  ? 'border-[#206960] bg-[#206960]/5 ring-1 ring-[#206960]/20 is-selected-card' 
                  : 'border-[#DCE1DB] hover:border-slate-300'
              }`}
            >
              {/* Card Header: Section Name & Status Badge */}
              <div>
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#DCE1DB]">
                  <div className="flex items-start gap-2">
                    {/* Checkbox trigger indicator */}
                    <div className="mt-0.5 shrink-0 no-print">
                      {isSelectedForPrint ? (
                        <CheckSquare className="w-4 h-4 text-[#206960]" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-300 group-hover:text-slate-400" />
                      )}
                    </div>
                    <div>
                    <h3 className="text-sm font-bold text-[#0f172a] tracking-tight group-hover:text-[#206960] transition">
                      {card.sectionName}
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium line-clamp-1 mt-0.5">
                      {card.corridor}
                    </p>
                  </div>
                </div>

                {/* Status Badges with print-friendly classes */}
                  {isApproved && (
                    <span 
                      id={`badge-status-approved-${card.id}`}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#206960]/10 text-[#206960] border border-[#206960]/20 print-status-approved"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#206960]" />
                      Approved
                    </span>
                  )}

                  {isPending && (
                    <span 
                      id={`badge-status-pending-${card.id}`}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#d97706]/10 text-[#d97706] border border-[#d97706]/20 print-status-pending"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-[#d97706]" />
                      Pending
                    </span>
                  )}

                  {isConflict && (
                    <span 
                      id={`badge-status-conflict-${card.id}`}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#dc2626]/10 text-[#dc2626] border border-[#dc2626]/20 print-status-conflict"
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-[#dc2626]" />
                      Conflict
                    </span>
                  )}
                </div>

                {/* Live Countdown Timer Badge Overlay */}
                {(() => {
                  const timerData = getRemainingTime(card.timeSlot);
                  return (
                    <div className={`mt-2 px-2.5 py-1.5 rounded-lg border text-[10px] font-mono flex items-center justify-between transition-all duration-300 shadow-2xs font-semibold ${timerData.colorClass}`}>
                      <span className="flex items-center gap-1 text-[9px] uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shrink-0" />
                        Possession Starts:
                      </span>
                      <span className="font-bold tracking-tight text-[11px]">{timerData.label}</span>
                    </div>
                  );
                })()}

                {/* Key Metrics: Time Slot & Track ID */}
                <div className="grid grid-cols-2 gap-2 my-3 py-2.5 px-3 bg-[#f8fafc] rounded-lg border border-slate-100 print:bg-white print:border-slate-300">
                  <div>
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      Time Slot
                    </div>
                    <div className="text-xs font-bold font-mono text-[#0f172a] mt-0.5">
                      {card.timeSlot}
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <GitCommit className="w-3 h-3 text-slate-400" />
                      Track ID
                    </div>
                    <div className="text-xs font-bold text-slate-800 mt-0.5 truncate" title={card.trackId}>
                      {card.trackId}
                    </div>
                  </div>
                </div>

                {/* Work Category & Train Impact */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-[11px] text-slate-500 font-medium">Work Category:</span>
                    <span className="font-semibold text-slate-800 text-[11px] text-right truncate max-w-[180px]">
                      {card.workCategory}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-medium">Headway Buffer:</span>
                    <span className={`font-mono text-[11px] font-bold ${
                      isConflict ? 'text-[#dc2626]' : isPending ? 'text-[#d97706]' : 'text-[#206960]'
                    }`}>
                      {card.headwayMargin}
                    </span>
                  </div>

                  {card.affectedTrain && (
                    <div className={`p-2 rounded-md text-[11px] leading-snug font-medium ${
                      isConflict 
                        ? 'bg-[#dc2626]/5 text-[#dc2626] border border-[#dc2626]/15 print:border-red-400 print:text-red-900' 
                        : 'bg-slate-50 text-slate-600 border border-slate-100 print:border-slate-300 print:text-slate-800'
                    }`}>
                      {card.affectedTrain}
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer: Priority Score & Quick Action */}
              <div className="mt-3.5 pt-2.5 border-t border-[#DCE1DB] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold font-mono bg-[#741552]/10 text-[#741552] border border-[#741552]/20 print-badge">
                    <Sparkles className="w-3 h-3 text-[#741552]" />
                    AI Score: {card.priorityScore || 95}
                  </span>
                </div>

                <div className="no-print">
                  {isPending && onApproveCard ? (
                    <button
                      id={`btn-approve-card-${card.id}`}
                      onClick={() => onApproveCard(card.id)}
                      className="px-2.5 py-1 rounded-lg bg-[#206960] hover:bg-[#174d46] text-white text-xs font-semibold shadow-2xs transition active:scale-98 cursor-pointer"
                    >
                      Approve Window
                    </button>
                  ) : (
                    <button
                      id={`btn-view-section-${card.id}`}
                      onClick={() => onSelectSection && onSelectSection(card)}
                      className="text-xs font-semibold text-slate-500 hover:text-[#206960] flex items-center gap-1 transition cursor-pointer"
                    >
                      <span>Inspect</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* PRINT-ONLY OFFICIAL SIGNATURE ACKNOWLEDGMENT FOOTER */}
      <div className="hidden print:block pt-8 mt-8 border-t-2 border-slate-800 text-black">
        <div className="grid grid-cols-3 gap-6 text-xs">
          <div className="border-t border-slate-400 pt-2 text-center">
            <p className="font-bold">Chief Section Controller (SCR)</p>
            <p className="text-[10px] text-slate-600 mt-0.5">Delhi Divisional Control</p>
            <div className="h-8"></div>
            <p className="text-[10px] text-slate-400">Signature / Seal & Date</p>
          </div>

          <div className="border-t border-slate-400 pt-2 text-center">
            <p className="font-bold">Traction Power Controller (TPC)</p>
            <p className="text-[10px] text-slate-600 mt-0.5">OHE Isolation Authority</p>
            <div className="h-8"></div>
            <p className="text-[10px] text-slate-400">Signature / Seal & Date</p>
          </div>

          <div className="border-t border-slate-400 pt-2 text-center">
            <p className="font-bold">Station Master / Yard In-Charge</p>
            <p className="text-[10px] text-slate-600 mt-0.5">Track Possession Verification</p>
            <div className="h-8"></div>
            <p className="text-[10px] text-slate-400">Signature / Seal & Date</p>
          </div>
        </div>

        <div className="mt-4 pt-2 border-t border-slate-300 text-center text-[9px] text-slate-500">
          Generated via Indian Railways Central Operations Apparatus (COA) Real-Time Interface &bull; Retain physical copy in Block Register for inspection.
        </div>
      </div>

    </section>
  );
};

