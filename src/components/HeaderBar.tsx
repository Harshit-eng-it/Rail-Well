import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, 
  Layers, 
  Activity, 
  Radio, 
  Clock,
  Download,
  Plus,
  RefreshCw,
  Shuffle,
  AlertOctagon,
  FlaskConical
} from 'lucide-react';
import { DIVISIONS } from '../data/mockData';
import { BackgroundSelector, BackgroundConfig } from './BackgroundSelector';

interface HeaderBarProps {
  selectedDivisionId: string;
  onSelectDivision: (id: string) => void;
  activeBlocksCount: number;
  efficiencyRate?: number;
  onRequestBlock: () => void;
  onExportSchedule?: () => void;
  backgroundConfig: BackgroundConfig;
  onUpdateBackground: (config: Partial<BackgroundConfig>) => void;
  onResetBackground: () => void;
  onShuffleTelemetry?: () => void;
  isAutoShuffling?: boolean;
  onToggleAutoShuffle?: () => void;
  unresolvedConflictsCount?: number;
  onOpenConflictModal?: () => void;
  onLoadGoldenDemo?: () => void;
  isDemoMode?: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  selectedDivisionId,
  onSelectDivision,
  activeBlocksCount,
  efficiencyRate = 97.4,
  onRequestBlock,
  onExportSchedule,
  backgroundConfig,
  onUpdateBackground,
  onResetBackground,
  onShuffleTelemetry,
  isAutoShuffling = true,
  onToggleAutoShuffle,
  unresolvedConflictsCount = 0,
  onOpenConflictModal,
  onLoadGoldenDemo,
  isDemoMode = false
}) => {
  const [istTime, setIstTime] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      const secs = String(now.getSeconds()).padStart(2, '0');
      setIstTime(`${hours}:${mins}:${secs} IST`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentDiv = DIVISIONS.find(d => d.id === selectedDivisionId) || DIVISIONS[0];

  return (
    <header 
      id="main-app-header-bar" 
      className="sticky top-0 z-30 bg-[#ffffff] border-b border-[#DCE1DB] px-4 lg:px-6 py-3 shadow-xs"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Left: System Title & Division Selector */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
          {/* Logo Mark */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#741552] text-white flex items-center justify-center font-black tracking-wider text-xs border border-[#741552]/20 shadow-xs">
              <span className="text-[#EDE8EB]">RW</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm lg:text-base font-extrabold text-[#0f172a] tracking-tight">
                  Rail - Well
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#EDE8EB] text-[#741552] border border-[#DCE1DB]">
                  Indian Railways
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                AI-Powered Railway Block Planning & De-confliction Engine
              </p>
            </div>
          </div>

          {/* Division Selector Dropdown */}
          <div className="relative ml-0 sm:ml-2">
            <select
              id="division-selector-dropdown"
              value={selectedDivisionId}
              onChange={(e) => onSelectDivision(e.target.value)}
              className="appearance-none bg-[#ffffff] hover:bg-slate-100 text-xs font-semibold text-[#0f172a] pl-3 pr-8 py-1.5 rounded-lg border border-[#DCE1DB] focus:outline-hidden focus:ring-2 focus:ring-[#741552] cursor-pointer shadow-2xs transition"
              aria-label="Select Railway Division"
            >
              {DIVISIONS.map((div) => (
                <option key={div.id} value={div.id}>
                  {div.name} ({div.zone.split(' ')[0]})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Right: Status Pills & Action */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          
          {/* Status Pill 1: Active Maintenance Blocks (Genoa #206960) with interactive zoom/glow */}
          <button 
            id="status-pill-active-blocks"
            type="button"
            onClick={() => {
              if ((window as any).appendTerminalLog) {
                (window as any).appendTerminalLog('INFO', `Status Check: ${activeBlocksCount} active maintenance possessions currently synchronized with COA central.`);
              }
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#206960]/10 text-[#206960] border border-[#206960]/20 text-xs font-bold shadow-2xs hover:scale-105 hover:bg-[#206960]/15 hover:shadow-xs active:scale-95 transition-all duration-200 cursor-pointer text-left"
            title="Click to check active maintenance logs"
          >
            <Layers className="w-3.5 h-3.5 text-[#206960]" />
            <span>Active Blocks:</span>
            <span className="font-mono text-xs px-1.5 py-0.2 rounded bg-[#206960] text-white">
              {activeBlocksCount}
            </span>
          </button>

          {/* Status Pill 2: Network Efficiency % with hover zoom & custom green backdrop */}
          <button 
            id="status-pill-network-efficiency"
            type="button"
            onClick={() => {
              if ((window as any).appendTerminalLog) {
                (window as any).appendTerminalLog('INFO', `Telemetry: Current division dispatcher efficiency factor registered at ${currentDiv.efficiencyRate || efficiencyRate}%.`);
              }
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 text-[#0f172a] border border-[#DCE1DB] text-xs font-bold shadow-2xs hover:scale-105 hover:bg-[#206960]/5 hover:border-[#206960]/30 hover:shadow-xs active:scale-95 transition-all duration-200 cursor-pointer text-left"
            title="Click to inspect telemetry efficiency"
          >
            <Activity className="w-3.5 h-3.5 text-[#206960]" />
            <span className="text-slate-500 font-medium">Efficiency:</span>
            <span className="font-mono text-xs font-bold text-[#0f172a]">
              {currentDiv.efficiencyRate || efficiencyRate}%
            </span>
          </button>

          {/* Status Pill 3: COA Sync Status - interactive live synchronization trigger */}
          <button 
            id="status-pill-coa-sync"
            type="button"
            onClick={() => {
              if (isSyncing) return;
              setIsSyncing(true);
              if ((window as any).appendTerminalLog) {
                (window as any).appendTerminalLog('SYSTEM', 'Transmitting COA Sync Request block sequence...');
              }
              setTimeout(() => {
                setIsSyncing(false);
                if ((window as any).appendTerminalLog) {
                  (window as any).appendTerminalLog('SUCCESS', 'COA Central Sync SUCCESS. Handshake latency is 32ms.');
                }
              }, 1200);
            }}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-slate-700 border border-[#DCE1DB] text-xs font-bold shadow-2xs hover:scale-105 hover:border-[#206960]/40 hover:bg-slate-50 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            title="Click to execute manual COA Sync Request block"
          >
            {isSyncing ? (
              <RefreshCw className="w-3.5 h-3.5 text-[#206960] animate-spin" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-[#206960] animate-pulse"></span>
            )}
            <span className="font-bold text-[#0f172a]">{isSyncing ? 'Syncing...' : 'COA Sync:'}</span>
            <span className="text-[#206960] font-bold">{isSyncing ? 'Active' : 'Live Online'}</span>
          </button>



          {/* Real-Time IST Time Clock */}
          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#ffffff] text-slate-600 border border-[#DCE1DB] text-xs font-mono">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>{istTime || '07:20:00 IST'}</span>
          </div>

          {/* Emergency Conflicts Intervention Button */}
          {onOpenConflictModal && (
            <button
              id="btn-header-emergency-conflicts"
              type="button"
              onClick={onOpenConflictModal}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer shadow-xs ${
                unresolvedConflictsCount > 0
                  ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse border border-rose-500 ring-2 ring-rose-500/40'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
              }`}
              title="Open Train Conflict Intervention Screen (Freezes background simulation)"
            >
              <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Emergency Clashes:</span>
              <span className="font-mono text-xs px-1.5 py-0.2 rounded bg-white/20 text-white font-bold">
                {unresolvedConflictsCount}
              </span>
            </button>
          )}

          {/* Background Customizer Selector */}
          <BackgroundSelector
            currentConfig={backgroundConfig}
            onUpdateConfig={onUpdateBackground}
            onReset={onResetBackground}
          />

          {/* One-Click Golden Demo Loader */}
          {onLoadGoldenDemo && (
            <button
              id="btn-load-golden-demo"
              type="button"
              onClick={onLoadGoldenDemo}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-2xs transition active:scale-98 cursor-pointer border ${
                isDemoMode
                  ? 'bg-[#206960] text-white border-[#206960]'
                  : 'bg-[#206960]/10 hover:bg-[#206960]/20 text-[#206960] border-[#206960]/30'
              }`}
              title="Load deterministic 6-section Golden Demo scenario (SEC-01 to SEC-06, 4 trains, 2 blocks, 3 seeded conflicts)"
            >
              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
              <span>{isDemoMode ? 'Golden Demo Active' : 'Load Golden Demo'}</span>
            </button>
          )}

          {/* Request Block CTA Button */}
          <button
            id="btn-header-request-block"
            onClick={onRequestBlock}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#741552] hover:bg-[#5a0f3e] text-white text-xs font-bold shadow-2xs transition active:scale-98 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Request Block</span>
          </button>
        </div>

      </div>
    </header>
  );
};
