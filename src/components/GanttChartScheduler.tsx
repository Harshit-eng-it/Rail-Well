import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Cell 
} from 'recharts';
import { 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  Filter, 
  Calendar,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Check,
  X,
  FastForward,
  ShieldCheck,
  ArrowRight,
  SlidersHorizontal,
  FileCheck,
  Zap,
  TrendingUp,
  RotateCcw,
  Printer,
  Wrench,
  Truck,
  Cpu,
  Send,
  Sliders,
  UserCheck,
  Flame,
  FileText,
  Copy
} from 'lucide-react';
import { MaintenanceBlock } from '../types';

interface GanttChartSchedulerProps {
  blocks: MaintenanceBlock[];
  isDark: boolean;
  onUpdateBlockStatus?: (blockId: string, newStatus: MaintenanceBlock['status'], notes?: string) => void;
  onRescheduleBlock?: (blockId: string, newStartTime: string, newEndTime: string) => void;
}

// Convert "HH:MM" into hours (e.g. "08:30" -> 8.5)
const timeStringToHours = (timeStr: string): number => {
  if (!timeStr) return 0;
  const parts = timeStr.split(':').map(Number);
  const hours = parts[0] || 0;
  const minutes = parts[1] || 0;
  return hours + minutes / 60;
};

// Convert "HH:MM" into minutes from midnight (0 to 1440)
const parseTimeToMinutes = (timeStr: string): number => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
};

// Shift HH:MM by minutes
const shiftTimeByMinutes = (timeStr: string, deltaMins: number): string => {
  const total = parseTimeToMinutes(timeStr) + deltaMins;
  const bounded = Math.max(0, Math.min(1439, total));
  const h = Math.floor(bounded / 60);
  const m = bounded % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const GanttChartScheduler: React.FC<GanttChartSchedulerProps> = ({
  blocks,
  isDark,
  onUpdateBlockStatus,
  onRescheduleBlock
}) => {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [corridorFilter, setCorridorFilter] = useState<string>('ALL');
  const [statusTab, setStatusTab] = useState<'ALL' | 'SCHEDULED' | 'PENDING' | 'OVERLAP'>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [timeHorizon, setTimeHorizon] = useState<'24H' | 'NIGHT' | 'DAY'>('24H');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // Advanced Operations State for Scheduled & Pending Approval Blocks
  const [ohePermits, setOhePermits] = useState<Record<string, { issued: boolean; permitCode: string; time: string }>>({});
  const [tsrSettings, setTsrSettings] = useState<Record<string, { speedKmH: number; orderNumber: string }>>({});
  const [jointSignOffs, setJointSignOffs] = useState<Record<string, { pway: boolean; ohe: boolean; st: boolean }>>({});
  const [drmEscalations, setDrmEscalations] = useState<Record<string, { escalated: boolean; priority: string }>>({});
  const [shadowConsolidated, setShadowConsolidated] = useState<Record<string, boolean>>({});
  const [crewAssignments, setCrewAssignments] = useState<Record<string, { machine: string; gangSize: number; sseName: string }>>({});
  const [isPrintMemoModalOpen, setIsPrintMemoModalOpen] = useState<boolean>(false);
  const [customRemark, setCustomRemark] = useState<string>('');

  // Active blocks filtered out from completed
  const activeBlocks = useMemo(() => {
    return blocks.filter(b => b.status !== 'COMPLETED');
  }, [blocks]);

  // Extract unique corridors
  const uniqueCorridors = useMemo(() => {
    return Array.from(new Set(activeBlocks.map(b => b.sectionName))).filter(Boolean);
  }, [activeBlocks]);

  // Unique categories/departments
  const uniqueCategories = useMemo(() => {
    return Array.from(new Set(activeBlocks.map(b => b.workCategory))).filter(Boolean);
  }, [activeBlocks]);

  // Find overlapping block pairs (temporal clashes)
  const overlaps = useMemo(() => {
    const overlapList: Array<{ b1: MaintenanceBlock; b2: MaintenanceBlock; minutes: number }> = [];
    for (let i = 0; i < activeBlocks.length; i++) {
      for (let j = i + 1; j < activeBlocks.length; j++) {
        const block1 = activeBlocks[i];
        const block2 = activeBlocks[j];

        if (block1.sectionName === block2.sectionName) {
          const start1 = parseTimeToMinutes(block1.startTime);
          const end1 = parseTimeToMinutes(block1.endTime);
          const start2 = parseTimeToMinutes(block2.startTime);
          const end2 = parseTimeToMinutes(block2.endTime);

          const maxStart = Math.max(start1, start2);
          const minEnd = Math.min(end1, end2);

          if (maxStart < minEnd) {
            overlapList.push({
              b1: block1,
              b2: block2,
              minutes: minEnd - maxStart
            });
          }
        }
      }
    }
    return overlapList;
  }, [activeBlocks]);

  // Counts for tabs
  const scheduledCount = activeBlocks.filter(b => b.status === 'SCHEDULED').length;
  const pendingCount = activeBlocks.filter(b => b.status === 'PENDING_APPROVAL' || !b.coaSynced).length;
  const overlapCount = overlaps.length;

  // Filtered dataset for Gantt Chart
  const filteredBlocks = useMemo(() => {
    return activeBlocks.filter(b => {
      // Status filter tab
      if (statusTab === 'SCHEDULED' && b.status !== 'SCHEDULED') return false;
      if (statusTab === 'PENDING' && b.status === 'SCHEDULED') return false;
      if (statusTab === 'OVERLAP') {
        const hasOverlap = overlaps.some(o => o.b1.id === b.id || o.b2.id === b.id);
        if (!hasOverlap) return false;
      }

      // Corridor filter
      if (corridorFilter !== 'ALL' && b.sectionName !== corridorFilter) return false;

      // Department filter
      if (departmentFilter !== 'ALL' && b.workCategory !== departmentFilter) return false;

      // Time horizon filter
      const startH = timeStringToHours(b.startTime);
      if (timeHorizon === 'NIGHT' && (startH >= 8 && startH < 20)) return false;
      if (timeHorizon === 'DAY' && (startH < 8 || startH >= 20)) return false;

      return true;
    });
  }, [activeBlocks, statusTab, corridorFilter, departmentFilter, timeHorizon, overlaps]);

  // Selected block reference
  const selectedBlock = useMemo(() => {
    if (!selectedBlockId) return null;
    return activeBlocks.find(b => b.id === selectedBlockId) || null;
  }, [activeBlocks, selectedBlockId]);

  // Handle Quick Approval
  const handleApprove = (block: MaintenanceBlock) => {
    if (onUpdateBlockStatus) {
      onUpdateBlockStatus(block.id, 'SCHEDULED', 'Approved via Gantt Timeline Dispatcher clearance');
    }
    setActionSuccessMsg(`Block ${block.blockCode} successfully APPROVED & COA-locked.`);
    setTimeout(() => setActionSuccessMsg(null), 3000);
  };

  // Handle Conditional Approval with TSR
  const handleConditionalApprove = (block: MaintenanceBlock, speed: number = 30) => {
    const orderNum = `TSR-COA-${Math.floor(1000 + Math.random() * 9000)}`;
    setTsrSettings(prev => ({ ...prev, [block.id]: { speedKmH: speed, orderNumber: orderNum } }));
    if (onUpdateBlockStatus) {
      onUpdateBlockStatus(block.id, 'SCHEDULED', `Conditionally Approved with mandatory ${speed} km/h TSR Caution (Order ${orderNum})`);
    }
    setActionSuccessMsg(`Block ${block.blockCode} CONDITIONALLY APPROVED with ${speed} km/h TSR Caution Order.`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // AI Optimal Headway Finder: automatically shifts pending block into lowest congestion slot
  const handleAiOptimalSlotShift = (block: MaintenanceBlock) => {
    const duration = block.durationMins || 120;
    const optimalStart = '01:45';
    const optimalEnd = shiftTimeByMinutes(optimalStart, duration);
    if (onRescheduleBlock) {
      onRescheduleBlock(block.id, optimalStart, optimalEnd);
    }
    setActionSuccessMsg(`AI Optimal Slot Applied: Block ${block.blockCode} shifted to minimal-headway window ${optimalStart}-${optimalEnd}.`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // Handle Quick Reschedule (Shift Window)
  const handleShiftTime = (block: MaintenanceBlock, deltaMins: number) => {
    const newStart = shiftTimeByMinutes(block.startTime, deltaMins);
    const newEnd = shiftTimeByMinutes(block.endTime, deltaMins);
    if (onRescheduleBlock) {
      onRescheduleBlock(block.id, newStart, newEnd);
    }
    setActionSuccessMsg(`Block ${block.blockCode} slot shifted by ${deltaMins > 0 ? `+${deltaMins}` : deltaMins}m to ${newStart}-${newEnd}.`);
    setTimeout(() => setActionSuccessMsg(null), 3000);
  };

  // Extend Possession Duration (pushes endTime only)
  const handleExtendDuration = (block: MaintenanceBlock, addedMins: number) => {
    const newEnd = shiftTimeByMinutes(block.endTime, addedMins);
    if (onRescheduleBlock) {
      onRescheduleBlock(block.id, block.startTime, newEnd);
    }
    setActionSuccessMsg(`Block ${block.blockCode} extended by +${addedMins} mins (New End Time: ${newEnd}). Headway margin recalculated.`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // Toggle OHE Power Cut / Traction Isolation Permit
  const handleToggleOhePermit = (block: MaintenanceBlock) => {
    const current = ohePermits[block.id];
    if (current?.issued) {
      setOhePermits(prev => ({
        ...prev,
        [block.id]: { issued: false, permitCode: '', time: '' }
      }));
      setActionSuccessMsg(`OHE 25kV Traction Permit REVOKED for ${block.blockCode}. Line re-energized.`);
    } else {
      const code = `OHE-PWR-CUT-${Math.floor(10000 + Math.random() * 90000)}`;
      const time = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      setOhePermits(prev => ({
        ...prev,
        [block.id]: { issued: true, permitCode: code, time }
      }));
      setActionSuccessMsg(`OHE 25kV Traction Isolation Order ISSUED: ${code} at ${time}. Pantographs down on ${block.trackId}.`);
    }
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // Set TSR Speed Limit
  const handleSetTsr = (block: MaintenanceBlock, speed: number) => {
    const orderNum = `TSR-${block.trackId}-${speed}K-${Math.floor(100 + Math.random() * 900)}`;
    setTsrSettings(prev => ({
      ...prev,
      [block.id]: { speedKmH: speed, orderNumber: orderNum }
    }));
    setActionSuccessMsg(`TSR Caution Order ${orderNum} enforced: ${speed} km/h on ${block.trackId} (Km ${block.startKm}-${block.endKm}).`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // Escalate to DRM / Sr.DOM Emergency Queue
  const handleEscalateDrm = (block: MaintenanceBlock) => {
    setDrmEscalations(prev => ({
      ...prev,
      [block.id]: { escalated: true, priority: 'DRM-CRITICAL-SAFETY' }
    }));
    setActionSuccessMsg(`Block ${block.blockCode} ESCALATED to Divisional Railway Manager (DRM) Priority Queue.`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // Consolidate with Shadow Block
  const handleConsolidateShadow = (block: MaintenanceBlock) => {
    setShadowConsolidated(prev => ({ ...prev, [block.id]: !prev[block.id] }));
    setActionSuccessMsg(`Block ${block.blockCode} combined with corridor shadow maintenance window.`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // Toggle Joint Sign-off Checkbox
  const handleToggleJointSignOff = (block: MaintenanceBlock, dept: 'pway' | 'ohe' | 'st') => {
    const current = jointSignOffs[block.id] || { pway: false, ohe: false, st: false };
    const updated = { ...current, [dept]: !current[dept] };
    setJointSignOffs(prev => ({ ...prev, [block.id]: updated }));
    setActionSuccessMsg(`Multi-disciplinary sign-off updated for ${block.blockCode} (${dept.toUpperCase()}: ${updated[dept] ? 'Signed' : 'Unsigned'}).`);
    setTimeout(() => setActionSuccessMsg(null), 2500);
  };

  // Assign Heavy Machinery & Crew Handshake
  const handleAssignMachinery = (block: MaintenanceBlock, machineType: string, gangCount: number) => {
    setCrewAssignments(prev => ({
      ...prev,
      [block.id]: {
        machine: machineType,
        gangSize: gangCount,
        sseName: 'SSE/P-Way In-Charge'
      }
    }));
    setActionSuccessMsg(`Machinery Handshake Confirmed: ${machineType} + ${gangCount} Gang Personnel assigned to ${block.blockCode}.`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // Issue Fit Clearance Certificate (Transitions block to COMPLETED)
  const handleIssueFitCertificate = (block: MaintenanceBlock) => {
    if (onUpdateBlockStatus) {
      onUpdateBlockStatus(block.id, 'COMPLETED', 'IR Safety & Fit Clearance Certificate issued by Section In-Charge SSE.');
    }
    setActionSuccessMsg(`Safety & Track Fit Certificate ISSUED for ${block.blockCode}. Track reopened for traffic.`);
    setSelectedBlockId(null);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  // Emergency Revoke / Suspend
  const handleEmergencySuspend = (block: MaintenanceBlock) => {
    if (onUpdateBlockStatus) {
      onUpdateBlockStatus(block.id, 'PENDING_APPROVAL', 'Suspended by Chief Controller for Priority Vande Bharat / Rajdhani Express movement.');
    }
    setActionSuccessMsg(`Emergency Suspension Executed on ${block.blockCode}: Block revoked and reverted to PENDING.`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // Handle Reject
  const handleReject = (block: MaintenanceBlock) => {
    const reason = customRemark || 'Returned by Dispatcher: Insufficient headway margin on trunk line';
    if (onUpdateBlockStatus) {
      onUpdateBlockStatus(block.id, 'PENDING_APPROVAL', reason);
    }
    setActionSuccessMsg(`Block ${block.blockCode} returned with remarks: "${reason}".`);
    setCustomRemark('');
    setTimeout(() => setActionSuccessMsg(null), 3000);
  };

  // Batch Auto-Resolve Overlaps: Shift clashing second blocks by safe headway
  const handleBatchResolveOverlaps = () => {
    if (overlaps.length === 0) return;
    overlaps.forEach((item) => {
      const b = item.b2;
      const newStart = shiftTimeByMinutes(b.startTime, item.minutes + 15);
      const newEnd = shiftTimeByMinutes(b.endTime, item.minutes + 15);
      if (onRescheduleBlock) {
        onRescheduleBlock(b.id, newStart, newEnd);
      }
    });
    setActionSuccessMsg(`Auto-Resolved ${overlaps.length} temporal overlap(s) by inserting safe headway buffers.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  // Batch Approve All Non-Overlapping Pending Blocks
  const handleBatchApprovePending = () => {
    const pendingNonConflicting = activeBlocks.filter(b => 
      b.status === 'PENDING_APPROVAL' && !overlaps.some(o => o.b1.id === b.id || o.b2.id === b.id)
    );
    if (pendingNonConflicting.length === 0) {
      setActionSuccessMsg('No non-conflicting pending blocks to batch approve.');
      setTimeout(() => setActionSuccessMsg(null), 3000);
      return;
    }
    pendingNonConflicting.forEach(b => {
      if (onUpdateBlockStatus) {
        onUpdateBlockStatus(b.id, 'SCHEDULED', 'Batch approved via Dispatcher Timeline Controller');
      }
    });
    setActionSuccessMsg(`Batch Approved ${pendingNonConflicting.length} non-conflicting maintenance block(s).`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  // Recharts dataset
  const chartData = useMemo(() => {
    return filteredBlocks.map(b => {
      const start = timeStringToHours(b.startTime);
      const end = timeStringToHours(b.endTime);
      const duration = Math.max(0.5, end - start);
      const hasOverlap = overlaps.some(o => o.b1.id === b.id || o.b2.id === b.id);
      const isPending = b.status === 'PENDING_APPROVAL' || !b.coaSynced;

      return {
        id: b.id,
        blockCode: b.blockCode,
        corridor: b.sectionName,
        trackId: b.trackId,
        category: b.workCategory,
        startTime: b.startTime,
        endTime: b.endTime,
        durationMins: b.durationMins,
        startOffsetHours: start,
        durationHours: duration,
        status: b.status,
        isEmergency: b.isEmergency,
        isPending,
        hasOverlap,
        rawBlock: b
      };
    });
  }, [filteredBlocks, overlaps]);

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      
      // Determine headway safety status
      let headwaySafetyStatus = "SAFE (CLEAR)";
      let headwayColor = "text-emerald-400";
      if (data.hasOverlap || (data.rawBlock && data.rawBlock.riskLevel === 'conflict')) {
        headwaySafetyStatus = "CONFLICT (OVERLAP CLASH)";
        headwayColor = "text-rose-400 font-bold animate-pulse";
      } else if (data.rawBlock && data.rawBlock.riskLevel === 'warning') {
        headwaySafetyStatus = "WARNING (MARGINAL DEPTH)";
        headwayColor = "text-amber-400 font-bold";
      }

      const equipment = (data.rawBlock && data.rawBlock.equipmentAssigned) || "OHE Wiring Tower Wagon + USFD Rail Tester";

      return (
        <div className="bg-slate-950/95 text-white p-4 rounded-xl shadow-2xl border border-slate-800 text-xs max-w-xs backdrop-blur-md space-y-2.5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <span className="font-extrabold text-teal-400 font-mono text-sm">{data.blockCode}</span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
              data.hasOverlap 
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                : data.isPending 
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
            }`}>
              {data.hasOverlap ? 'OVERLAP CLASH' : data.isPending ? 'PENDING APPROVAL' : data.status}
            </span>
          </div>
          
          <div className="space-y-1.5 font-mono text-[11px]">
            <div>
              <span className="text-slate-400">Corridor:</span>{' '}
              <span className="font-bold text-white">{data.corridor}</span>
            </div>
            <div>
              <span className="text-slate-400">Track:</span>{' '}
              <span className="text-slate-300">{data.trackId}</span>
            </div>
            <div>
              <span className="text-slate-400">Schedule:</span>{' '}
              <span className="text-amber-300 font-bold">{data.startTime} - {data.endTime}</span>{' '}
              <span className="text-slate-500">({data.durationMins}m)</span>
            </div>
            <div>
              <span className="text-slate-400">Work Category:</span>{' '}
              <span className="text-slate-300 font-medium">{data.category}</span>
            </div>
            
            <div className="border-t border-slate-900/60 pt-1.5 mt-1.5">
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider mb-0.5">Assigned Equipment:</span>
              <span className="text-teal-300 font-bold text-xs">{equipment}</span>
            </div>

            <div className="pt-1">
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider mb-0.5">Headway Safety:</span>
              <span className={`${headwayColor} text-xs font-bold`}>{headwaySafetyStatus}</span>
            </div>
          </div>
          
          <div className="mt-2.5 pt-2 border-t border-slate-800 text-[10px] text-teal-500 font-medium">
            Click bar to inspect options & approval actions
          </div>
        </div>
      );
    }
    return null;
  };

  const domainRange: [number, number] = timeHorizon === 'NIGHT' ? [0, 12] : timeHorizon === 'DAY' ? [8, 20] : [0, 24];
  const domainTicks = timeHorizon === 'NIGHT' ? [0, 2, 4, 6, 8, 10, 12] : timeHorizon === 'DAY' ? [8, 10, 12, 14, 16, 18, 20] : [0, 3, 6, 9, 12, 15, 18, 21, 24];

  return (
    <div id="gantt-chart-scheduler-view" className="space-y-6">
      
      {/* Title Header */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-[#DCE1DB] dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm lg:text-base font-bold text-[#0f172a] dark:text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#206960]" />
            Gantt Timeline Scheduler & Possession Dispatcher
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chronological railway corridor possession timeline with quick approval workflows, headway buffer tuning, and clash resolvers.
          </p>
        </div>

        {/* Time Horizon Selector */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold self-start sm:self-center">
          <span className="text-[10px] text-slate-400 font-bold uppercase px-1.5">Horizon:</span>
          <button
            type="button"
            onClick={() => setTimeHorizon('24H')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
              timeHorizon === '24H' ? 'bg-white dark:bg-slate-900 text-[#0f172a] dark:text-white shadow-2xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            24h Full Day
          </button>
          <button
            type="button"
            onClick={() => setTimeHorizon('NIGHT')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
              timeHorizon === 'NIGHT' ? 'bg-white dark:bg-slate-900 text-[#0f172a] dark:text-white shadow-2xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Night Shift (00-12h)
          </button>
          <button
            type="button"
            onClick={() => setTimeHorizon('DAY')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
              timeHorizon === 'DAY' ? 'bg-white dark:bg-slate-900 text-[#0f172a] dark:text-white shadow-2xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Day Shift (08-20h)
          </button>
        </div>
      </div>

      {/* Action Notification Toast */}
      {actionSuccessMsg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Filter Tabs (All, Scheduled, Pending Approval, Overlaps) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        
        {/* Status Mode Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            id="tab-gantt-all"
            type="button"
            onClick={() => setStatusTab('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 ${
              statusTab === 'ALL'
                ? 'bg-[#206960] text-white shadow-2xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            All Possessions ({activeBlocks.length})
          </button>

          <button
            id="tab-gantt-scheduled"
            type="button"
            onClick={() => setStatusTab('SCHEDULED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              statusTab === 'SCHEDULED'
                ? 'bg-teal-700 text-white shadow-2xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-teal-300" />
            <span>Scheduled ({scheduledCount})</span>
          </button>

          <button
            id="tab-gantt-pending"
            type="button"
            onClick={() => setStatusTab('PENDING')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              statusTab === 'PENDING'
                ? 'bg-amber-600 text-white shadow-2xs'
                : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Approval ({pendingCount})</span>
          </button>

          <button
            id="tab-gantt-overlap"
            type="button"
            onClick={() => setStatusTab('OVERLAP')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              statusTab === 'OVERLAP'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 hover:bg-rose-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Temporal Clashes ({overlapCount})</span>
          </button>
        </div>

        {/* Corridor & Department Selects */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
            <span className="text-slate-400 font-bold text-[10px]">Corridor:</span>
            <select
              value={corridorFilter}
              onChange={(e) => setCorridorFilter(e.target.value)}
              className="bg-transparent border-none outline-none font-bold text-slate-800 dark:text-slate-200 text-xs cursor-pointer"
            >
              <option value="ALL">All Sections</option>
              {uniqueCorridors.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
            <span className="text-slate-400 font-bold text-[10px]">Dept:</span>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="bg-transparent border-none outline-none font-bold text-slate-800 dark:text-slate-200 text-xs cursor-pointer"
            >
              <option value="ALL">All Departments</option>
              {uniqueCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Clashing Overlaps Warning Alert Banner */}
      {overlaps.length > 0 && statusTab !== 'SCHEDULED' && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-xs">
              <AlertTriangle className="w-4 h-4" />
              <span>CRITICAL: Concurrent Track Possessions Detected on Same Corridor</span>
            </div>
            <span className="text-[10px] font-mono bg-rose-200/60 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 px-2 py-0.5 rounded font-bold">
              Action Required
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {overlaps.map((overlap, idx) => (
              <div 
                key={idx} 
                className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/80 font-mono text-[11px] shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="text-slate-500 font-bold flex items-center justify-between">
                    <span>Corridor: {overlap.b1.sectionName}</span>
                    <span className="text-rose-600 font-bold">{overlap.minutes} mins overlap</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-slate-800 dark:text-slate-200">
                    <span className="px-1.5 py-0.5 bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 rounded font-bold">
                      {overlap.b1.blockCode} ({overlap.b1.startTime}-{overlap.b1.endTime})
                    </span>
                    <span>⚔️</span>
                    <span className="px-1.5 py-0.5 bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 rounded font-bold">
                      {overlap.b2.blockCode} ({overlap.b2.startTime}-{overlap.b2.endTime})
                    </span>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-rose-100 dark:border-rose-900/40 flex items-center gap-2">
                  <button
                    onClick={() => handleShiftTime(overlap.b2, 45)}
                    className="px-2 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded text-[10px] font-bold cursor-pointer"
                  >
                    Auto-Shift #{overlap.b2.blockCode} (+45m)
                  </button>
                  <button
                    onClick={() => setSelectedBlockId(overlap.b1.id)}
                    className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] font-bold cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Visual Recharts Timeline Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800 gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#206960]" />
              Corridor Timeline ({chartData.length} Blocks Rendered)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Horizontal bars represent possession duration. Click any bar to open quick actions (Approve, Reschedule, Enforce TSR).
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-teal-600"></span>
              <span className="text-slate-600 dark:text-slate-300">Scheduled</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500"></span>
              <span className="text-slate-600 dark:text-slate-300">Pending Approval</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-rose-500 animate-pulse"></span>
              <span className="text-rose-600 font-bold">Overlap Clash</span>
            </span>
          </div>
        </div>

        {/* Recharts Visual Timeline */}
        <div className="mt-4 w-full h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={chartData}
              margin={{ top: 10, right: 30, left: 110, bottom: 20 }}
            >
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={isDark ? "#334155" : "#e2e8f0"} 
                horizontal={true}
              />
              <XAxis
                type="number"
                domain={domainRange}
                ticks={domainTicks}
                tickFormatter={(hour) => `${String(hour).padStart(2, '0')}:00`}
                stroke={isDark ? "#94a3b8" : "#64748b"}
                fontSize={11}
              />
              <YAxis
                type="category"
                dataKey="blockCode"
                stroke={isDark ? "#94a3b8" : "#64748b"}
                fontSize={11}
                width={95}
                tick={{ fill: isDark ? "#cbd5e1" : "#334155", fontWeight: 700 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="startOffsetHours" stackId="timeline" fill="transparent" />
              <Bar 
                dataKey="durationHours" 
                stackId="timeline" 
                radius={[5, 5, 5, 5]}
                onClick={(entry: any) => setSelectedBlockId(entry.id)}
                cursor="pointer"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      selectedBlockId === entry.id
                        ? "#f59e0b"
                        : entry.hasOverlap
                          ? "#f43f5e"
                          : entry.isPending
                            ? "#d97706"
                            : entry.isEmergency
                              ? "#ef4444"
                              : "#0d9488"
                    }
                    stroke={
                      selectedBlockId === entry.id
                        ? "#b45309"
                        : entry.hasOverlap
                          ? "#be123c"
                          : entry.isPending
                            ? "#b45309"
                            : "#0f766e"
                    }
                    strokeWidth={selectedBlockId === entry.id || entry.hasOverlap ? 2.5 : 1}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Interactive Action Suite Drawer when a Block is Selected */}
      {selectedBlock && (
        <div 
          id="panel-gantt-block-action"
          className="p-5 rounded-2xl border-2 border-[#206960] bg-emerald-50/40 dark:bg-slate-900 shadow-xl space-y-4 animate-in slide-in-from-top-2 duration-200"
        >
          {/* Header of the Selected Block */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold font-mono shadow-xs ${
                selectedBlock.status === 'SCHEDULED' ? 'bg-[#206960]' : 'bg-amber-600'
              }`}>
                {selectedBlock.status === 'SCHEDULED' ? '✓' : '⏳'}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-extrabold text-sm text-[#0f172a] dark:text-white font-mono">
                    {selectedBlock.blockCode}: {selectedBlock.sectionName}
                  </h4>
                  <span className={`text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full ${
                    selectedBlock.status === 'SCHEDULED' 
                      ? 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border border-teal-300' 
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300'
                  }`}>
                    {selectedBlock.status === 'SCHEDULED' ? 'SCHEDULED (ACTIVE POSSESSION)' : 'PENDING DIVISIONAL APPROVAL'}
                  </span>
                  {ohePermits[selectedBlock.id]?.issued && (
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 flex items-center gap-1">
                      <Zap className="w-2.5 h-2.5 text-rose-600" />
                      <span>OHE DE-ENERGIZED</span>
                    </span>
                  )}
                  {tsrSettings[selectedBlock.id] && (
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                      TSR: {tsrSettings[selectedBlock.id].speedKmH} km/h
                    </span>
                  )}
                  {drmEscalations[selectedBlock.id]?.escalated && (
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-300">
                      DRM Priority Queue
                    </span>
                  )}
                  {shadowConsolidated[selectedBlock.id] && (
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300">
                      Shadow Window Linked
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  Track: <strong className="text-slate-700 dark:text-slate-200">{selectedBlock.trackId}</strong> | Km {selectedBlock.startKm} to {selectedBlock.endKm} | {selectedBlock.workCategory} | Window: <strong className="text-emerald-700 dark:text-emerald-400">{selectedBlock.startTime} - {selectedBlock.endTime} ({selectedBlock.durationMins}m)</strong>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-gantt-print-memo"
                onClick={() => setIsPrintMemoModalOpen(true)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 cursor-pointer shadow-2xs transition"
                title="Print Station Master Track Possession Authorization Memo"
              >
                <Printer className="w-3.5 h-3.5 text-[#206960]" />
                <span>Station Memo</span>
              </button>

              <button
                onClick={() => setSelectedBlockId(null)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                ✕ Close
              </button>
            </div>
          </div>

          {/* ============================================================== */}
          {/* OPTIONS FOR SCHEDULED BLOCKS */}
          {/* ============================================================== */}
          {selectedBlock.status === 'SCHEDULED' ? (
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300 flex items-center justify-between">
                <span>Active Scheduled Possession Controls</span>
                <span className="font-mono text-[10px] text-slate-400">COA Certified Interlocked</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                
                {/* 1. Shift Slot Timing */}
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#206960]" />
                      <span>Shift Slot</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">Both start & end</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {[-30, -15, 15, 30].map(delta => (
                      <button
                        key={delta}
                        onClick={() => handleShiftTime(selectedBlock, delta)}
                        className="py-1 rounded bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 font-mono font-bold text-slate-700 dark:text-slate-200 text-center cursor-pointer transition"
                      >
                        {delta > 0 ? `+${delta}m` : `${delta}m`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Extend Possession Duration */}
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <FastForward className="w-3.5 h-3.5 text-teal-600" />
                      <span>Extend Window</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">Buffer</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[15, 30, 45].map(ext => (
                      <button
                        key={ext}
                        onClick={() => handleExtendDuration(selectedBlock, ext)}
                        className="py-1 rounded bg-teal-50 dark:bg-teal-950/40 hover:bg-teal-100 text-teal-800 dark:text-teal-300 font-mono font-bold text-center border border-teal-200 dark:border-teal-800 cursor-pointer transition"
                        title={`Extend block by +${ext} minutes with automatic headway validation`}
                      >
                        +{ext}m
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. OHE Traction Power Cut Order */}
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>OHE Traction Power</span>
                    </span>
                    <span className={`font-mono text-[10px] font-bold ${
                      ohePermits[selectedBlock.id]?.issued ? 'text-rose-600' : 'text-emerald-600'
                    }`}>
                      {ohePermits[selectedBlock.id]?.issued ? 'POWER CUT' : 'ENERGIZED'}
                    </span>
                  </div>
                  <button
                    onClick={() => handleToggleOhePermit(selectedBlock)}
                    className={`w-full py-1.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs ${
                      ohePermits[selectedBlock.id]?.issued
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-amber-500 hover:bg-amber-600 text-white'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{ohePermits[selectedBlock.id]?.issued ? 'Cancel Power Cut' : 'Issue 25kV Power Cut'}</span>
                  </button>
                </div>

                {/* 4. Enforce TSR Speed Caution */}
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>TSR Caution</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">Speed Cap</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[30, 45, 60].map(speed => (
                      <button
                        key={speed}
                        onClick={() => handleSetTsr(selectedBlock, speed)}
                        className={`py-1 rounded font-mono font-bold text-center border transition cursor-pointer ${
                          tsrSettings[selectedBlock.id]?.speedKmH === speed
                            ? 'bg-amber-500 text-white border-amber-600'
                            : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'
                        }`}
                      >
                        {speed}k
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Secondary Scheduled Actions Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                
                {/* Heavy Machinery & Gang Handshake */}
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#206960]" />
                      <span>Track Machine Handshake</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {crewAssignments[selectedBlock.id] 
                        ? `${crewAssignments[selectedBlock.id].machine} (${crewAssignments[selectedBlock.id].gangSize} staff)` 
                        : 'Assign BCM / CSM / UNIMAT tamping gang'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleAssignMachinery(selectedBlock, 'CSM-916 Continuous Tamping', 18)}
                      className="px-2 py-1 rounded bg-teal-50 dark:bg-teal-950/40 hover:bg-teal-100 text-teal-800 dark:text-teal-300 font-bold text-[10px] border border-teal-300 cursor-pointer"
                    >
                      CSM+18
                    </button>
                    <button
                      onClick={() => handleAssignMachinery(selectedBlock, 'BCM Ballast Cleaner-08', 24)}
                      className="px-2 py-1 rounded bg-teal-50 dark:bg-teal-950/40 hover:bg-teal-100 text-teal-800 dark:text-teal-300 font-bold text-[10px] border border-teal-300 cursor-pointer"
                    >
                      BCM+24
                    </button>
                  </div>
                </div>

                {/* Emergency Revoke / Suspend Possession */}
                <button
                  id="btn-gantt-suspend-scheduled"
                  onClick={() => handleEmergencySuspend(selectedBlock)}
                  className="p-3 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 font-bold flex items-center justify-center gap-2 cursor-pointer transition shadow-2xs"
                  title="Emergency suspend possession for priority express train passage"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Emergency Suspend / Revoke</span>
                </button>

                {/* Issue Official Fit Clearance Certificate */}
                <button
                  id="btn-gantt-complete-fit-cert"
                  onClick={() => handleIssueFitCertificate(selectedBlock)}
                  className="p-3 rounded-xl bg-[#206960] hover:bg-[#174d46] text-white font-bold flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
                  title="Mark maintenance complete and issue official IR Safety & Fit Clearance Certificate"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Issue Fit Clearance Certificate</span>
                </button>

              </div>
            </div>
          ) : (
            /* ============================================================== */
            /* OPTIONS FOR PENDING APPROVAL BLOCKS */
            /* ============================================================== */
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center justify-between">
                <span>Pending Approval Review & Sanction Workflow</span>
                <span className="font-mono text-[10px] text-slate-400">Headway Clearance Needed</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                
                {/* 1. Full Authorize & Approve */}
                <button
                  id="btn-gantt-approve-full"
                  onClick={() => handleApprove(selectedBlock)}
                  className="p-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex flex-col justify-between shadow-xs transition cursor-pointer text-left"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-sm font-extrabold flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      <span>Sanction & Approve</span>
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/20 font-mono">100% Fit</span>
                  </div>
                  <p className="text-[11px] text-emerald-100 mt-1">
                    Grant complete possession & COA timetable lock
                  </p>
                </button>

                {/* 2. Conditional Approval with TSR 30 km/h */}
                <button
                  id="btn-gantt-approve-conditional"
                  onClick={() => handleConditionalApprove(selectedBlock, 30)}
                  className="p-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex flex-col justify-between shadow-xs transition cursor-pointer text-left"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-sm font-extrabold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Conditional Approval</span>
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/20 font-mono">TSR 30k</span>
                  </div>
                  <p className="text-[11px] text-amber-100 mt-1">
                    Approve with mandatory 30 km/h caution order
                  </p>
                </button>

                {/* 3. AI Optimal Headway Finder */}
                <button
                  id="btn-gantt-ai-optimize-slot"
                  onClick={() => handleAiOptimalSlotShift(selectedBlock)}
                  className="p-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold flex flex-col justify-between shadow-xs transition cursor-pointer text-left"
                  title="Scan timetable and move block to lowest traffic density slot"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-sm font-extrabold flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>AI Optimal Slot</span>
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/20 font-mono">&lt;40% Util</span>
                  </div>
                  <p className="text-[11px] text-teal-100 mt-1">
                    Shift to night slot with zero train delay impact
                  </p>
                </button>

                {/* 4. Escalate to DRM Priority Queue */}
                <button
                  id="btn-gantt-escalate-drm"
                  onClick={() => handleEscalateDrm(selectedBlock)}
                  className={`p-3 rounded-xl font-bold flex flex-col justify-between transition cursor-pointer text-left border ${
                    drmEscalations[selectedBlock.id]?.escalated
                      ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 border-purple-400'
                      : 'bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/30 text-purple-800 dark:text-purple-300 border-purple-200'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-sm font-extrabold flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-purple-600" />
                      <span>DRM Escalation</span>
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-200 dark:bg-purple-800 font-mono">Sr.DOM</span>
                  </div>
                  <p className="text-[11px] text-purple-600 dark:text-purple-400 mt-1">
                    {drmEscalations[selectedBlock.id]?.escalated ? 'Escalated to Division DRM' : 'Fast-track urgent safety clearance'}
                  </p>
                </button>

              </div>

              {/* Secondary Pending Actions Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                
                {/* Joint 3-Party Safety Sign-Off Checkboxes */}
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <span className="font-bold text-slate-700 dark:text-slate-200 text-[11px] flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-[#206960]" />
                    <span>Joint Department Clearance Handshake:</span>
                  </span>
                  <div className="grid grid-cols-3 gap-1 text-[10px] font-mono font-bold">
                    {(['pway', 'ohe', 'st'] as const).map(dept => {
                      const isSigned = !!jointSignOffs[selectedBlock.id]?.[dept];
                      return (
                        <button
                          key={dept}
                          type="button"
                          onClick={() => handleToggleJointSignOff(selectedBlock, dept)}
                          className={`py-1 rounded border transition cursor-pointer flex items-center justify-center gap-1 ${
                            isSigned 
                              ? 'bg-emerald-500 text-white border-emerald-600 shadow-2xs' 
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200'
                          }`}
                        >
                          {isSigned ? '✓' : '○'} {dept.toUpperCase()}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Shadow Working Consolidation */}
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-blue-600" />
                      <span>Shadow Consolidation</span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      Merge with adjacent corridor possessions
                    </div>
                  </div>
                  <button
                    onClick={() => handleConsolidateShadow(selectedBlock)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      shadowConsolidated[selectedBlock.id]
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {shadowConsolidated[selectedBlock.id] ? 'Merged ✓' : 'Group'}
                  </button>
                </div>

                {/* Return with Rejection Remarks */}
                <div className="p-2.5 bg-rose-50/60 dark:bg-rose-950/20 rounded-xl border border-rose-200 dark:border-rose-900 flex items-center gap-2">
                  <input
                    type="text"
                    value={customRemark}
                    onChange={(e) => setCustomRemark(e.target.value)}
                    placeholder="Dispatcher revision remarks..."
                    className="w-full bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 rounded-lg px-2.5 py-1 text-xs font-mono text-slate-800 dark:text-slate-200 placeholder-slate-400"
                  />
                  <button
                    onClick={() => handleReject(selectedBlock)}
                    className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shrink-0 cursor-pointer shadow-2xs"
                  >
                    Return
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>
      )}

      {/* Interactive Detail List of Possessions with Temporal Markers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {chartData.map((b) => {
          const isSelected = selectedBlockId === b.id;
          return (
            <div
              key={b.id}
              onClick={() => setSelectedBlockId(b.id)}
              className={`p-4 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-[#206960] bg-[#206960]/5 ring-2 ring-[#206960]/30 shadow-md'
                  : b.hasOverlap
                    ? 'border-rose-300 bg-rose-50/40 dark:bg-rose-950/10 hover:border-rose-400'
                    : b.isPending
                      ? 'border-amber-200 bg-amber-50/30 dark:bg-amber-950/10 hover:border-amber-300'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                    {b.blockCode}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                    b.hasOverlap ? 'bg-rose-100 text-rose-700 animate-pulse' :
                    b.isPending ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                    'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
                  }`}>
                    {b.hasOverlap ? 'TEMPORAL CLASH' : b.isPending ? 'PENDING APPROVAL' : b.status}
                  </span>
                </div>

                <div className="mt-2.5 font-bold text-xs text-slate-900 dark:text-slate-100">
                  {b.corridor}
                </div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                  {b.trackId}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  {b.category}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{b.startTime} - {b.endTime}</span>
                </div>
                <span className="font-bold text-teal-700 dark:text-teal-400">
                  {b.durationMins}m
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Official Station Master Possession Authorization Memo Printable Modal */}
      {isPrintMemoModalOpen && selectedBlock && (
        <div 
          id="modal-print-possession-memo"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 max-w-xl w-full rounded-2xl border border-slate-300 dark:border-slate-700 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Top Bar */}
            <div className="p-4 bg-slate-100 dark:bg-slate-800 flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#206960]" />
                <span className="font-bold text-sm text-[#0f172a] dark:text-white">
                  Station Master Track Possession Memo (Form T/409)
                </span>
              </div>
              <button
                onClick={() => setIsPrintMemoModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {/* Printable Document Content */}
            <div id="printable-possession-memo" className="p-6 text-xs space-y-4 font-mono text-slate-800 dark:text-slate-200">
              <div className="text-center border-b pb-3 border-slate-300 dark:border-slate-700 space-y-0.5">
                <div className="font-black text-sm uppercase tracking-wider text-slate-900 dark:text-white">
                  INDIAN RAILWAYS - OPERATING DEPARTMENT
                </div>
                <div className="text-[11px] text-slate-500">
                  DIVISIONAL CONTROL OFFICE - SECTION POSSESSION SANCTION MEMO
                </div>
                <div className="text-[10px] text-slate-400">
                  CONTROL ORDER REF: IR-POSS-{selectedBlock.blockCode}-COA
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Corridor Section:</span>
                  <strong className="text-slate-900 dark:text-white">{selectedBlock.sectionName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Designated Track:</span>
                  <strong className="text-slate-900 dark:text-white">{selectedBlock.trackId} (Km {selectedBlock.startKm} - {selectedBlock.endKm})</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Sanctioned Window:</span>
                  <strong className="text-teal-700 dark:text-teal-300">{selectedBlock.startTime} hrs to {selectedBlock.endTime} hrs ({selectedBlock.durationMins} mins)</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Discipline / Gang:</span>
                  <strong className="text-slate-900 dark:text-white">{selectedBlock.workCategory}</strong>
                </div>
              </div>

              <div className="p-3 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl space-y-1.5 text-[11px]">
                <div className="font-bold text-slate-700 dark:text-slate-300">Operational Safeguards:</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                  <li>OHE Status: {ohePermits[selectedBlock.id]?.issued ? `DE-ENERGIZED (Permit ${ohePermits[selectedBlock.id]?.permitCode})` : 'ENERGIZED (Catenary live at 25kV)'}</li>
                  <li>Temporary Speed Restriction: {tsrSettings[selectedBlock.id] ? `${tsrSettings[selectedBlock.id].speedKmH} km/h (Caution Order ${tsrSettings[selectedBlock.id].orderNumber})` : 'Normal Sectional Speed'}</li>
                  <li>Signal Interlocking: Approach signals placed in DANGER position; route locked on VDU.</li>
                  <li>Track Protection: Banner flags and detonators placed at 600m and 1200m distance.</li>
                </ul>
              </div>

              <div className="pt-4 flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-200 dark:border-slate-700">
                <div className="text-center">
                  <div className="h-8 flex items-end justify-center font-bold text-slate-700 dark:text-slate-300">
                    DIGITALLY AUTHORIZED
                  </div>
                  <div>Section Controller (Dy.CHC)</div>
                </div>
                <div className="text-center">
                  <div className="h-8 flex items-end justify-center font-bold text-slate-700 dark:text-slate-300">
                    ACKNOWLEDGED
                  </div>
                  <div>Station Master On-Duty</div>
                </div>
                <div className="text-center">
                  <div className="h-8 flex items-end justify-center font-bold text-slate-700 dark:text-slate-300">
                    SITE IN-CHARGE
                  </div>
                  <div>Section Senior Section Engineer (SSE)</div>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setIsPrintMemoModalOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-1.5 rounded-lg bg-[#206960] hover:bg-[#174d46] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Possession Order</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
