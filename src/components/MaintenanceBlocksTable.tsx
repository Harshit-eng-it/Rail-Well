import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Clock, 
  Check, 
  ShieldCheck, 
  Layers,
  Search,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  FileText,
  UserCheck,
  Flag,
  Filter,
  MapPin,
  Wrench,
  X,
  RotateCcw,
  CheckSquare,
  Square,
  ShieldAlert,
  Command
} from 'lucide-react';
import { MaintenanceBlock } from '../types';

interface MaintenanceBlocksTableProps {
  blocks: MaintenanceBlock[];
  onApproveBlock: (id: string) => void;
  onBulkApprove?: (ids: string[]) => void;
  onBulkFlag?: (ids: string[], reason?: string, unflag?: boolean) => void;
  onSelectBlock?: (block: MaintenanceBlock) => void;
  onOpenDetails?: (block: MaintenanceBlock) => void;
  onOpenAssign?: (block: MaintenanceBlock) => void;
  onOpenFlag?: (block: MaintenanceBlock) => void;
}

const STATION_DISPLAY_NAMES: Record<string, string> = {
  NDLS: 'NDLS - New Delhi',
  GZB: 'GZB - Ghaziabad Jn',
  ALJN: 'ALJN - Aligarh Jn',
  TDL: 'TDL - Tundla Jn',
  CNB: 'CNB - Kanpur Central',
  PRYJ: 'PRYJ - Prayagraj Jn',
  DLI: 'DLI - Delhi Main',
  NZM: 'NZM - H. Nizamuddin'
};

export const MaintenanceBlocksTable: React.FC<MaintenanceBlocksTableProps> = ({
  blocks,
  onApproveBlock,
  onBulkApprove,
  onBulkFlag,
  onSelectBlock,
  onOpenDetails,
  onOpenAssign,
  onOpenFlag
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStation, setSelectedStation] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED'>('ALL');
  const [justApprovedId, setJustApprovedId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Bulk selection state
  const [selectedBlockIds, setSelectedBlockIds] = useState<Set<string>>(new Set());
  const [isBulkFlagModalOpen, setIsBulkFlagModalOpen] = useState(false);
  const [bulkFlagReason, setBulkFlagReason] = useState('Operational caution: Dense corridor traffic requires dynamic clearance buffer');
  const searchRef = React.useRef<HTMLInputElement | null>(null);

  // Global Keyboard Shortcuts (Cmd+K to search, Esc to clear selection/close modal)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
      if (e.key === 'Escape') {
        if (isBulkFlagModalOpen) {
          setIsBulkFlagModalOpen(false);
        } else if (selectedBlockIds.size > 0) {
          setSelectedBlockIds(new Set());
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBulkFlagModalOpen, selectedBlockIds]);

  useEffect(() => {
    const handleGlobalClick = () => {
      setOpenMenuId(null);
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  // Compute pending vs approved counts
  const { pendingCount, approvedCount } = useMemo(() => {
    let pending = 0;
    let approved = 0;
    blocks.forEach((b) => {
      if (b.status === 'SCHEDULED' || b.coaSynced) {
        approved++;
      } else {
        pending++;
      }
    });
    return { pendingCount: pending, approvedCount: approved };
  }, [blocks]);

  // Extract unique stations dynamically from the dataset
  const stationOptions = useMemo(() => {
    const stationSet = new Set<string>();
    blocks.forEach((b) => {
      if (b.fromStationCode) stationSet.add(b.fromStationCode);
      if (b.toStationCode) stationSet.add(b.toStationCode);
    });
    return Array.from(stationSet).sort();
  }, [blocks]);

  // Extract unique work categories dynamically from the dataset
  const categoryOptions = useMemo(() => {
    const catSet = new Set<string>();
    blocks.forEach((b) => {
      if (b.workCategory) catSet.add(b.workCategory);
    });
    return Array.from(catSet).sort();
  }, [blocks]);

  // Filter & sort maintenance blocks according to search query, station, category, priority, and status.
  // In 'ALL' mode, pending slots are prioritized at the top, so approving an item shifts it down
  // to the scheduled section while remaining pending items smoothly rearrange upwards!
  const filteredBlocks = useMemo(() => {
    const list = blocks.filter((b) => {
      // 1. Status Filter
      const isApproved = b.status === 'SCHEDULED' || b.coaSynced;
      if (statusFilter === 'PENDING' && isApproved) return false;
      if (statusFilter === 'APPROVED' && !isApproved) return false;

      // 2. Text Search Filter (station name, section, track, block code, supervisor, crew)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          b.sectionName.toLowerCase().includes(q) ||
          b.blockCode.toLowerCase().includes(q) ||
          b.trackId.toLowerCase().includes(q) ||
          b.workCategory.toLowerCase().includes(q) ||
          (b.fromStationCode && b.fromStationCode.toLowerCase().includes(q)) ||
          (b.toStationCode && b.toStationCode.toLowerCase().includes(q)) ||
          (b.supervisorBadge && b.supervisorBadge.toLowerCase().includes(q)) ||
          (b.assignedCrew && b.assignedCrew.toLowerCase().includes(q));
        if (!matchesSearch) return false;
      }

      // 3. Station Filter
      if (selectedStation !== 'ALL') {
        const matchesStation =
          b.fromStationCode === selectedStation ||
          b.toStationCode === selectedStation ||
          b.sectionName.toUpperCase().includes(selectedStation);
        if (!matchesStation) return false;
      }

      // 4. Work Category Filter
      if (selectedCategory !== 'ALL') {
        if (b.workCategory !== selectedCategory) return false;
      }

      // 5. Priority Score Filter
      if (selectedPriority !== 'ALL') {
        if (selectedPriority === '95_PLUS' && b.priorityScore < 95) return false;
        if (selectedPriority === '90_PLUS' && b.priorityScore < 90) return false;
        if (selectedPriority === '85_89' && (b.priorityScore < 85 || b.priorityScore >= 90)) return false;
        if (selectedPriority === 'UNDER_85' && b.priorityScore >= 85) return false;
      }

      return true;
    });

    // Sort order: Pending items first (by priority score descending), then approved items (by priority descending).
    return list.sort((a, b) => {
      const aApproved = a.status === 'SCHEDULED' || a.coaSynced;
      const bApproved = b.status === 'SCHEDULED' || b.coaSynced;
      if (aApproved !== bApproved) {
        return aApproved ? 1 : -1;
      }
      return b.priorityScore - a.priorityScore;
    });
  }, [blocks, searchQuery, selectedStation, selectedCategory, selectedPriority, statusFilter]);

  const hasActiveFilters = 
    searchQuery.trim() !== '' || 
    selectedStation !== 'ALL' || 
    selectedCategory !== 'ALL' || 
    selectedPriority !== 'ALL' ||
    statusFilter !== 'ALL';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStation('ALL');
    setSelectedCategory('ALL');
    setSelectedPriority('ALL');
    setStatusFilter('ALL');
  };

  const handleApproveWithAnimation = (blockId: string) => {
    setJustApprovedId(blockId);
    onApproveBlock(blockId);
    setTimeout(() => {
      setJustApprovedId((prev) => (prev === blockId ? null : prev));
    }, 1200);
  };

  // Bulk Selection Helpers
  const isAllSelected = useMemo(() => {
    if (filteredBlocks.length === 0) return false;
    return filteredBlocks.every((b) => selectedBlockIds.has(b.id));
  }, [filteredBlocks, selectedBlockIds]);

  const isIndeterminate = useMemo(() => {
    if (filteredBlocks.length === 0) return false;
    const count = filteredBlocks.filter((b) => selectedBlockIds.has(b.id)).length;
    return count > 0 && count < filteredBlocks.length;
  }, [filteredBlocks, selectedBlockIds]);

  const selectedHasFlagged = useMemo(() => {
    return filteredBlocks.some((b) => selectedBlockIds.has(b.id) && b.flagged);
  }, [filteredBlocks, selectedBlockIds]);

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedBlockIds((prev) => {
        const next = new Set(prev);
        filteredBlocks.forEach((b) => next.delete(b.id));
        return next;
      });
    } else {
      setSelectedBlockIds((prev) => {
        const next = new Set(prev);
        filteredBlocks.forEach((b) => next.add(b.id));
        return next;
      });
    }
  };

  const handleToggleRow = (blockId: string, e: React.MouseEvent | React.ChangeEvent) => {
    e.stopPropagation();
    setSelectedBlockIds((prev) => {
      const next = new Set(prev);
      if (next.has(blockId)) {
        next.delete(blockId);
      } else {
        next.add(blockId);
      }
      return next;
    });
  };

  const handleBulkApprove = () => {
    const ids = Array.from(selectedBlockIds);
    if (ids.length === 0) return;

    ids.forEach((id) => setJustApprovedId(id));

    if (onBulkApprove) {
      onBulkApprove(ids);
    } else {
      ids.forEach((id) => onApproveBlock(id));
    }

    setSelectedBlockIds(new Set());
    setTimeout(() => {
      setJustApprovedId(null);
    }, 1200);
  };

  const handleConfirmBulkFlag = () => {
    const ids = Array.from(selectedBlockIds);
    if (ids.length === 0) return;

    if (onBulkFlag) {
      onBulkFlag(ids, bulkFlagReason, false);
    }
    setIsBulkFlagModalOpen(false);
    setSelectedBlockIds(new Set());
  };

  const handleBulkUnflag = () => {
    const ids = Array.from(selectedBlockIds);
    if (ids.length === 0) return;

    if (onBulkFlag) {
      onBulkFlag(ids, undefined, true);
    }
    setSelectedBlockIds(new Set());
  };

  return (
    <div 
      id="bottom-section-left-ai-blocks-table" 
      className="bg-[#ffffff] rounded-xl border border-[#DCE1DB] shadow-xs flex flex-col h-full overflow-hidden"
    >
      {/* Header Bar */}
      <div className="p-4 border-b border-[#DCE1DB] bg-[#ffffff] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-[#741552]/10 text-[#741552] border border-[#741552]/20">
            <Sparkles className="w-4 h-4 text-[#741552]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0f172a] flex items-center gap-2">
              AI-Recommended Maintenance Blocks
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#741552]/10 text-[#741552] font-bold">
                {filteredBlocks.length} of {blocks.length} Slots
              </span>
            </h3>
            <p className="text-xs text-slate-500 font-normal">
              Algorithmically calculated safe possession gaps between train paths
            </p>
          </div>
        </div>

        {/* Quick status count */}
        {hasActiveFilters && (
          <button
            id="btn-reset-filters-header"
            onClick={handleResetFilters}
            className="text-[11px] text-[#206960] hover:text-[#174d46] font-semibold flex items-center gap-1 self-start sm:self-center transition"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div 
        id="maintenance-blocks-filter-bar" 
        className="p-3 bg-[#f8fafc] border-b border-[#DCE1DB] space-y-2.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
          
          {/* 1. Text Search Input */}
          <div className="lg:col-span-4 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchRef}
              id="input-search-maintenance-blocks"
              type="text"
              placeholder="Search station, track, code... (⌘K)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#DCE1DB] text-xs text-[#0f172a] pl-8.5 pr-14 py-1.5 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#206960] transition placeholder:text-slate-400"
            />
            <span className="absolute right-7 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-400 border border-slate-200 pointer-events-none">
              ⌘K
            </span>
            {searchQuery && (
              <button
                id="btn-clear-search-query"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                title="Clear text search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* 2. Station Filter */}
          <div className="lg:col-span-3 relative">
            <div className="relative flex items-center">
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <select
                id="select-station-filter"
                value={selectedStation}
                onChange={(e) => setSelectedStation(e.target.value)}
                className={`w-full bg-white border text-xs pl-8 pr-6 py-1.5 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#206960] transition appearance-none font-medium cursor-pointer ${
                  selectedStation !== 'ALL'
                    ? 'border-[#206960] text-[#206960] font-bold bg-[#206960]/5'
                    : 'border-[#DCE1DB] text-slate-700'
                }`}
              >
                <option value="ALL">All Stations</option>
                {stationOptions.map((stn) => (
                  <option key={stn} value={stn}>
                    {STATION_DISPLAY_NAMES[stn] || stn}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[9px]">
                ▼
              </div>
            </div>
          </div>

          {/* 3. Work Category Filter */}
          <div className="lg:col-span-3 relative">
            <div className="relative flex items-center">
              <Wrench className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <select
                id="select-category-filter"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={`w-full bg-white border text-xs pl-8 pr-6 py-1.5 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#206960] transition appearance-none font-medium cursor-pointer truncate ${
                  selectedCategory !== 'ALL'
                    ? 'border-[#206960] text-[#206960] font-bold bg-[#206960]/5'
                    : 'border-[#DCE1DB] text-slate-700'
                }`}
              >
                <option value="ALL">All Work Categories</option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[9px]">
                ▼
              </div>
            </div>
          </div>

          {/* 4. Priority Score Filter */}
          <div className="lg:col-span-2 relative">
            <div className="relative flex items-center">
              <Sparkles className="w-3.5 h-3.5 text-[#741552] absolute left-2.5 pointer-events-none" />
              <select
                id="select-priority-filter"
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className={`w-full bg-white border text-xs pl-8 pr-6 py-1.5 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#741552] transition appearance-none font-medium cursor-pointer ${
                  selectedPriority !== 'ALL'
                    ? 'border-[#741552] text-[#741552] font-bold bg-[#741552]/5'
                    : 'border-[#DCE1DB] text-slate-700'
                }`}
              >
                <option value="ALL">All Scores</option>
                <option value="95_PLUS">Score 95+ (Critical)</option>
                <option value="90_PLUS">Score 90+ (High Safe)</option>
                <option value="85_89">Score 85 - 89 (Medium)</option>
                <option value="UNDER_85">Score &lt; 85 (Standard)</option>
              </select>
              <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[9px]">
                ▼
              </div>
            </div>
          </div>

        </div>

        {/* Status Filter Tabs & Layout Animation Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/60">
          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 text-xs font-semibold">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-0.5">
              Queue:
            </span>
            <button
              id="tab-filter-status-all"
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition flex items-center gap-1.5 ${
                statusFilter === 'ALL'
                  ? 'bg-[#0f172a] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span>All Slots</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                statusFilter === 'ALL' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {blocks.length}
              </span>
            </button>

            <button
              id="tab-filter-status-pending"
              type="button"
              onClick={() => setStatusFilter('PENDING')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition flex items-center gap-1.5 ${
                statusFilter === 'PENDING'
                  ? 'bg-[#d97706] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span>Pending</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                statusFilter === 'PENDING' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
              }`}>
                {pendingCount}
              </span>
            </button>

            <button
              id="tab-filter-status-approved"
              type="button"
              onClick={() => setStatusFilter('APPROVED')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition flex items-center gap-1.5 ${
                statusFilter === 'APPROVED'
                  ? 'bg-[#206960] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>Approved & Synced</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                statusFilter === 'APPROVED' ? 'bg-white/20 text-white' : 'bg-teal-100 text-teal-800'
              }`}>
                {approvedCount}
              </span>
            </button>
          </div>

          <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1 hidden sm:flex">
            <Sparkles className="w-3 h-3 text-[#741552]" />
            <span>Pending items prioritized; approval smoothly rearranges queue</span>
          </div>
        </div>

        {/* Active Filter Chips & Summary */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-slate-600 border-t border-slate-200/60">
            <span className="font-semibold text-slate-400 text-[10px] uppercase tracking-wider mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-slate-400" />
              Active:
            </span>

            {statusFilter !== 'ALL' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 text-white font-bold shadow-2xs">
                Status: <span>{statusFilter === 'PENDING' ? 'Pending Approval' : 'Approved'}</span>
                <button
                  onClick={() => setStatusFilter('ALL')}
                  className="text-slate-300 hover:text-white ml-0.5"
                  title="Show all status"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-medium shadow-2xs">
                Keyword: <strong className="text-[#0f172a]">"{searchQuery}"</strong>
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-600 ml-0.5"
                  title="Remove query filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedStation !== 'ALL' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#206960]/10 border border-[#206960]/30 text-[#206960] font-bold shadow-2xs">
                Station: <span>{selectedStation}</span>
                <button
                  onClick={() => setSelectedStation('ALL')}
                  className="text-[#206960] hover:text-[#174d46] ml-0.5"
                  title="Remove station filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedCategory !== 'ALL' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#206960]/10 border border-[#206960]/30 text-[#206960] font-bold shadow-2xs truncate max-w-[200px]">
                Category: <span className="truncate">{selectedCategory}</span>
                <button
                  onClick={() => setSelectedCategory('ALL')}
                  className="text-[#206960] hover:text-[#174d46] ml-0.5 shrink-0"
                  title="Remove category filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedPriority !== 'ALL' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#741552]/10 border border-[#741552]/30 text-[#741552] font-bold shadow-2xs">
                Priority: <span>
                  {selectedPriority === '95_PLUS' ? '95+' : selectedPriority === '90_PLUS' ? '90+' : selectedPriority === '85_89' ? '85-89' : '<85'}
                </span>
                <button
                  onClick={() => setSelectedPriority('ALL')}
                  className="text-[#741552] hover:text-[#5d1041] ml-0.5"
                  title="Remove priority filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            <button
              id="btn-clear-all-chips"
              onClick={handleResetFilters}
              className="ml-auto text-[10px] font-bold text-slate-500 hover:text-slate-800 underline transition"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Floating Bulk Actions Toolbar */}
      {selectedBlockIds.size > 0 && (
        <div 
          id="bulk-actions-toolbar"
          className="mx-3 my-2 p-2 px-3 rounded-lg bg-[#0f172a] text-white text-xs shadow-md flex flex-wrap items-center justify-between gap-2 border border-slate-700 animate-in fade-in duration-150"
        >
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/20 text-white font-bold font-mono text-[11px]">
              <CheckSquare className="w-3.5 h-3.5 text-[#206960]" />
              {selectedBlockIds.size} Selected
            </span>
            <span className="text-slate-300 text-[11px] hidden sm:inline">
              Apply bulk operations to chosen possession slots
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Bulk Approve */}
            <button
              id="btn-bulk-approve"
              type="button"
              onClick={handleBulkApprove}
              className="px-3 py-1 rounded-md bg-[#206960] hover:bg-[#174d46] text-white font-bold text-xs shadow-2xs transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
              title="Approve all selected maintenance slots"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Approve ({selectedBlockIds.size})</span>
            </button>

            {/* Bulk Flag */}
            <button
              id="btn-bulk-flag"
              type="button"
              onClick={() => setIsBulkFlagModalOpen(true)}
              className="px-3 py-1 rounded-md bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold text-xs shadow-2xs transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
              title="Flag selected blocks for operational caution"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Flag ({selectedBlockIds.size})</span>
            </button>

            {/* Clear Flags */}
            {selectedHasFlagged && (
              <button
                id="btn-bulk-unflag"
                type="button"
                onClick={handleBulkUnflag}
                className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition flex items-center gap-1 cursor-pointer"
                title="Clear operational flags on selected blocks"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear Flags</span>
              </button>
            )}

            {/* Deselect All */}
            <button
              id="btn-bulk-deselect"
              type="button"
              onClick={() => setSelectedBlockIds(new Set())}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer ml-1"
              title="Deselect all (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Table Content with smooth motion layout-shift animations */}
      <div className="overflow-x-auto grow">
        <table className="w-full text-left border-collapse table-fixed">
          <thead>
            <tr className="border-b border-[#DCE1DB] bg-[#f8fafc] text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 pl-3.5 pr-1 w-[38px] text-center">
                <input
                  id="checkbox-select-all-blocks"
                  type="checkbox"
                  checked={isAllSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = isIndeterminate;
                  }}
                  onChange={handleToggleSelectAll}
                  className="w-4 h-4 rounded border-slate-300 text-[#206960] focus:ring-[#206960]/30 cursor-pointer"
                  title={isAllSelected ? 'Deselect all blocks' : 'Select all blocks'}
                />
              </th>
              <th className="py-2.5 px-3 w-[37%]">Section & Work</th>
              <th className="py-2.5 px-3 w-[25%]">Proposed Time Window</th>
              <th className="py-2.5 px-3 w-[18%]">Priority Score</th>
              <th className="py-2.5 px-4 text-right w-[16%]">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredBlocks.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                      <Filter className="w-5 h-5" />
                    </div>
                    <p className="font-bold text-slate-700 text-sm">
                      No maintenance blocks match your filters
                    </p>
                    <p className="text-xs text-slate-400 text-center">
                      Try selecting a different station, clearing the work category filter, or broadening the priority score range.
                    </p>
                    {hasActiveFilters && (
                      <button
                        id="btn-reset-filters-empty"
                        onClick={handleResetFilters}
                        className="mt-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset All Filters</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              <AnimatePresence initial={false}>
                {filteredBlocks.map((block, index) => {
                  const isApproved = block.status === 'SCHEDULED' || block.coaSynced;
                  const hasConflict = block.riskLevel === 'conflict' && !isApproved;
                  const isMenuOpen = openMenuId === block.id;
                  const opensUpward = index >= filteredBlocks.length - 2 && filteredBlocks.length > 2;
                  const isJustApproved = justApprovedId === block.id;

                  return (
                    <motion.tr 
                      key={block.id}
                      layout="position"
                      layoutId={`block-row-${block.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ 
                        opacity: 1, 
                        y: 0,
                        backgroundColor: isJustApproved 
                          ? 'rgba(13, 148, 136, 0.15)' 
                          : isApproved 
                          ? 'rgba(13, 148, 136, 0.04)' 
                          : block.flagged 
                          ? 'rgba(220, 38, 38, 0.04)' 
                          : 'rgba(255, 255, 255, 1)'
                      }}
                      exit={{ 
                        opacity: 0, 
                        y: -10, 
                        scale: 0.98,
                        transition: { duration: 0.22, ease: 'easeOut' }
                      }}
                      transition={{
                        layout: {
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                          mass: 0.8
                        },
                        opacity: { duration: 0.2 },
                        backgroundColor: { duration: 0.3 }
                      }}
                      id={`row-ai-block-${block.id.toLowerCase()}`}
                      onClick={() => {
                        if (onSelectBlock) onSelectBlock(block);
                        else onOpenDetails?.(block);
                      }}
                      className={`hover:bg-[#f8fafc] transition-colors cursor-pointer border-b border-slate-100 ${
                        isApproved ? 'bg-[#206960]/5' : ''
                      } ${block.flagged ? 'bg-[#dc2626]/5' : ''}`}
                    >
                      {/* Checkbox Column */}
                      <td 
                        className="py-3 pl-3.5 pr-1 text-center" 
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          id={`checkbox-block-${block.id.toLowerCase()}`}
                          type="checkbox"
                          checked={selectedBlockIds.has(block.id)}
                          onChange={(e) => handleToggleRow(block.id, e)}
                          className="w-4 h-4 rounded border-slate-300 text-[#206960] focus:ring-[#206960]/30 cursor-pointer"
                          aria-label={`Select maintenance block ${block.blockCode}`}
                        />
                      </td>

                      {/* Section */}
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono font-bold text-[#0f172a]">
                            {block.blockCode}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {block.trackId}
                          </span>
                          {block.flagged && (
                            <span 
                              id={`flag-badge-${block.id.toLowerCase()}`}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#dc2626]/10 text-[#dc2626] border border-[#dc2626]/20 shrink-0"
                              title={block.flagReason || 'Flagged by Controller'}
                            >
                              <Flag className="w-2.5 h-2.5 fill-[#dc2626]" />
                              Flagged
                            </span>
                          )}
                          {block.assignedCrew && (
                            <span 
                              id={`crew-badge-${block.id.toLowerCase()}`}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#741552]/10 text-[#741552] border border-[#741552]/20 truncate max-w-[130px]"
                              title={`Crew: ${block.assignedCrew}`}
                            >
                              <UserCheck className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">{block.assignedCrew}</span>
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-slate-800 mt-0.5 truncate">
                          {block.sectionName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-normal truncate">
                          {block.workCategory}
                        </div>
                      </td>

                      {/* Proposed Time Window */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 font-mono font-bold text-[#0f172a] text-xs">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{block.startTime} - {block.endTime} IST</span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-normal block truncate">
                          Duration: {block.durationMins} mins allocation
                        </span>
                      </td>

                      {/* Priority Score (Purple #741552 highlight) */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-[#741552]/10 text-[#741552] border border-[#741552]/20 flex items-center justify-center font-mono font-extrabold text-xs shrink-0">
                            {block.priorityScore}
                          </div>
                          <div className="text-[11px] leading-tight">
                            {hasConflict ? (
                              <span className="text-[#dc2626] font-bold flex items-center gap-1">
                                <AlertCircle className="w-3 h-3 text-[#dc2626]" />
                                Risk Conflict
                              </span>
                            ) : (
                              <span className="text-[#206960] font-bold flex items-center gap-1">
                                <Check className="w-3 h-3 text-[#206960]" />
                                Optimal Slot
                              </span>
                            )}
                            <span className="text-[10px] text-slate-400 block">AI Verified</span>
                          </div>
                        </div>
                      </td>

                      {/* Approve Button & Quick Actions Menu */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isApproved ? (
                            <motion.span 
                              initial={{ scale: 0.9, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              id={`badge-block-approved-${block.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#206960]/15 text-[#206960] border border-[#206960]/30 text-xs font-bold font-mono shadow-2xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#206960]" />
                              Approved
                            </motion.span>
                          ) : (
                            <button
                              id={`btn-approve-block-${block.id}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApproveWithAnimation(block.id);
                              }}
                              className="px-3 py-1 rounded-lg bg-[#206960] hover:bg-[#174d46] text-white font-bold text-xs shadow-2xs transition active:scale-95 inline-flex items-center gap-1 cursor-pointer"
                              title="Approve maintenance possession"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}

                          {/* Quick Actions Menu Trigger */}
                          <div className="relative inline-block text-left">
                            <button
                              id={`btn-quick-actions-${block.id.toLowerCase()}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuId(isMenuOpen ? null : block.id);
                              }}
                              className={`p-1.5 rounded-lg border transition flex items-center justify-center ${
                                isMenuOpen
                                  ? 'bg-slate-200 border-slate-300 text-slate-900 ring-2 ring-[#206960]/30 shadow-xs'
                                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                              }`}
                              title="Quick Actions"
                              aria-label="Quick Actions"
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>

                            {/* Quick Actions Dropdown Menu */}
                            {isMenuOpen && (
                              <div 
                                id={`menu-quick-actions-${block.id.toLowerCase()}`}
                                className={`absolute right-0 ${
                                  opensUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                               } w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-40 text-left animate-in fade-in zoom-in-95 duration-100`}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-0.5">
                                  Quick Actions
                                </div>

                                {/* 1. Details */}
                                <button
                                  id={`action-details-${block.id.toLowerCase()}`}
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenDetails?.(block);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#206960] flex items-center gap-2 transition"
                                >
                                  <FileText className="w-3.5 h-3.5 text-[#206960]" />
                                  <span>Details</span>
                                </button>

                                {/* 2. Assign */}
                                <button
                                  id={`action-assign-${block.id.toLowerCase()}`}
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenAssign?.(block);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#741552] flex items-center gap-2 transition"
                                >
                                  <UserCheck className="w-3.5 h-3.5 text-[#741552]" />
                                  <span>Assign</span>
                                </button>

                                {/* 3. Flag */}
                                <button
                                  id={`action-flag-${block.id.toLowerCase()}`}
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenFlag?.(block);
                                  }}
                                  className={`w-full px-3 py-1.5 text-xs font-semibold flex items-center gap-2 transition ${
                                    block.flagged
                                      ? 'text-[#dc2626] hover:bg-[#dc2626]/5'
                                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#dc2626]'
                                  }`}
                                >
                                  <Flag className={`w-3.5 h-3.5 ${block.flagged ? 'text-[#dc2626] fill-[#dc2626]' : 'text-slate-400'}`} />
                                  <span>{block.flagged ? 'Modify / Clear Flag' : 'Flag'}</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-[#f8fafc] border-t border-[#DCE1DB] text-xs text-slate-500 flex items-center justify-between">
        <span className="text-[11px]">
          Approved blocks automatically lock slot possession into Indian Railways COA.
        </span>
        <span className="font-mono text-[10px] text-slate-400">
          Showing {filteredBlocks.length} recommendations
        </span>
      </div>

      {/* Bulk Flag Modal Dialog */}
      {isBulkFlagModalOpen && (
        <div 
          id="modal-bulk-flag"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsBulkFlagModalOpen(false)}
        >
          <div 
            className="bg-white rounded-xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-[#dc2626]/5">
              <div className="flex items-center gap-2 text-[#dc2626]">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="font-bold text-sm text-[#0f172a]">
                  Bulk Flag {selectedBlockIds.size} Maintenance Slots
                </h3>
              </div>
              <button
                id="btn-close-bulk-flag-modal"
                onClick={() => setIsBulkFlagModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <p className="text-slate-600">
                Flagging highlights these slots across Section Controllers and Indian Railways COA dispatchers with an operational caution advisory.
              </p>

              <div>
                <label className="block font-bold text-slate-700 mb-1 text-[11px] uppercase tracking-wider">
                  Reason for Bulk Flag / Caution Note:
                </label>
                <textarea
                  id="textarea-bulk-flag-reason"
                  rows={3}
                  value={bulkFlagReason}
                  onChange={(e) => setBulkFlagReason(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-xs text-[#0f172a] focus:ring-2 focus:ring-[#dc2626] focus:outline-hidden"
                  placeholder="State reason for restriction or controller caution..."
                />
              </div>

              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px] text-slate-500">
                Tip: Press <kbd className="font-mono bg-white px-1 py-0.5 border rounded">Esc</kbd> anytime to dismiss this modal.
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                id="btn-cancel-bulk-flag"
                type="button"
                onClick={() => setIsBulkFlagModalOpen(false)}
                className="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-200 font-semibold text-xs transition"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-bulk-flag"
                type="button"
                onClick={handleConfirmBulkFlag}
                className="px-4 py-1.5 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold text-xs shadow-2xs transition"
              >
                Apply Flag to {selectedBlockIds.size} Slots
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
