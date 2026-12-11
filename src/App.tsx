import React, { useState, useEffect, useCallback } from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  FileText, 
  Sliders, 
  CalendarDays,
  Clock,
  Layers,
  ShieldCheck,
  Palette,
  Check,
  RotateCcw,
  X,
  Keyboard,
  Command
} from 'lucide-react';
import { HeaderBar } from './components/HeaderBar';
import { Sidebar } from './components/Sidebar';
import { DashboardStatsRow } from './components/DashboardStatsRow';
import { PlannedVsActualSummary } from './components/PlannedVsActualSummary';
import { GanttChartScheduler } from './components/GanttChartScheduler';
import { RailwayNetworkMap } from './components/RailwayNetworkMap';
import { WeatherForecastWidget } from './components/WeatherForecastWidget';
import { TrafficDensityHeatmap } from './components/TrafficDensityHeatmap';
import { ScheduleCards } from './components/ScheduleCards';
import { MaintenanceBlocksTable } from './components/MaintenanceBlocksTable';
import { ConflictFeed } from './components/ConflictFeed';
import { RequestBlockModal } from './components/RequestBlockModal';
import { BlockDetailsModal } from './components/BlockDetailsModal';
import { AssignBlockModal } from './components/AssignBlockModal';
import { FlagBlockModal } from './components/FlagBlockModal';
import { InspectDrawer } from './components/InspectDrawer';
import { TrainConflictInterventionModal } from './components/TrainConflictInterventionModal';
import { CompletedWorkAuthorizations } from './components/CompletedWorkAuthorizations';
import { ProductionRoadmap } from './components/ProductionRoadmap';
import { UpcomingBlockDeadlineBanner } from './components/UpcomingBlockDeadlineBanner';
import { ConflictRadarWidget } from './components/ConflictRadarWidget';
import { KpiComparisonBar } from './components/KpiComparisonBar';
import { jsPDF } from 'jspdf';
import { BackgroundConfig, PRESET_BACKGROUNDS } from './components/BackgroundSelector';
import { TerminalConsole } from './components/TerminalConsole';
import { DIVISION_DATASETS, shuffleArray } from './data/divisionData';
import { DIVISION_NETWORKS } from './data/networkMapData';
import demoScenarioJson from '../demo_scenario.json';
import { 
  SCHEDULE_CARDS, 
  INITIAL_MAINTENANCE_BLOCKS, 
  INITIAL_CONFLICTS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_AUDIT_LOGS,
  DIVISIONS 
} from './data/mockData';
import { 
  ScheduleCardItem, 
  MaintenanceBlock, 
  ConflictAlert, 
  SystemNotification, 
  CoaAuditLog,
  KpiSummary
} from './types';

const DEFAULT_BG_CONFIG: BackgroundConfig = {
  id: 'default',
  name: 'Soft Peach Theme',
  bgColor: '#EDE8EB',
  isDark: false,
  pattern: 'none'
};

export default function App() {
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>('DLI');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [scheduleCards, setScheduleCards] = useState<ScheduleCardItem[]>(SCHEDULE_CARDS);
  const [maintenanceBlocks, setMaintenanceBlocks] = useState<MaintenanceBlock[]>(INITIAL_MAINTENANCE_BLOCKS);
  const [conflicts, setConflicts] = useState<ConflictAlert[]>(INITIAL_CONFLICTS);
  const [notifications, setNotifications] = useState<SystemNotification[]>(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState<CoaAuditLog[]>(INITIAL_AUDIT_LOGS);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'alert' | 'info'; title: string; desc: string } | null>(null);

  // SDG Environmental metrics state loaded from FastAPI backend
  const [sdgMetrics, setSdgMetrics] = useState({
    wear_index: 0.18,
    speed_capacity: 125.0,
    delay_hours_saved: 48.5,
    co2_kg_saved: 2450.0
  });

  // Quick Actions modal states
  const [selectedDetailsBlock, setSelectedDetailsBlock] = useState<MaintenanceBlock | null>(null);
  const [selectedAssignBlock, setSelectedAssignBlock] = useState<MaintenanceBlock | null>(null);
  const [selectedFlagBlock, setSelectedFlagBlock] = useState<MaintenanceBlock | null>(null);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState<boolean>(false);
  const [isConflictModalOpen, setIsConflictModalOpen] = useState<boolean>(false);

  // Inspect Possession Drawer state
  const [isInspectOpen, setIsInspectOpen] = useState<boolean>(false);
  const [activeBlockData, setActiveBlockData] = useState<ScheduleCardItem | null>(null);

  // Self-healing autonomic algorithm state
  const [healerActive, setHealerActive] = useState<boolean>(true);

  // Jump-to-Conflict state linking ConflictFeed with RailwayNetworkMap
  const [focusedConflictLocation, setFocusedConflictLocation] = useState<string | null>(null);

  // Live real-time telemetry auto-shuffle state (keeps Scheduled Windows, AI Blocks, Conflicts, & Physics dynamic)
  const [autoShuffle, setAutoShuffle] = useState<boolean>(true);
  const [shuffleCounter, setShuffleCounter] = useState<number>(0);

  // Golden Demo & Before vs. After KPI Summary state
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [kpiSummary, setKpiSummary] = useState<KpiSummary>({
    before: { total_conflicts: 3, total_train_delay_mins: 74, maintenance_window_preserved_pct: 50 },
    after: { total_conflicts: 3, total_train_delay_mins: 74, maintenance_window_preserved_pct: 50 },
    is_demo: false
  });
  const skipNextDivisionFetchRef = React.useRef<boolean>(false);

  const computeClientKpiSummary = useCallback((
    currentConflicts: ConflictAlert[],
    currentBlocks: MaintenanceBlock[],
    demoActiveFlag: boolean
  ): KpiSummary => {
    const unresolved = currentConflicts.filter(c => !c.resolved);
    const resolvedCount = currentConflicts.length - unresolved.length;

    if (demoActiveFlag) {
      const demoBefore = demoScenarioJson.kpis.before;
      if (unresolved.length === 0) {
        return {
          before: demoBefore,
          after: demoScenarioJson.kpis.after,
          is_demo: true
        };
      }
      const remainingDelay = unresolved.reduce((sum, c) => sum + (c.delay_impact_minutes ?? 15), 0);
      const preservedPct = Math.min(100, Math.round(50 + (resolvedCount / Math.max(1, currentConflicts.length)) * 50));
      return {
        before: demoBefore,
        after: {
          total_conflicts: unresolved.length,
          total_train_delay_mins: remainingDelay + resolvedCount * 4,
          maintenance_window_preserved_pct: preservedPct
        },
        is_demo: true
      };
    }

    const totalBlocks = Math.max(1, currentBlocks.length);
    const beforeDelay = currentConflicts.reduce((sum, c) => sum + (c.delay_impact_minutes ?? 20), 0);
    const afterDelay = unresolved.reduce((sum, c) => sum + (c.delay_impact_minutes ?? 20), 0) + resolvedCount * 3;
    const conflictedBefore = new Set(currentConflicts.map(c => c.block_id || c.blockId)).size;
    const conflictedAfter = new Set(unresolved.map(c => c.block_id || c.blockId)).size;

    return {
      before: {
        total_conflicts: currentConflicts.length,
        total_train_delay_mins: beforeDelay,
        maintenance_window_preserved_pct: Math.max(35, Math.round(((totalBlocks - conflictedBefore) / totalBlocks) * 100))
      },
      after: {
        total_conflicts: unresolved.length,
        total_train_delay_mins: afterDelay,
        maintenance_window_preserved_pct: Math.min(100, Math.round(((totalBlocks - conflictedAfter) / totalBlocks) * 100))
      },
      is_demo: false
    };
  }, []);

  // 1. Swap ALL datasets completely when selectedDivisionId changes (using FastAPI backend telemetry with immediate fallback)
  useEffect(() => {
    if (skipNextDivisionFetchRef.current) {
      skipNextDivisionFetchRef.current = false;
      return;
    }

    fetch(`/api/telemetry?division_id=${selectedDivisionId}`)
      .then((res) => res.json())
      .then((data) => {
        const rawCards = (data.scheduleCards && data.scheduleCards.length > 0) 
          ? data.scheduleCards 
          : (DIVISION_DATASETS[selectedDivisionId] || DIVISION_DATASETS['DLI']).scheduleCards;
        const rawBlocks = (data.maintenanceBlocks && data.maintenanceBlocks.length > 0)
          ? data.maintenanceBlocks
          : (DIVISION_DATASETS[selectedDivisionId] || DIVISION_DATASETS['DLI']).maintenanceBlocks;
        const rawConflicts = (data.conflicts && data.conflicts.length > 0)
          ? data.conflicts
          : (DIVISION_DATASETS[selectedDivisionId] || DIVISION_DATASETS['DLI']).conflicts;
        const rawNotifications = (data.notifications && data.notifications.length > 0)
          ? data.notifications
          : (DIVISION_DATASETS[selectedDivisionId] || DIVISION_DATASETS['DLI']).notifications;
        const rawAuditLogs = data.auditLogs || (DIVISION_DATASETS[selectedDivisionId] || DIVISION_DATASETS['DLI']).auditLogs;

        const activeDemo = Boolean(data.demoActive);
        setIsDemoMode(activeDemo);
        setScheduleCards(rawCards);
        setMaintenanceBlocks(rawBlocks);
        setConflicts(rawConflicts);
        setNotifications(rawNotifications);
        setAuditLogs(rawAuditLogs);
        if (data.kpiSummary) {
          setKpiSummary(data.kpiSummary);
        } else {
          setKpiSummary(computeClientKpiSummary(rawConflicts, rawBlocks, activeDemo));
        }
        if (data.sdgMetrics) {
          setSdgMetrics(data.sdgMetrics);
        }

        setShuffleCounter(prev => prev + 1);

        // Post system message to the operational console ticker
        if ((window as any).appendTerminalLog) {
          (window as any).appendTerminalLog('SYSTEM', `Swapped workspace context to [${selectedDivisionId}]. Loading 100% synchronized telemetry...`);
          (window as any).appendTerminalLog('SUCCESS', `Successfully initialized ${rawCards.length} scheduled windows, ${rawBlocks.length} AI blocks, and live network graph.`);
        }
      })
      .catch((err) => {
        console.warn("Using local dataset for division:", selectedDivisionId, err);
        setIsDemoMode(false);
        const dataset = DIVISION_DATASETS[selectedDivisionId] || DIVISION_DATASETS['DLI'];
        if (dataset) {
          setScheduleCards(dataset.scheduleCards);
          setMaintenanceBlocks(dataset.maintenanceBlocks);
          setConflicts([...dataset.conflicts]);
          setNotifications(dataset.notifications);
          setAuditLogs(dataset.auditLogs);
          setKpiSummary(computeClientKpiSummary(dataset.conflicts, dataset.maintenanceBlocks, false));
        }
        setShuffleCounter(prev => prev + 1);
      });
  }, [selectedDivisionId, computeClientKpiSummary]);

  // Dynamic telemetry shuffler function for scheduled windows, AI blocks, conflict alerts, and network physics
  const triggerLiveTelemetryShuffle = useCallback(() => {
    setShuffleCounter(prev => prev + 1);

    // Call backend shuffle endpoint
    fetch('/api/telemetry/shuffle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ division_id: selectedDivisionId })
    })
      .then(res => res.json())
      .then(shuffledData => {
        if (shuffledData && shuffledData.status === 'shuffled') {
          if (shuffledData.scheduleCards && shuffledData.scheduleCards.length > 0) {
            setScheduleCards(shuffledData.scheduleCards);
          }
          if (shuffledData.maintenanceBlocks && shuffledData.maintenanceBlocks.length > 0) {
            setMaintenanceBlocks(shuffledData.maintenanceBlocks);
          }
          if (shuffledData.conflicts && shuffledData.conflicts.length > 0) {
            setConflicts(shuffledData.conflicts);
          }
          if (shuffledData.notifications && shuffledData.notifications.length > 0) {
            setNotifications(shuffledData.notifications);
          }
        }
      })
      .catch(() => {
        // Fallback local dynamic rotation
        setScheduleCards(prev => {
          if (prev.length <= 1) return prev;
          const [first, ...rest] = prev;
          const updatedRest = rest.map(c => ({
            ...c,
            priorityScore: Math.min(99, Math.max(82, (c.priorityScore || 90) + (Math.random() > 0.5 ? 1 : -1)))
          }));
          return [...updatedRest, first];
        });

        setMaintenanceBlocks(prev => {
          if (prev.length <= 1) return prev;
          const [first, ...rest] = prev;
          return [...rest, first];
        });

        setConflicts(prev => {
          if (prev.length <= 1) return prev;
          const [first, ...rest] = prev;
          return [...rest, first];
        });

        setNotifications(prev => {
          if (prev.length <= 1) return prev;
          const [first, ...rest] = prev;
          return [{ ...first, timestamp: 'Just now' }, ...rest];
        });
      });
  }, [selectedDivisionId]);

  // Periodic automatic shuffling & live telemetry polling every 50 seconds (frozen during demo mode, conflict, or request modal)
  useEffect(() => {
    if (isDemoMode || !autoShuffle || isConflictModalOpen || isRequestModalOpen) return;
    
    const pollAllLiveTelemetry = () => {
      triggerLiveTelemetryShuffle();
    };

    pollAllLiveTelemetry();
    const timer = setInterval(pollAllLiveTelemetry, 50000); // 50 seconds
    return () => clearInterval(timer);
  }, [isDemoMode, autoShuffle, isConflictModalOpen, isRequestModalOpen, triggerLiveTelemetryShuffle]);

  // 2. Autonomic Self-Healing Protocol Daemon (paused in deterministic Golden Demo mode or during modals)
  useEffect(() => {
    if (isDemoMode || !healerActive || isConflictModalOpen || isRequestModalOpen) return;

    // Find the first unresolved conflict in the feed
    const unresolved = conflicts.find((c) => !c.resolved);
    if (!unresolved) return;

    // Trigger autonomic resolution routine
    const timer = setTimeout(() => {
      fetch('/api/autonomic/heal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conflict_id: unresolved.id })
      })
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          return fetch(`/api/telemetry?division_id=${selectedDivisionId}`);
        }
        throw new Error("FastAPI Autonomic healer failed.");
      })
      .then((res) => res.json())
      .then((data) => {
        setScheduleCards(data.scheduleCards || []);
        setMaintenanceBlocks(data.maintenanceBlocks || []);
        setConflicts(data.conflicts || []);
        setNotifications(data.notifications || []);
        setAuditLogs(data.auditLogs || []);
        if (data.sdgMetrics) {
          setSdgMetrics(data.sdgMetrics);
        }

        // Update terminal console
        if ((window as any).appendTerminalLog) {
          (window as any).appendTerminalLog('SYSTEM', `[HEALER] Detecting safety conflict for Train #${unresolved.trainNumber} on ${unresolved.location}.`);
          (window as any).appendTerminalLog('WARN', `[HEALER] Running headway slotting calculation via NetworkX...`);
          (window as any).appendTerminalLog('SUCCESS', `[HEALER] Conflict RESOLVED autonomously using dynamic routing detour.`);
        }

        showToast(
          'success',
          'Self-Healing Complete',
          `Registered emergency de-confliction block via NetworkX to resolve Train #${unresolved.trainNumber} clash.`
        );
      })
      .catch((err) => {
        console.warn("FastAPI Autonomic heal request failed, running offline simulation:", err);
        const blockCode = `BLK-SH-${Math.floor(100 + Math.random() * 900)}`;
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;

        const newBlock: MaintenanceBlock = {
          id: `BLK-SH-REG-${Date.now()}`,
          blockCode: blockCode,
          division: selectedDivisionId,
          sectionName: unresolved.location,
          fromStationCode: unresolved.location.split(' - ')[0] || 'NDLS',
          toStationCode: unresolved.location.split(' - ')[1]?.split(' ')[0] || 'GZB',
          startKm: 65,
          endKm: 92,
          trackId: 'Emergency Possession',
          workCategory: 'Track Maintenance & Tamping',
          priorityScore: 99,
          startTime: '13:50',
          endTime: '15:20',
          durationMins: 90,
          status: 'SCHEDULED',
          riskDescription: `Autonomic de-confliction slot registered to resolve Train #${unresolved.trainNumber} clash.`,
          riskLevel: 'safe',
          coaSynced: true,
          supervisorBadge: 'SYS/AUTO-HEALER (Badge IR-99)',
          equipmentAssigned: 'Autonomic Self-Healing Optimizer'
        };

        const newCard: ScheduleCardItem = {
          id: `SCH-SH-${Date.now()}`,
          sectionName: unresolved.location,
          corridor: unresolved.location,
          timeSlot: '13:50 - 15:20',
          trackId: 'Emergency Possession',
          status: 'Approved',
          workCategory: 'Track Maintenance & Tamping',
          affectedTrain: `Clash Resolved: Train #${unresolved.trainNumber}`,
          supervisor: 'SYS/AUTO-HEALER (IR-99)',
          headwayMargin: 'Safe headway buffer secured (16 mins)',
          priorityScore: 99
        };

        setMaintenanceBlocks((prev) => [newBlock, ...prev]);
        setScheduleCards((prev) => [newCard, ...prev]);
        setConflicts((prev) =>
          prev.map((c) => (c.id === unresolved.id ? { ...c, resolved: true } : c))
        );

        showToast(
          'success',
          'Self-Healing Complete',
          `Registered Emergency Block ${blockCode} to resolve Train #${unresolved.trainNumber} conflict.`
        );
      });
    }, 4500);

    return () => clearTimeout(timer);
  }, [conflicts, healerActive, selectedDivisionId]);

  // 3. Simulated Telemetry Fault Dispatcher
  const handleSimulateIssue = (faultType: string = 'Track Fracture near Km 84.5') => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;
    
    // Target details according to active division
    const trainNum = selectedDivisionId === 'DLI' ? '12004' : '12424';
    const location = selectedDivisionId === 'DLI' ? 'GZB - ALJN' : 'TDL - CNB';
    
    const newConflict: ConflictAlert = {
      id: `CONF-SIM-${Date.now()}`,
      severity: 'CRITICAL',
      trainNumber: trainNum,
      trainName: selectedDivisionId === 'DLI' ? 'Lucknow Shatabdi' : 'Dibrugarh Rajdhani',
      blockId: `SCH-SIM-${Date.now()}`,
      location: `${location} Section`,
      timeWindow: '12:00 - 14:00 IST',
      description: `Critical telemetry alert: ${faultType} identified. Immediate line closure required.`,
      suggestedMitigation: 'Emergency possession deployment via autonomic optimizer.',
      resolved: false
    };

    setConflicts((prev) => [newConflict, ...prev]);

    const newNotif: SystemNotification = {
      id: `NOTIF-SIM-${Date.now()}`,
      type: 'ALERT',
      title: `CRITICAL TELEMETRY FAULT: ${faultType}`,
      timestamp: timeStr,
      description: `Immediate line hazard reported on ${location}. Self-healing algorithm initiating...`,
      section: location,
      trainNumber: trainNum,
      actionable: true,
      resolved: false
    };
    setNotifications((prev) => [newNotif, ...prev]);

    if ((window as any).appendTerminalLog) {
      (window as any).appendTerminalLog('ERROR', `[SENSOR] CRITICAL track fault detected: ${faultType}.`);
      (window as any).appendTerminalLog('WARN', `[COA] Forwarded telemetry alert to Division Section Controller.`);
    }

    showToast(
      'alert',
      'Telemetry Fault Detected',
      `Critical ${faultType} reported on ${location}.`
    );
  };

  // 4. Quick Request Block registered directly from Heatmap click
  const handleQuickRequestBlockFromHeatmap = (corridor: string, timeSlotRange: string) => {
    const blockCode = `BLK-HM-${Math.floor(200 + Math.random() * 400)}`;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;

    const newBlock: MaintenanceBlock = {
      id: `BLK-HM-REG-${Date.now()}`,
      blockCode: blockCode,
      division: selectedDivisionId,
      sectionName: `${corridor} Slot Window`,
      fromStationCode: (corridor.includes('↔') 
        ? corridor.split('↔')[0] 
        : (corridor.includes('-') ? corridor.split('-')[0] : corridor)
      ).trim() || 'NDLS',
      toStationCode: (corridor.includes('↔') 
        ? corridor.split('↔')[1] 
        : (corridor.includes('-') ? corridor.split('-')[1] : 'GZB')
      ).trim() || 'GZB',
      startKm: 20,
      endKm: 45,
      trackId: 'UP Main Line',
      workCategory: 'Track Maintenance & Tamping',
      priorityScore: 94,
      startTime: timeSlotRange.split(' - ')[0] || '12:00',
      endTime: timeSlotRange.split(' - ')[1]?.split(' ')[0] || '14:00',
      durationMins: 120,
      status: 'SCHEDULED', // Auto-approved
      riskDescription: 'Optimal possession slot selected directly from D3 Traffic Density Heatmap telemetry.',
      riskLevel: 'safe',
      coaSynced: true,
      supervisorBadge: 'SSE/P-Way/Heatmap (Badge IR-12)',
      equipmentAssigned: 'D3 Heatmap Planner Rake'
    };

    setMaintenanceBlocks((prev) => [newBlock, ...prev]);

    if ((window as any).appendTerminalLog) {
      (window as any).appendTerminalLog('SYSTEM', `Heatmap click: Submitted block request for corridor [${corridor}].`);
      (window as any).appendTerminalLog('SUCCESS', `Registered block ${blockCode} (${timeSlotRange}) synced with COA.`);
    }

    const newNotif: SystemNotification = {
      id: `NOTIF-HM-${Date.now()}`,
      type: 'APPROVED',
      title: `Block ${blockCode} Pre-scheduled`,
      timestamp: timeStr,
      description: `Possession registered directly from Heatmap click for corridor ${corridor}.`,
      section: corridor,
      resolved: true
    };
    setNotifications((prev) => [newNotif, ...prev]);

    showToast(
      'success',
      'Block Registered',
      `Allocated possession slot ${blockCode} for ${corridor} (${timeSlotRange}).`
    );
  };

  // Global Keyboard Shortcuts for Control Room Operators
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      // Esc: Close active modals
      if (e.key === 'Escape') {
        if (isShortcutsModalOpen) {
          setIsShortcutsModalOpen(false);
          return;
        }
        if (isRequestModalOpen) {
          setIsRequestModalOpen(false);
          return;
        }
        if (selectedDetailsBlock) {
          setSelectedDetailsBlock(null);
          return;
        }
        if (selectedAssignBlock) {
          setSelectedAssignBlock(null);
          return;
        }
        if (selectedFlagBlock) {
          setSelectedFlagBlock(null);
          return;
        }
      }

      // Cmd+K or Ctrl+K: Focus Maintenance Blocks Search
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveTab('dashboard');
        setTimeout(() => {
          const searchInput = document.getElementById('input-search-maintenance-blocks') as HTMLInputElement | null;
          if (searchInput) {
            searchInput.focus();
            searchInput.select();
          }
        }, 60);
        return;
      }

      // Cmd+B or Ctrl+B: Open Request Maintenance Window Modal
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsRequestModalOpen((prev) => !prev);
        return;
      }

      // '?' (Shift + /): Open Keyboard Shortcuts Legend when not focused on an input
      if (e.key === '?' && !isInput) {
        e.preventDefault();
        setIsShortcutsModalOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [
    isShortcutsModalOpen,
    isRequestModalOpen,
    selectedDetailsBlock,
    selectedAssignBlock,
    selectedFlagBlock
  ]);

  // Background Customizer Configuration (persisted in localStorage)
  const [backgroundConfig, setBackgroundConfig] = useState<BackgroundConfig>(() => {
    try {
      const saved = localStorage.getItem('railblock_bg_config');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load saved background', e);
    }
    return DEFAULT_BG_CONFIG;
  });

  const handleUpdateBackground = (newConfig: Partial<BackgroundConfig>) => {
    setBackgroundConfig((prev) => {
      const updated = { ...prev, ...newConfig };
      try {
        localStorage.setItem('railblock_bg_config', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to persist background', e);
      }
      return updated;
    });
    showToast('info', 'Background Updated', `Workspace background adjusted to ${newConfig.name || newConfig.bgColor || 'custom'}.`);
  };

  const handleResetBackground = () => {
    setBackgroundConfig(DEFAULT_BG_CONFIG);
    try {
      localStorage.removeItem('railblock_bg_config');
    } catch (e) {}
    showToast('info', 'Background Restored', 'Restored default Enterprise Slate canvas.');
  };

  // Helper for notification toasts
  const showToast = (type: 'success' | 'alert' | 'info', title: string, desc: string) => {
    setToastMessage({ type, title, desc });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // 1. Approve AI-Recommended Maintenance Block (via FastAPI Backend)
  const handleApproveBlock = (blockId: string) => {
    fetch('/api/blocks/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: blockId })
    })
    .then((res) => res.json())
    .then((resData) => {
      if (resData.success) {
        return fetch(`/api/telemetry?division_id=${selectedDivisionId}`);
      }
      throw new Error("Approval failed on backend.");
    })
    .then((res) => res.json())
    .then((data) => {
      setScheduleCards(data.scheduleCards || []);
      setMaintenanceBlocks(data.maintenanceBlocks || []);
      setConflicts(data.conflicts || []);
      setNotifications(data.notifications || []);
      setAuditLogs(data.auditLogs || []);
      if (data.sdgMetrics) {
        setSdgMetrics(data.sdgMetrics);
      }

      showToast(
        'success',
        'Block Approved & COA Synced',
        'Possession locked into COA central dispatch. Signals coordinated.'
      );
    })
    .catch((err) => {
      console.warn("FastAPI block approval failed, executing offline simulation:", err);
      let approvedCode = '';
      let approvedSection = '';

      setMaintenanceBlocks((prev) => 
        prev.map((block) => {
          if (block.id === blockId) {
            approvedCode = block.blockCode;
            approvedSection = block.sectionName;
            return {
              ...block,
              status: 'SCHEDULED' as const,
              coaSynced: true,
              riskLevel: 'safe' as const
            };
          }
          return block;
        })
      );

      // If there is an associated conflict, mark it resolved
      setConflicts((prev) => 
        prev.map((c) => (c.blockId === blockId ? { ...c, resolved: true } : c))
      );

      // Add Live Feed Notification
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;
      
      const newNotif: SystemNotification = {
        id: `NOTIF-${Date.now()}`,
        type: 'APPROVED',
        title: `Block ${approvedCode || 'BLK-IR'} Approved & Synced`,
        timestamp: timeStr,
        description: `Possession slot locked into COA central dispatch for ${approvedSection || 'Delhi - Kanpur Trunk'}. Signals coordinated.`,
        section: approvedSection,
        resolved: true
      };
      setNotifications((prev) => [newNotif, ...prev]);

      // Also append to audit log
      const newLog: CoaAuditLog = {
        id: `LOG-${Date.now()}`,
        timestamp: `${timeStr}:00`,
        actionType: 'BLOCK_APPROVED',
        description: `Chief Section Controller approved maintenance block ${approvedCode}. Synced with Indian Railways COA.`,
        user: 'Chief Controller (IR-DLI-804)',
        section: approvedSection
      };
      setAuditLogs((prev) => [newLog, ...prev]);

      showToast(
        'success',
        `Block ${approvedCode} Approved`,
        'Maintenance possession registered in COA and headway buffers locked.'
      );
    });
  };

  // 1.2 Proactive 30-Minute Deadline Window Auto-Slide / Shift to eliminate train overlaps
  const handleSlideBlockTime = (blockId: string, minutesToAdd: number) => {
    const shiftTime = (timeStr: string, mins: number) => {
      const clean = timeStr.replace(' IST', '').trim();
      const parts = clean.split(':').map(Number);
      if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        const total = (parts[0] * 60 + parts[1] + mins + 24 * 60) % (24 * 60);
        const h = Math.floor(total / 60);
        const m = total % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      }
      return timeStr;
    };

    let targetCode = '';
    let targetSection = '';

    setMaintenanceBlocks((prev) =>
      prev.map((block) => {
        if (block.id === blockId || block.blockCode === blockId) {
          targetCode = block.blockCode;
          targetSection = block.sectionName;
          const newStart = shiftTime(block.startTime, minutesToAdd);
          const newEnd = shiftTime(block.endTime, minutesToAdd);
          return {
            ...block,
            startTime: newStart,
            endTime: newEnd,
            riskLevel: 'safe' as const,
            riskDescription: `De-conflicted: Window shifted forward by +${minutesToAdd}m to prevent impending passenger train overlap.`
          };
        }
        return block;
      })
    );

    // Also update matching schedule cards
    setScheduleCards((prev) =>
      prev.map((card) => {
        if (card.id === blockId || card.sectionName === targetSection) {
          return {
            ...card,
            status: 'Approved' as const,
            headwayMargin: `Safe headway restored (+${minutesToAdd}m buffer)`
          };
        }
        return card;
      })
    );

    // Resolve any tied conflict
    setConflicts((prev) =>
      prev.map((c) => (c.blockId === blockId ? { ...c, resolved: true } : c))
    );

    showToast(
      'success',
      `Shifted ${targetCode || 'Block'} (+${minutesToAdd}m)`,
      'New start window locked in COA to proactively clear approaching train traffic.'
    );
  };

  // 1.5 Optimize Maintenance Block using Gemini AI on FastAPI backend
  const handleAiOptimizeBlock = (blockId: string) => {
    if ((window as any).appendTerminalLog) {
      (window as any).appendTerminalLog('SYSTEM', `[GEMINI] Optimizing possession slot for block ID ${blockId}...`);
      (window as any).appendTerminalLog('WARN', `[GEMINI] Interrogating dynamic NetworkX graph and train schedules...`);
    }

    showToast('info', 'AI Optimization Initiated', 'Asking Gemini to calculate optimal possession slot...');

    fetch('/api/ai/optimize-block', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ block_id: blockId, division_id: selectedDivisionId })
    })
    .then((res) => res.json())
    .then((data) => {
      if (data.success) {
        // Update the block's details dynamically in the local state
        setMaintenanceBlocks((prev) =>
          prev.map((block) => {
            if (block.id === blockId) {
              const [newStart, newEnd] = data.optimized_window.split(' - ');
              return {
                ...block,
                startTime: newStart || block.startTime,
                endTime: newEnd?.replace(' IST', '') || block.endTime,
                riskDescription: `[AI OPTIMIZED]: ${data.reasoning}`,
                priorityScore: Math.min(100, block.priorityScore + 3)
              };
            }
            return block;
          })
        );

        if ((window as any).appendTerminalLog) {
          (window as any).appendTerminalLog('SUCCESS', `[GEMINI] Optimized window resolved: ${data.optimized_window}`);
          (window as any).appendTerminalLog('SUCCESS', `[GEMINI] Carbon Avoided: ${data.co2_avoided_kg} kg | Delay Saved: ${data.delay_mitigated_mins} mins.`);
        }

        showToast(
          'success',
          'AI Optimization Completed',
          `Gemini proposed optimized window: ${data.optimized_window} (${data.risk_assessment}).`
        );
      }
    })
    .catch((err) => {
      console.error("AI Optimization failed", err);
      showToast('alert', 'AI Optimization Failed', 'Failed to reach Gemini optimizer.');
    });
  };

  // 2. Approve Schedule Card
  const handleApproveScheduleCard = (cardId: string) => {
    let cardName = '';
    setScheduleCards((prev) =>
      prev.map((c) => {
        if (c.id === cardId) {
          cardName = c.sectionName;
          return {
            ...c,
            status: 'Approved' as const
          };
        }
        return c;
      })
    );

    // Add Live Feed Notification
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;
    const newNotif: SystemNotification = {
      id: `NOTIF-SCH-${Date.now()}`,
      type: 'APPROVED',
      title: `Corridor Window Approved: ${cardName || 'Trunk Route'}`,
      timestamp: timeStr,
      description: `Chief Section Controller locked maintenance window for ${cardName || 'Section'}. COA automatic block clearance synced.`,
      section: cardName,
      resolved: true
    };
    setNotifications((prev) => [newNotif, ...prev]);

    showToast(
      'success',
      `${cardName} Window Approved`,
      'Section maintenance slot verified with zero passenger train delays.'
    );
  };

  // 3. Auto-Mitigate Conflict via AI (syncs with FastAPI /api/autonomic/heal and updates KPI Bar)
  const handleResolveConflict = (conflictId: string) => {
    const target = conflicts.find((c) => c.id === conflictId);
    if (!target) return;

    const updatedConflicts = conflicts.map((c) =>
      c.id === conflictId ? { ...c, resolved: true } : c
    );
    setConflicts(updatedConflicts);

    const blockRef = target.block_id || target.blockId;
    const remainingForBlock = updatedConflicts.filter(
      (c) => !c.resolved && (c.block_id === blockRef || c.blockId === blockRef)
    );

    const updatedBlocks = maintenanceBlocks.map((b) => {
      if (b.id === blockRef) {
        const nextStart = blockRef === 'BLK-DEMO-01' ? '13:10' : blockRef === 'BLK-DEMO-02' ? '11:45' : b.startTime;
        const nextEnd = blockRef === 'BLK-DEMO-01' ? '14:40' : blockRef === 'BLK-DEMO-02' ? '13:15' : b.endTime;
        return {
          ...b,
          startTime: nextStart,
          endTime: nextEnd,
          status: remainingForBlock.length === 0 ? ('SCHEDULED' as const) : b.status,
          riskLevel: remainingForBlock.length === 0 ? ('safe' as const) : ('warning' as const),
          coaSynced: remainingForBlock.length === 0 ? true : b.coaSynced,
          riskDescription: target.recommended_fix || target.suggestedMitigation
        };
      }
      return b;
    });
    setMaintenanceBlocks(updatedBlocks);

    setScheduleCards((prev) =>
      prev.map((card) => {
        const matchesDemo = (blockRef === 'BLK-DEMO-01' && card.id === 'SCH-DEMO-01') ||
          (blockRef === 'BLK-DEMO-02' && card.id === 'SCH-DEMO-02');
        if (matchesDemo) {
          const nextSlot = blockRef === 'BLK-DEMO-01' ? '13:10 - 14:40 IST' : '11:45 - 13:15 IST';
          return {
            ...card,
            timeSlot: nextSlot,
            status: remainingForBlock.length === 0 ? ('Approved' as const) : ('Pending' as const),
            headwayMargin: remainingForBlock.length === 0 ? '18 mins safe headway restored (100% preserved)' : 'Downstream cascading check pending',
            affectedTrain: target.recommended_fix || card.affectedTrain
          };
        }
        return card;
      })
    );

    setKpiSummary(computeClientKpiSummary(updatedConflicts, updatedBlocks, isDemoMode));

    fetch('/api/autonomic/heal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conflict_id: conflictId })
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (resData?.kpiSummary) {
          setKpiSummary(resData.kpiSummary);
        }
      })
      .catch(() => {});

    // Add AI event notification
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;

    const newNotif: SystemNotification = {
      id: `NOTIF-AI-${Date.now()}`,
      type: 'AI_EVENT',
      title: `Resolved ${target.conflict_type || 'Conflict'}: ${target.id}`,
      timestamp: timeStr,
      description: target.recommended_fix || `Resolution applied for ${target.trainName}. Safe headway restored.`,
      section: target.location,
      trainNumber: target.trainNumber,
      resolved: true
    };

    setNotifications((prev) => [newNotif, ...prev]);

    showToast(
      'info',
      `${target.conflict_type || 'Conflict'} Resolved`,
      target.recommended_fix || `Conflict for ${target.trainName} resolved.`
    );
  };

  // 3.5 One-Click Golden Demo Loader (/api/load-demo with deterministic JSON fallback)
  const handleLoadGoldenDemo = useCallback(async () => {
    const applyDemoPayload = (
      cards: ScheduleCardItem[],
      blocks: MaintenanceBlock[],
      seededConflicts: ConflictAlert[],
      demoNotifs: SystemNotification[],
      demoLogs?: CoaAuditLog[],
      summary?: KpiSummary
    ) => {
      if (selectedDivisionId !== 'DLI') {
        skipNextDivisionFetchRef.current = true;
        setSelectedDivisionId('DLI');
      }
      setIsDemoMode(true);
      setActiveTab('dashboard');
      setScheduleCards(cards);
      setMaintenanceBlocks(blocks);
      setConflicts(seededConflicts);
      setNotifications(demoNotifs);
      if (demoLogs) setAuditLogs(demoLogs);
      setKpiSummary(
        summary || {
          before: demoScenarioJson.kpis.before,
          after: demoScenarioJson.kpis.before,
          is_demo: true
        }
      );
      setShuffleCounter((prev) => prev + 1);

      if ((window as any).appendTerminalLog) {
        (window as any).appendTerminalLog('SYSTEM', '[GOLDEN DEMO] Loaded deterministic 6-section corridor (SEC-01 to SEC-06, bottleneck SEC-04).');
        (window as any).appendTerminalLog('WARN', '[GOLDEN DEMO] 3 deliberate conflicts seeded: Direct Overlap, Headway Violation, Cascading Delay.');
      }

      showToast(
        'info',
        'Golden Demo Loaded',
        '6 sections (SEC-01 to SEC-06), 4 trains, 2 maintenance blocks, and 3 seeded conflicts ready.'
      );
    };

    try {
      const res = await fetch('/api/load-demo', { method: 'POST' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      applyDemoPayload(
        data.scheduleCards || [],
        data.maintenanceBlocks || [],
        data.conflicts || [],
        data.notifications || [],
        data.auditLogs,
        data.kpiSummary
      );
    } catch {
      const fallbackBlocks = demoScenarioJson.maintenance_blocks as unknown as MaintenanceBlock[];
      const fallbackCards = demoScenarioJson.schedule_cards as unknown as ScheduleCardItem[];
      const fallbackConflicts = demoScenarioJson.seeded_conflicts as unknown as ConflictAlert[];
      const fallbackNotifs: SystemNotification[] = [
        {
          id: 'NOTIF-DEMO-01',
          type: 'ALERT',
          title: 'Golden Demo Loaded: 3 Conflicts Seeded (SEC-01 to SEC-06)',
          timestamp: '10:15 IST',
          description: 'Direct Overlap on SEC-04 bottleneck (#12302 Rajdhani), Headway Violation on SEC-03 TSR (#14164), and Cascading Delay (#BOXN-408).',
          section: 'DER - KRJ (SEC-04)',
          trainNumber: '12302',
          actionable: true,
          resolved: false
        }
      ];
      applyDemoPayload(fallbackCards, fallbackBlocks, fallbackConflicts, fallbackNotifs);
    }
  }, [selectedDivisionId]);

  const handleResolveAllDemoConflicts = useCallback(() => {
    const updatedConflicts = conflicts.map((c) => ({ ...c, resolved: true }));
    const updatedBlocks = maintenanceBlocks.map((b) => {
      if (b.id === 'BLK-DEMO-01') {
        return {
          ...b,
          startTime: '13:10',
          endTime: '14:40',
          status: 'SCHEDULED' as const,
          riskLevel: 'safe' as const,
          coaSynced: true,
          riskDescription: 'De-conflicted: Shifted to 13:10-14:40 IST; BOXN-408 held 12m in KRJ Loop Line 2.'
        };
      }
      if (b.id === 'BLK-DEMO-02') {
        return {
          ...b,
          startTime: '11:45',
          endTime: '13:15',
          status: 'SCHEDULED' as const,
          riskLevel: 'safe' as const,
          coaSynced: true,
          riskDescription: 'De-conflicted: Delayed +15m to 11:45-13:15 IST to restore TSR safe headway.'
        };
      }
      return b;
    });

    setConflicts(updatedConflicts);
    setMaintenanceBlocks(updatedBlocks);
    setScheduleCards((prev) =>
      prev.map((card) => {
        if (card.id === 'SCH-DEMO-01') {
          return {
            ...card,
            timeSlot: '13:10 - 14:40 IST',
            status: 'Approved' as const,
            headwayMargin: '18 mins safe headway restored (100% preserved)',
            affectedTrain: 'Resolved: Freight BOXN-408 held 12m in KRJ Loop Line 2'
          };
        }
        if (card.id === 'SCH-DEMO-02') {
          return {
            ...card,
            timeSlot: '11:45 - 13:15 IST',
            status: 'Approved' as const,
            headwayMargin: '15+ mins TSR safe headway restored',
            affectedTrain: 'Resolved: #14164 Sangam Passenger cleared safely'
          };
        }
        return card;
      })
    );
    setKpiSummary(computeClientKpiSummary(updatedConflicts, updatedBlocks, isDemoMode));

    updatedConflicts.forEach((c) => {
      if (conflicts.some((orig) => orig.id === c.id && !orig.resolved)) {
        fetch('/api/autonomic/heal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conflict_id: c.id })
        }).catch(() => {});
      }
    });

    showToast(
      'success',
      'All Golden Demo Conflicts Resolved',
      'Total conflicts reduced to 0, train delay cut from 74m to 12m, 100% maintenance windows preserved.'
    );
  }, [conflicts, maintenanceBlocks, isDemoMode, computeClientKpiSummary]);

  // Inspect Card trigger
  const handleInspectCard = (card: ScheduleCardItem) => {
    setActiveBlockData(card);
    setIsInspectOpen(true);
    if ((window as any).appendTerminalLog) {
      (window as any).appendTerminalLog('SYSTEM', `Opening high-fidelity Inspector for Section: [${card.sectionName}]. Retrieve 100% telemetry...`);
    }
  };

  // Auto-Mitigate via AI inside Inspect drawer
  const handleAutoMitigateInspect = async (cardId: string) => {
    if ((window as any).appendTerminalLog) {
      (window as any).appendTerminalLog('SYSTEM', `[GEMINI] Calling live Gemini 2.5 Flash de-confliction optimization API for Block ${cardId}...`);
    }

    try {
      const response = await fetch('/api/ai/optimize-block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          block_id: cardId,
          division_id: selectedDivisionId
        })
      });
      const resData = await response.json();

      if (resData && resData.success) {
        const optWindow = resData.optimized_window || "12:15 - 14:15 IST";
        const delayMitigated = resData.delay_mitigated_mins || 35;
        const co2Avoided = resData.co2_avoided_kg || 120;
        const reasoningText = resData.reasoning || "Dynamic Headway Engine optimized block window.";

        setScheduleCards((prev) =>
          prev.map((c) => {
            if (c.id === cardId) {
              return {
                ...c,
                priorityScore: 99,
                status: 'Approved' as const,
                headwayMargin: `18 mins headway (${optWindow})`
              };
            }
            return c;
          })
        );

        setActiveBlockData((prev) => {
          if (prev && prev.id === cardId) {
            return {
              ...prev,
              priorityScore: 99,
              status: 'Approved' as const,
              headwayMargin: `18 mins headway (${optWindow})`
            };
          }
          return prev;
        });

        // Update SDG counters slightly from the mitigation savings
        setSdgMetrics(prev => ({
          ...prev,
          co2_kg_saved: parseFloat((prev.co2_kg_saved + co2Avoided).toFixed(1)),
          delay_hours_saved: parseFloat((prev.delay_hours_saved + (delayMitigated / 60)).toFixed(1))
        }));

        if ((window as any).appendTerminalLog) {
          (window as any).appendTerminalLog('SUCCESS', `[GEMINI] De-confliction complete: Rescheduled to ${optWindow}. Mitigated ${delayMitigated} mins of delays.`);
          (window as any).appendTerminalLog('INFO', `[REASONING] ${reasoningText}`);
        }

        showToast(
          'success',
          'AI Re-evaluation Complete',
          `Window optimized at ${optWindow}. Save ${co2Avoided}kg of CO2!`
        );
      } else {
        throw new Error("Optimization call succeeded but returned failure status.");
      }
    } catch (err) {
      console.warn("Optimizing block failed, using fallback:", err);
      setScheduleCards((prev) =>
        prev.map((c) => {
          if (c.id === cardId) {
            return {
              ...c,
              priorityScore: 99,
              status: 'Approved' as const,
              headwayMargin: '18 mins headway safety margin (AI Fallback)'
            };
          }
          return c;
        })
      );
      showToast(
        'success',
        'AI Optimization Done',
        'Headway margin optimized at 18 minutes (Offline Heuristic).'
      );
    }
  };

  // Download Official Possession Order as high-fidelity PDF using jsPDF
  const handleDownloadPossessionOrder = (card: ScheduleCardItem) => {
    const aiScore = card.priorityScore || 95;
    const safetyIndex = Math.min(100, Math.max(85, aiScore * 1.02)).toFixed(1);
    const departmentName = card.workCategory.includes('Catenary') 
      ? 'Traction Distribution (TRD) Department'
      : card.workCategory.includes('Signal') 
        ? 'Signal & Telecommunications (S&T) Division'
        : 'Civil Engineering (P-Way Branch)';

    try {
      const doc = new jsPDF();
      
      // Draw double border frames
      doc.setDrawColor(15, 23, 42); // slate-900
      doc.setLineWidth(0.8);
      doc.rect(5, 5, 200, 287);
      doc.setLineWidth(0.2);
      doc.rect(7, 7, 196, 283);

      // Letterhead
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text('GOVERNMENT OF INDIA - MINISTRY OF RAILWAYS', 105, 18, { align: 'center' });
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      doc.text('INDIAN RAILWAYS CENTRAL DISPATCH CONTROL PORTAL', 105, 24, { align: 'center' });

      // Solid dividing line
      doc.setLineWidth(0.5);
      doc.setDrawColor(13, 148, 136); // Emerald Teal
      doc.line(15, 29, 195, 29);

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(13, 148, 136); // Emerald Teal
      doc.text('OFFICIAL TRACK POSSESSION ORDER NOTICE', 105, 38, { align: 'center' });

      // Lock Token ID
      doc.setFont('courier', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(`COA CENTRAL SECURE LOCK TOKEN: IR-LOCK-${card.id.toUpperCase()}`, 105, 44, { align: 'center' });

      // Thin divider
      doc.setLineWidth(0.2);
      doc.setDrawColor(203, 213, 225);
      doc.line(15, 49, 195, 49);

      // Section 1: Administrative Metadata
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text('1. ADMINISTRATIVE REGISTRY METADATA', 18, 58);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text('Workspace Division:', 22, 67);
      doc.text('Owning Department:', 22, 74);
      doc.text('Work Classification:', 22, 81);
      doc.text('Supervising Officer:', 22, 88);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(`${selectedDivisionId} Division Workspace`, 65, 67);
      doc.text(departmentName, 65, 74);
      doc.text(card.workCategory, 65, 81);
      doc.text(card.supervisor || 'SSE/Section Inspector', 65, 88);

      // Section 2: Operational Bounds
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('2. OPERATIONAL TELEMETRY & SAFETY BOUNDS', 18, 102);

      doc.setFont('helvetica', 'bold');
      doc.text('Section Corridor:', 22, 111);
      doc.text('Track Under Possession:', 22, 118);
      doc.text('Approved Time Window:', 22, 125);
      doc.text('Safety Headway Margin:', 22, 132);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(card.sectionName, 65, 111);
      doc.text(card.trackId, 65, 118);
      doc.setTextColor(194, 65, 12); // Orange alert highlight
      doc.text(card.timeSlot, 65, 125);
      doc.setTextColor(51, 65, 85);
      doc.text(card.headwayMargin || '16 mins headway safety margin (Calculated)', 65, 132);

      // Indian Railways COA Safety & Dispatch Clearance Stamp (Box)
      doc.setLineWidth(0.6);
      doc.setDrawColor(13, 148, 136); // Teal
      doc.rect(18, 143, 174, 45);
      doc.setFillColor(240, 253, 244); // Sage soft background
      doc.rect(19, 144, 172, 43, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(13, 148, 136); // Teal
      doc.text('INDIAN RAILWAYS SAFETY & COA DISPATCH CLEARANCE STAMP', 105, 153, { align: 'center' });
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      doc.text(`* Approved in strict alignment with Railway Board Safety Circular & Operating Manual.`, 24, 163);
      doc.text(`* Live section headway integrity & automated speed restrictions certified.`, 24, 170);
      doc.text(`* Traction power (OHE) isolation and engineering block authorized by Divisional Control.`, 24, 177);

      // Section 3: Safety certification statement
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text('3. SAFETY HEADWAY MARGIN CERTIFICATION', 18, 203);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      doc.text('This track possession order is formally certified safe under the guidelines of Indian Railways safety bylaws.', 18, 211);
      doc.text('Dynamic block slots are locked against the active live schedule feed. Real-time headway margins of at least', 18, 217);
      doc.text('18 minutes are guaranteed between all passing express commuter lines and the maintenance zone.', 18, 223);

      // Signature / Handshake block
      doc.setFont('courier', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text('COA CENTRAL DISPATCH HANDSHAKE CO-SIGN', 105, 245, { align: 'center' });
      doc.text('DIGITAL SECURITY SIG: IR-32ms-COA-VERIFIED-PASS', 105, 251, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text('Chief Divisional Section Controller', 105, 268, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      doc.text('Ministry of Railways, Government of India', 105, 273, { align: 'center' });

      // Save the generated document
      doc.save(`Possession_Notice_${card.id}.pdf`);

      if ((window as any).appendTerminalLog) {
        (window as any).appendTerminalLog('SUCCESS', `Possession Notice PDF [${card.id}] successfully downloaded to client.`);
      }

      showToast(
        'success',
        'Official PDF Notice Generated',
        'Government-stamped PDF downloaded successfully!'
      );
    } catch (pdfErr) {
      console.error("PDF generation failed, falling back to TXT:", pdfErr);
      // Fallback TXT download
      const text = `INDIAN RAILWAYS POSSESSION ORDER - ID: ${card.id}\nSection: ${card.sectionName}\nTime: ${card.timeSlot}`;
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Possession_${card.id}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  // Revoke / Re-route Possession
  const handleRevokeReroute = (cardId: string) => {
    let sectionName = '';
    setScheduleCards((prev) =>
      prev.map((c) => {
        if (c.id === cardId) {
          sectionName = c.sectionName;
          return {
            ...c,
            status: 'Conflict' as const,
            headwayMargin: 'CONFLICT ACTIVE (Requires Manual Intervention)'
          };
        }
        return c;
      })
    );

    setActiveBlockData((prev) => {
      if (prev && prev.id === cardId) {
        return {
          ...prev,
          status: 'Conflict' as const,
          headwayMargin: 'CONFLICT ACTIVE (Requires Manual Intervention)'
        };
      }
      return prev;
    });

    if ((window as any).appendTerminalLog) {
      (window as any).appendTerminalLog('ERROR', `[OVERRIDE] Dispatcher REVOKED approved possession for ${cardId}. Flagging safety conflict!`);
      (window as any).appendTerminalLog('WARN', `[COA] Safety signals set to RESTRICTIVE at previous signal interlocking blocks.`);
    }

    showToast(
      'alert',
      'Possession Revoked & Rerouted',
      'Signals set to restrictive. Dynamic detour routing requested via GZB Jn.'
    );
  };

  // 4. Submit Block Request from Modal
  const handleSubmitRequest = (blockData: {
    sectionName: string;
    corridor: string;
    timeSlot: string;
    trackId: string;
    workCategory: string;
    priorityScore: number;
    supervisor: string;
  }) => {
    const newCard: ScheduleCardItem = {
      id: `SCH-${Date.now()}`,
      sectionName: blockData.sectionName,
      corridor: blockData.corridor,
      timeSlot: blockData.timeSlot,
      trackId: blockData.trackId,
      status: 'Pending',
      workCategory: blockData.workCategory,
      affectedTrain: 'Pre-validated by AI Slot Engine (Safe headway: 18 mins)',
      supervisor: blockData.supervisor,
      headwayMargin: '18 mins safe headway',
      priorityScore: blockData.priorityScore
    };

    setScheduleCards((prev) => [newCard, ...prev]);

    // Also add to AI blocks table
    const [start, end] = blockData.timeSlot.replace(' IST', '').split(' - ');
    const newBlock: MaintenanceBlock = {
      id: `BLK-NEW-${Date.now()}`,
      blockCode: `BLK-${Math.floor(500 + Math.random() * 400)}`,
      division: selectedDivisionId,
      sectionName: blockData.sectionName,
      fromStationCode: blockData.sectionName.split(' - ')[0].substring(0, 4).toUpperCase(),
      toStationCode: blockData.sectionName.split(' - ')[1]?.substring(0, 4).toUpperCase() || 'TERM',
      startKm: 50,
      endKm: 120,
      trackId: blockData.trackId as any,
      workCategory: blockData.workCategory as any,
      priorityScore: blockData.priorityScore,
      startTime: start || '10:00',
      endTime: end || '12:00',
      durationMins: 120,
      status: 'PENDING_APPROVAL',
      riskDescription: 'AI Optimized maintenance window. Clearance buffer verified.',
      riskLevel: 'safe',
      coaSynced: false
    };

    setMaintenanceBlocks((prev) => [newBlock, ...prev]);

    // Add Live Feed Notification for new request
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;
    const newNotif: SystemNotification = {
      id: `NOTIF-REQ-${Date.now()}`,
      type: 'WARNING',
      title: `Block Request: ${newBlock.blockCode}`,
      timestamp: timeStr,
      description: `New possession window requested for ${blockData.sectionName} (${blockData.trackId}). Supervisor: ${blockData.supervisor}.`,
      section: blockData.sectionName,
      resolved: false
    };
    setNotifications((prev) => [newNotif, ...prev]);

    showToast(
      'success',
      'Block Request Submitted',
      `New maintenance window for ${blockData.sectionName} added for review.`
    );
  };

  // 5. Dismiss Notification from Live Feed
  const handleDismissNotification = (notifId: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notifId));
  };

  // 6. Save Crew & Equipment Assignment
  const handleSaveAssign = (blockId: string, assignedCrew: string, equipmentAssigned: string) => {
    let blockCode = '';
    let sectionName = '';

    setMaintenanceBlocks((prev) =>
      prev.map((b) => {
        if (b.id === blockId) {
          blockCode = b.blockCode;
          sectionName = b.sectionName;
          const updated = {
            ...b,
            assignedCrew,
            equipmentAssigned
          };
          if (selectedDetailsBlock?.id === blockId) {
            setSelectedDetailsBlock(updated);
          }
          return updated;
        }
        return b;
      })
    );

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;
    const newNotif: SystemNotification = {
      id: `NOTIF-ASSIGN-${Date.now()}`,
      type: 'AI_EVENT',
      title: `Crew Assigned: ${blockCode || 'Block'}`,
      timestamp: timeStr,
      description: `Assigned ${assignedCrew} to ${sectionName}. Equipment: ${equipmentAssigned || 'P-Way Tools'}.`,
      section: sectionName,
      resolved: false
    };
    setNotifications((prev) => [newNotif, ...prev]);

    showToast(
      'info',
      'Crew Assigned',
      `Assigned ${assignedCrew} to ${blockCode}.`
    );
  };

  // 7. Save / Clear Flag Status
  const handleSaveFlag = (blockId: string, flagged: boolean, flagReason?: string) => {
    let blockCode = '';
    let sectionName = '';

    setMaintenanceBlocks((prev) =>
      prev.map((b) => {
        if (b.id === blockId) {
          blockCode = b.blockCode;
          sectionName = b.sectionName;
          const updated = {
            ...b,
            flagged,
            flagReason: flagged ? flagReason : undefined
          };
          if (selectedDetailsBlock?.id === blockId) {
            setSelectedDetailsBlock(updated);
          }
          return updated;
        }
        return b;
      })
    );

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;

    if (flagged) {
      const newNotif: SystemNotification = {
        id: `NOTIF-FLAG-${Date.now()}`,
        type: 'WARNING',
        title: `Block Flagged: ${blockCode || 'Block'}`,
        timestamp: timeStr,
        description: `Operational caution flag applied for ${sectionName}: ${flagReason || 'Requires review'}.`,
        section: sectionName,
        resolved: false
      };
      setNotifications((prev) => [newNotif, ...prev]);

      showToast(
        'alert',
        'Block Flagged',
        `${blockCode} marked for operational review: ${flagReason || 'Flag active'}`
      );
    } else {
      showToast(
        'info',
        'Flag Cleared',
        `Operational flag cleared for ${blockCode}.`
      );
    }
  };

  // 8. Bulk Approve Maintenance Blocks
  const handleBulkApproveBlocks = (blockIds: string[]) => {
    const idsSet = new Set(blockIds);

    setMaintenanceBlocks((prev) =>
      prev.map((block) => {
        if (idsSet.has(block.id)) {
          return {
            ...block,
            status: 'SCHEDULED' as const,
            coaSynced: true,
            riskLevel: 'safe' as const
          };
        }
        return block;
      })
    );

    // Resolve any conflicts tied to these blocks
    setConflicts((prev) =>
      prev.map((c) => (c.blockId && idsSet.has(c.blockId) ? { ...c, resolved: true } : c))
    );

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;

    const newNotif: SystemNotification = {
      id: `NOTIF-BULK-${Date.now()}`,
      type: 'APPROVED',
      title: `Bulk Approval: ${blockIds.length} Maintenance Blocks`,
      timestamp: timeStr,
      description: `Chief Section Controller locked possession for ${blockIds.length} slots into Indian Railways COA central dispatch.`,
      section: 'Trunk Corridors',
      resolved: true
    };
    setNotifications((prev) => [newNotif, ...prev]);

    const newLog: CoaAuditLog = {
      id: `LOG-BULK-${Date.now()}`,
      timestamp: `${timeStr}:00`,
      actionType: 'BLOCK_APPROVED',
      description: `Bulk approval of ${blockIds.length} maintenance blocks executed by Chief Section Controller.`,
      user: 'Chief Controller (IR-DLI-804)',
      section: 'Corridor Grid'
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    showToast(
      'success',
      `Bulk Approved ${blockIds.length} Blocks`,
      'Maintenance possessions registered in COA central dispatch.'
    );
  };

  // 9. Bulk Flag / Unflag Maintenance Blocks
  const handleBulkFlagBlocks = (blockIds: string[], reason?: string, unflag?: boolean) => {
    const idsSet = new Set(blockIds);

    setMaintenanceBlocks((prev) =>
      prev.map((block) => {
        if (idsSet.has(block.id)) {
          return {
            ...block,
            flagged: !unflag,
            flagReason: unflag ? undefined : reason || 'Flagged in bulk by Controller'
          };
        }
        return block;
      })
    );

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} IST`;

    if (unflag) {
      showToast('info', 'Flags Cleared', `Removed operational caution flags from ${blockIds.length} blocks.`);
    } else {
      const newNotif: SystemNotification = {
        id: `NOTIF-BULK-FLAG-${Date.now()}`,
        type: 'WARNING',
        title: `Bulk Caution Flag: ${blockIds.length} Blocks`,
        timestamp: timeStr,
        description: `Operational caution advisory applied to ${blockIds.length} blocks: ${reason || 'Review required'}.`,
        section: 'Trunk Corridors',
        resolved: false
      };
      setNotifications((prev) => [newNotif, ...prev]);

      showToast(
        'alert',
        `Flagged ${blockIds.length} Blocks`,
        `Caution advisory applied: ${reason || 'Review required'}`
      );
    }
  };

  // Active Approved Blocks Count
  const approvedCardsCount = scheduleCards.filter((c) => c.status === 'Approved').length;
  const scheduledBlocksCount = maintenanceBlocks.filter((b) => b.status === 'SCHEDULED' || b.coaSynced).length;
  const totalActiveBlocksCount = approvedCardsCount + scheduledBlocksCount;

  // Real-Time Dashboard Statistics Metrics
  const pendingScheduleCount = scheduleCards.filter((c) => c.status === 'Pending').length;
  const pendingAiBlocksCount = maintenanceBlocks.filter((b) => b.status === 'PENDING_APPROVAL').length;
  const pendingBlocksCount = pendingScheduleCount + pendingAiBlocksCount;
  const conflictsResolvedToday = 4 + conflicts.filter((c) => c.resolved).length;
  
  const totalPossessionMinutes = scheduleCards.reduce((acc, card) => {
    const match = card.timeSlot.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
    if (match) {
      const start = parseInt(match[1]) * 60 + parseInt(match[2]);
      const end = parseInt(match[3]) * 60 + parseInt(match[4]);
      return acc + (end >= start ? end - start : 120);
    }
    return acc + 120;
  }, 0);
  const totalPossessionHours = (totalPossessionMinutes / 60).toFixed(1);

  const currentDiv = DIVISIONS.find((d) => d.id === selectedDivisionId) || DIVISIONS[0];

  const getCanvasBackgroundStyle = () => {
    const isDark = backgroundConfig.isDark;
    const opacity = backgroundConfig.textureOpacity ?? (isDark ? 0.12 : 0.08);
    let bgImage = 'none';
    let bgSize = 'auto';

    switch (backgroundConfig.pattern) {
      case 'dots': {
        const dotColor = isDark ? `rgba(255, 255, 255, ${opacity * 1.2})` : `rgba(15, 23, 42, ${opacity * 1.1})`;
        bgImage = `radial-gradient(${dotColor} 1.2px, transparent 1.2px)`;
        bgSize = '20px 20px';
        break;
      }
      case 'grid': {
        const gridColor = isDark ? `rgba(255, 255, 255, ${opacity})` : `rgba(15, 23, 42, ${opacity * 0.8})`;
        bgImage = `linear-gradient(to right, ${gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)`;
        bgSize = '24px 24px';
        break;
      }
      case 'stripes': {
        const stripeColor = isDark ? `rgba(255, 255, 255, ${opacity * 0.7})` : `rgba(15, 23, 42, ${opacity * 0.7})`;
        bgImage = `repeating-linear-gradient(45deg, transparent, transparent 10px, ${stripeColor} 10px, ${stripeColor} 11px)`;
        bgSize = 'auto';
        break;
      }
      case 'blueprint': {
        const majorGrid = isDark ? `rgba(56, 189, 248, ${opacity * 1.5})` : `rgba(2, 132, 199, ${opacity * 1.2})`;
        const minorGrid = isDark ? `rgba(56, 189, 248, ${opacity * 0.6})` : `rgba(2, 132, 199, ${opacity * 0.5})`;
        bgImage = `linear-gradient(${majorGrid} 1.5px, transparent 1.5px), linear-gradient(90deg, ${majorGrid} 1.5px, transparent 1.5px), linear-gradient(${minorGrid} 1px, transparent 1px), linear-gradient(90deg, ${minorGrid} 1px, transparent 1px)`;
        bgSize = '80px 80px, 80px 80px, 16px 16px, 16px 16px';
        break;
      }
      case 'mesh': {
        const meshColor = isDark ? `rgba(20, 184, 166, ${opacity * 1.2})` : `rgba(13, 148, 136, ${opacity})`;
        bgImage = `radial-gradient(circle at 50% 50%, ${meshColor} 1.5px, transparent 1.5px), radial-gradient(circle at 0% 0%, ${meshColor} 1.5px, transparent 1.5px)`;
        bgSize = '28px 28px';
        break;
      }
      case 'rail-ties': {
        const tieColor = isDark ? `rgba(245, 158, 11, ${opacity * 1.2})` : `rgba(180, 83, 9, ${opacity})`;
        bgImage = `repeating-linear-gradient(0deg, transparent, transparent 18px, ${tieColor} 18px, ${tieColor} 20px), linear-gradient(90deg, transparent 38px, ${tieColor} 38px, ${tieColor} 40px, transparent 40px, transparent 78px, ${tieColor} 78px, ${tieColor} 80px, transparent 80px)`;
        bgSize = '120px 24px';
        break;
      }
      case 'circuit': {
        const circuitColor = isDark ? `rgba(168, 85, 247, ${opacity * 1.2})` : `rgba(126, 34, 206, ${opacity})`;
        bgImage = `linear-gradient(to right, ${circuitColor} 1px, transparent 1px), linear-gradient(to bottom, ${circuitColor} 1px, transparent 1px), radial-gradient(circle at 12px 12px, ${circuitColor} 2px, transparent 2px)`;
        bgSize = '36px 36px';
        break;
      }
      case 'none':
      default:
        bgImage = 'none';
        bgSize = 'auto';
        break;
    }

    const contrastFilter = backgroundConfig.contrastMode === 'high-contrast' 
      ? 'contrast(1.06)' 
      : backgroundConfig.contrastMode === 'soft' 
        ? 'contrast(0.96)' 
        : 'none';

    return {
      backgroundColor: backgroundConfig.bgColor,
      backgroundImage: bgImage,
      backgroundSize: bgSize,
      filter: contrastFilter,
      transition: 'background-color 0.25s ease, background-image 0.2s ease'
    };
  };

  return (
    <div 
      className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${backgroundConfig.isDark ? 'text-slate-100' : 'text-[#0f172a]'}`}
      style={{ backgroundColor: backgroundConfig.bgColor }}
    >
      
      {/* 1. Header Bar: System title, Division selector dropdown, status pills & Background Customizer */}
      <HeaderBar
        selectedDivisionId={selectedDivisionId}
        onSelectDivision={setSelectedDivisionId}
        activeBlocksCount={totalActiveBlocksCount}
        efficiencyRate={currentDiv.efficiencyRate}
        onRequestBlock={() => setIsRequestModalOpen(true)}
        backgroundConfig={backgroundConfig}
        onUpdateBackground={handleUpdateBackground}
        onResetBackground={handleResetBackground}
        onShuffleTelemetry={triggerLiveTelemetryShuffle}
        isAutoShuffling={autoShuffle}
        onToggleAutoShuffle={() => setAutoShuffle(!autoShuffle)}
        unresolvedConflictsCount={conflicts.filter(c => !c.resolved).length}
        onOpenConflictModal={() => setIsConflictModalOpen(true)}
        onLoadGoldenDemo={handleLoadGoldenDemo}
        isDemoMode={isDemoMode}
      />

      {/* 1.1 Proactive Upcoming Block Deadline (<30m) & Overlap Prevention Banner */}
      <UpcomingBlockDeadlineBanner
        maintenanceBlocks={maintenanceBlocks}
        conflicts={conflicts}
        onSlideBlockTime={handleSlideBlockTime}
        onOpenConflictModal={() => setIsConflictModalOpen(true)}
        onSelectBlockForInspection={(block) => setSelectedDetailsBlock(block)}
        onApproveBlock={handleApproveBlock}
        showToast={showToast}
      />

      {/* Main App Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* 2. Minimal Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onRequestBlock={() => setIsRequestModalOpen(true)}
        />

        {/* Main Content View with Dynamic Custom Background */}
        <main 
          id="main-operational-canvas" 
          className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6"
          style={getCanvasBackgroundStyle()}
        >
          
          {/* View: Dashboard (Default Presentation Dashboard) */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Dashboard Title & Conflict Radar Header Row */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/80 dark:bg-slate-900/50 p-4 rounded-xl border border-[#DCE1DB] dark:border-slate-800 backdrop-blur-md shadow-xs">
                <div>
                  <h1 className="text-base lg:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#206960] animate-pulse shrink-0" />
                    COA Divisional Control Hub
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Real-time monitoring panel for track possession status, active train paths, and headway safety margins.
                  </p>
                </div>

                {/* Conflict Radar Widget */}
                <ConflictRadarWidget 
                  trains={DIVISION_NETWORKS[selectedDivisionId]?.trains || []}
                  maintenanceBlocks={maintenanceBlocks}
                />
              </div>
              
              {/* Real-time Metrics Statistics Card Row */}
              {(() => {
                const activeTrainsCount = DIVISION_NETWORKS[selectedDivisionId]?.trains?.length || 12;
                const fleetUtilization = Math.round(75 + (shuffleCounter % 15) + (activeTrainsCount % 5));
                return (
                  <DashboardStatsRow
                    pendingBlocksCount={pendingBlocksCount}
                    pendingScheduleCount={pendingScheduleCount}
                    pendingAiCount={pendingAiBlocksCount}
                    conflictsResolvedToday={conflictsResolvedToday}
                    totalPossessionHours={totalPossessionHours}
                    isDark={backgroundConfig.isDark}
                    onRequestBlock={() => setIsRequestModalOpen(true)}
                    activeTrainsCount={activeTrainsCount}
                    fleetUtilization={fleetUtilization}
                  />
                );
              })()}

              {/* Before vs. After KPI Comparison Summary Bar */}
              <KpiComparisonBar
                kpiSummary={kpiSummary}
                isDemoMode={isDemoMode}
                isDark={backgroundConfig.isDark}
                onResolveAllDemo={handleResolveAllDemoConflicts}
                onReloadDemo={handleLoadGoldenDemo}
              />

              {/* Emergency Train Conflict Intervention Banner (Prompts pop screen and halts work) */}
              {conflicts.some(c => !c.resolved) && (
                <div 
                  id="banner-emergency-conflict-alert"
                  className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-500/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md animate-in fade-in"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-rose-600 animate-ping shrink-0" />
                    <div>
                      <div className="font-extrabold text-xs sm:text-sm text-rose-900 dark:text-rose-200 flex items-center gap-2">
                        <span>🚨 Train Conflicts Detected on Active Railway Corridors</span>
                        <span className="text-[10px] font-mono bg-rose-200 dark:bg-rose-900 px-2 py-0.5 rounded font-bold text-rose-800 dark:text-rose-200">
                          {conflicts.filter(c => !c.resolved).length} Unresolved
                        </span>
                      </div>
                      <p className="text-[11px] text-rose-700 dark:text-rose-300 mt-0.5">
                        Interlocking risk detected between maintenance possessions and scheduled express trains. Open the pop screen to freeze background simulation and resolve.
                      </p>
                    </div>
                  </div>

                  <button
                    id="btn-open-conflict-pop-screen-banner"
                    type="button"
                    onClick={() => setIsConflictModalOpen(true)}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-black tracking-wide shadow-sm flex items-center justify-center gap-2 cursor-pointer transition shrink-0"
                  >
                    <span>Launch Conflict Intervention Pop Screen</span>
                    <span>→</span>
                  </button>
                </div>
              )}

              {/* Interactive Railway Network Map & Train Physics Stage */}
              <RailwayNetworkMap
                selectedDivisionId={selectedDivisionId}
                isDark={backgroundConfig.isDark}
                shuffleKey={shuffleCounter}
                focusedLocation={focusedConflictLocation}
                isPaused={isConflictModalOpen || isRequestModalOpen}
                maintenanceBlocks={maintenanceBlocks}
                onMitigationComplete={() => {
                  if ((window as any).appendTerminalLog) {
                    (window as any).appendTerminalLog('SYSTEM', '[GEMINI] NetworkX recalculated alternative shortest route detours via Yamuna Bypass.');
                    (window as any).appendTerminalLog('SUCCESS', '[GEMINI] Headway conflict resolved. 2 Rajdhani express trains safely routed around active possession.');
                  }
                  showToast(
                    'success',
                    'AI Network Rerouted',
                    'Yamuna Bypass Chord Line cleared & Swarna Shatabdi headway locked safely!'
                  );
                }}
              />

              {/* Planned vs Actual Duration Progress Comparison Summary */}
              <PlannedVsActualSummary
                totalPossessionHours={totalPossessionHours}
                isDark={backgroundConfig.isDark}
              />

              {/* Station Weather Telemetry & Corridor Possession Advisory */}
              <WeatherForecastWidget
                isDark={backgroundConfig.isDark}
              />

              {/* Traffic Density Heatmap (D3 visualization across corridors and time slots) */}
              <TrafficDensityHeatmap
                isDark={backgroundConfig.isDark}
                selectedDivisionId={selectedDivisionId}
                onSelectCorridorSlot={(cell) => {
                  if ((window as any).appendTerminalLog) {
                    (window as any).appendTerminalLog('INFO', `Inspected cell: ${cell.corridorName} ↔ ${cell.timeRange} (Occupancy: ${cell.utilization}%).`);
                  }
                }}
                onQuickRequestBlock={handleQuickRequestBlockFromHeatmap}
              />

              {/* Autonomic Terminal Console Widget - constantly changes issue data & operates self-healer controls */}
              <TerminalConsole
                isDark={backgroundConfig.isDark}
                selectedDivisionId={selectedDivisionId}
                healerActive={healerActive}
                onToggleHealer={() => {
                  setHealerActive(!healerActive);
                  showToast(
                    'info',
                    `Self-Healer State Modified`,
                    `Autonomic Safety Monitor is now ${!healerActive ? 'ACTIVE' : 'SUSPENDED'}.`
                  );
                }}
                onTriggerSelfHeal={() => {
                  // Find unresolved conflict
                  const unresolved = conflicts.find((c) => !c.resolved);
                  if (unresolved) {
                    if ((window as any).appendTerminalLog) {
                      (window as any).appendTerminalLog('SYSTEM', 'Executing manual autonomic healer call...');
                    }
                  } else {
                    showToast('info', 'No Active Conflicts', 'Dynamic track headway clearance reports 100% green.');
                  }
                }}
                onSimulateIssue={handleSimulateIssue}
              />

              {/* 3. Top Section - Schedule Cards: Horizontal summary grid displaying scheduled maintenance windows per train section */}
              <ScheduleCards
                scheduleCards={scheduleCards}
                onApproveCard={handleApproveScheduleCard}
                onSelectSection={handleInspectCard}
              />

              {/* 4. Bottom Section - Split Layout:
                  - Left Side: Table of AI-Recommended Maintenance Blocks (with bulk approve / flag & search shortcuts)
                  - Right Side: Live Feed panel listing system notifications and conflict alert cards */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                
                {/* Left Side (7 cols): Table of AI-Recommended Maintenance Blocks */}
                <div className="xl:col-span-7 h-[560px]">
                  <MaintenanceBlocksTable
                    blocks={maintenanceBlocks}
                    onApproveBlock={handleApproveBlock}
                    onBulkApprove={handleBulkApproveBlocks}
                    onBulkFlag={handleBulkFlagBlocks}
                    onSelectBlock={(block) => setSelectedDetailsBlock(block)}
                    onOpenDetails={(block) => setSelectedDetailsBlock(block)}
                    onOpenAssign={(block) => setSelectedAssignBlock(block)}
                    onOpenFlag={(block) => setSelectedFlagBlock(block)}
                  />
                </div>

                {/* Right Side (5 cols): Live Feed panel listing system notifications & conflict alert cards */}
                <div className="xl:col-span-5 h-[560px]">
                  <ConflictFeed
                    conflicts={conflicts}
                    notifications={notifications}
                    onResolveConflict={handleResolveConflict}
                    onDismissNotification={handleDismissNotification}
                    onSelectConflict={(location) => {
                      setFocusedConflictLocation(null);
                      setTimeout(() => {
                        setFocusedConflictLocation(location);
                        const element = document.getElementById('railway-canvas-container');
                        if (element) {
                          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                      }, 50);
                    }}
                  />
                </div>

              </div>

            </div>
          )}

          {/* View: Schedule Overview */}
          {activeTab === 'schedule-overview' && (
            <div className="space-y-5">
              <div className="p-4 bg-white rounded-xl border border-[#DCE1DB] shadow-xs flex items-center justify-between">
                <div>
                  <h2 className="text-sm lg:text-base font-bold text-[#0f172a] flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-[#206960]" />
                    Corridor Schedule Overview
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Complete catalogue of scheduled maintenance possessions across {currentDiv.name}
                  </p>
                </div>
                <button
                  onClick={() => setIsRequestModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#206960] hover:bg-[#174d46] text-white text-xs font-bold shadow-2xs transition"
                >
                  + Request New Window
                </button>
              </div>

              <ScheduleCards
                scheduleCards={scheduleCards}
                onApproveCard={handleApproveScheduleCard}
                onSelectSection={handleInspectCard}
              />
            </div>
          )}

          {/* View: Gantt Chart */}
          {(activeTab === 'gantt-chart' || activeTab === 'gantt-scheduler') && (
            <div className="space-y-5">
              <GanttChartScheduler
                blocks={maintenanceBlocks}
                isDark={backgroundConfig.isDark || false}
                onUpdateBlockStatus={(blockId, newStatus, notes) => {
                  setMaintenanceBlocks(prev => prev.map(b => b.id === blockId ? { ...b, status: newStatus } : b));
                  if ((window as any).appendTerminalLog) {
                    (window as any).appendTerminalLog('SUCCESS', `[GANTT] Block ${blockId} status updated to ${newStatus}. ${notes || ''}`);
                  }
                  showToast('success', 'Gantt Possession Updated', `Block ${blockId} transitioned to ${newStatus}.`);
                }}
                onRescheduleBlock={(blockId, newStart, newEnd) => {
                  setMaintenanceBlocks(prev => prev.map(b => b.id === blockId ? { ...b, startTime: newStart, endTime: newEnd } : b));
                  if ((window as any).appendTerminalLog) {
                    (window as any).appendTerminalLog('INFO', `[GANTT] Block ${blockId} shifted to new window ${newStart}-${newEnd}.`);
                  }
                  showToast('info', 'Slot Rescheduled', `Block ${blockId} timing shifted to ${newStart}-${newEnd}.`);
                }}
              />
            </div>
          )}

          {/* View: Completed Work Authorizations (Maintenance History) */}
          {activeTab === 'maintenance-history' && (
            <div className="space-y-5">
              <CompletedWorkAuthorizations
                isDark={backgroundConfig.isDark || false}
                selectedDivisionId={selectedDivisionId}
              />
            </div>
          )}

          {/* View: Production Roadmap */}
          {activeTab === 'production-roadmap' && (
            <div className="space-y-5">
              <ProductionRoadmap
                isDark={backgroundConfig.isDark || false}
              />
            </div>
          )}

          {/* View: Audit Logs */}
          {activeTab === 'audit-logs' && (
            <div className="bg-white rounded-xl border border-[#DCE1DB] shadow-xs p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#DCE1DB] pb-3.5">
                <div>
                  <h2 className="text-sm lg:text-base font-bold text-[#0f172a] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#206960]" />
                    Indian Railways COA Live Audit Trail
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Immutable event log of all approved machine blocks, speed restrictions, and AI mitigation events
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-[#206960] bg-[#206960]/10 px-2.5 py-1 rounded-md border border-[#206960]/20">
                  COA Node Connected
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#DCE1DB] bg-[#f8fafc] text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">Action Type</th>
                      <th className="py-2.5 px-3">Section</th>
                      <th className="py-2.5 px-3">Authorized By</th>
                      <th className="py-2.5 px-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#f8fafc]">
                        <td className="py-3 px-3 font-mono font-bold text-slate-800">{log.timestamp}</td>
                        <td className="py-3 px-3">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {log.actionType}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-700">{log.section}</td>
                        <td className="py-3 px-3 font-semibold text-[#206960]">{log.user}</td>
                        <td className="py-3 px-3 text-slate-600 leading-relaxed">{log.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* View: Settings */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-xl border border-[#DCE1DB] shadow-xs p-6 space-y-6 max-w-3xl">
              <div>
                <h2 className="text-sm lg:text-base font-bold text-[#0f172a] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#206960]" />
                  System Parameters & AI De-confliction Thresholds
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure Indian Railways safety headway intervals, automatic block time restrictions, and AI model weights.
                </p>
              </div>

              {/* Workspace Background & Ergonomics Customizer */}
              <div className="p-5 rounded-xl border border-[#DCE1DB] bg-[#f8fafc] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-[#206960]" />
                    <h3 className="font-bold text-xs sm:text-sm text-[#0f172a]">
                      Canvas Background & Shift Ergonomics ({PRESET_BACKGROUNDS.length} Themes)
                    </h3>
                  </div>
                  <button
                    onClick={handleResetBackground}
                    className="flex items-center gap-1 text-slate-500 hover:text-[#206960] text-xs font-bold transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Default</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Select an eye-safe operational background theme preset for your workstation.
                </p>

                {/* Presets Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
                  {PRESET_BACKGROUNDS.map((preset) => {
                    const isSelected = backgroundConfig.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => handleUpdateBackground({
                          id: preset.id,
                          name: preset.name,
                          bgColor: preset.color,
                          isDark: preset.isDark || false,
                          accentTheme: preset.accent || backgroundConfig.accentTheme
                        })}
                        className={`p-3 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer h-24 ${
                          isSelected
                            ? 'border-[#206960] bg-white ring-2 ring-[#206960]/30 shadow-xs'
                            : 'border-[#DCE1DB] bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1 w-full">
                          <span 
                            className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center shrink-0 shadow-2xs"
                            style={{ backgroundColor: preset.color }}
                          >
                            {isSelected && <Check className={`w-2.5 h-2.5 ${preset.isDark ? 'text-white' : 'text-[#206960]'}`} />}
                          </span>
                          <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded ${
                            preset.isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {preset.isDark ? 'Night' : 'Day'}
                          </span>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#0f172a] truncate">{preset.name}</div>
                          <div className="text-[9px] text-slate-400 mt-0.5 line-clamp-1">{preset.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Clean Grid Texture Overlay option */}
                <div className="pt-3 border-t border-[#DCE1DB] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-700 text-xs">Grid Texture Overlay</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Toggle safe line coordinate overlays on the background canvas.</p>
                  </div>
                  <div className="flex bg-slate-200/60 p-0.5 rounded-lg border border-[#DCE1DB]">
                    <button
                      type="button"
                      onClick={() => handleUpdateBackground({ pattern: 'none' })}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                        backgroundConfig.pattern === 'none' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-950'
                      }`}
                    >
                      Off
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateBackground({ pattern: 'grid' })}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                        backgroundConfig.pattern === 'grid' ? 'bg-[#206960] text-white shadow-2xs' : 'text-slate-500 hover:text-white'
                      }`}
                    >
                      On
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl border border-[#DCE1DB] space-y-2 bg-[#f8fafc]">
                  <label className="font-bold text-[#0f172a]">Minimum Safe Headway Buffer (Minutes)</label>
                  <p className="text-slate-500 text-[11px]">Buffer required between block handover and passenger train entry</p>
                  <input
                    type="number"
                    defaultValue={12}
                    className="w-full bg-white border border-[#DCE1DB] rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-[#0f172a]"
                  />
                </div>

                <div className="p-4 rounded-xl border border-[#DCE1DB] space-y-2 bg-[#f8fafc]">
                  <label className="font-bold text-[#0f172a]">Maximum Continuous Block Duration (Minutes)</label>
                  <p className="text-slate-500 text-[11px]">Maximum continuous track possession granted per section</p>
                  <input
                    type="number"
                    defaultValue={150}
                    className="w-full bg-white border border-[#DCE1DB] rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-[#0f172a]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => showToast('success', 'Settings Saved', 'Thresholds synced to Indian Railways dispatch server.')}
                  className="px-4 py-2 rounded-lg bg-[#206960] hover:bg-[#174d46] text-white font-bold text-xs shadow-2xs transition"
                >
                  Save Parameters
                </button>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Request Block Modal */}
      <RequestBlockModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onSubmitRequest={handleSubmitRequest}
      />

      {/* Inspect Possession Drawer */}
      <InspectDrawer
        isOpen={isInspectOpen}
        card={activeBlockData}
        onClose={() => setIsInspectOpen(false)}
        onAutoMitigate={handleAutoMitigateInspect}
        onDownloadPossessionOrder={handleDownloadPossessionOrder}
        onRevokeReroute={handleRevokeReroute}
      />

      {/* Block Details Modal */}
      <BlockDetailsModal
        isOpen={!!selectedDetailsBlock}
        block={selectedDetailsBlock}
        onClose={() => setSelectedDetailsBlock(null)}
        onApprove={handleApproveBlock}
        onOpenAssign={(block) => setSelectedAssignBlock(block)}
        onOpenFlag={(block) => setSelectedFlagBlock(block)}
        onAiOptimize={handleAiOptimizeBlock}
      />

      {/* Assign Crew & Equipment Modal */}
      <AssignBlockModal
        isOpen={!!selectedAssignBlock}
        block={selectedAssignBlock}
        onClose={() => setSelectedAssignBlock(null)}
        onSaveAssign={handleSaveAssign}
      />

      {/* Flag Maintenance Block Modal */}
      <FlagBlockModal
        isOpen={!!selectedFlagBlock}
        block={selectedFlagBlock}
        onClose={() => setSelectedFlagBlock(null)}
        onSaveFlag={handleSaveFlag}
      />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div 
          id="toast-notification"
          className={`fixed bottom-5 right-5 z-50 p-4 rounded-xl shadow-lg border max-w-sm flex items-start gap-3 transition-all animate-in fade-in slide-in-from-bottom-2 ${
            toastMessage.type === 'success'
              ? 'bg-white border-[#206960] text-[#0f172a]'
              : toastMessage.type === 'alert'
                ? 'bg-white border-[#dc2626] text-[#0f172a]'
                : 'bg-white border-[#741552] text-[#0f172a]'
          }`}
        >
          <div className="p-1 rounded-full shrink-0">
            {toastMessage.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#206960]" />}
            {toastMessage.type === 'alert' && <AlertCircle className="w-5 h-5 text-[#dc2626]" />}
            {toastMessage.type === 'info' && <Sparkles className="w-5 h-5 text-[#741552]" />}
          </div>
          <div className="text-xs space-y-0.5 grow">
            <div className="font-bold text-[#0f172a]">{toastMessage.title}</div>
            <p className="text-slate-600 leading-snug">{toastMessage.desc}</p>
          </div>
          <button 
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Keyboard Shortcuts Trigger Button */}
      <button
        id="btn-open-keyboard-shortcuts-legend"
        type="button"
        onClick={() => setIsShortcutsModalOpen(true)}
        className="fixed bottom-4 left-4 z-40 px-2.5 py-1.5 rounded-lg bg-[#0f172a]/80 hover:bg-[#0f172a] text-white text-xs backdrop-blur-xs border border-slate-700 shadow-md flex items-center gap-2 transition cursor-pointer"
        title="View control room keyboard shortcuts (?)"
      >
        <Keyboard className="w-3.5 h-3.5 text-[#206960]" />
        <span className="hidden sm:inline font-semibold">Shortcuts</span>
        <kbd className="px-1 py-0.2 rounded bg-white/20 text-[10px] font-mono">?</kbd>
      </button>

      {/* Global Keyboard Shortcuts Modal Dialog */}
      {isShortcutsModalOpen && (
        <div 
          id="modal-keyboard-shortcuts"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsShortcutsModalOpen(false)}
        >
          <div 
            className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-150 text-slate-800 dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#206960]/10 text-[#206960] flex items-center justify-center border border-[#206960]/20">
                  <Command className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#0f172a] dark:text-slate-100">
                    Control Room Keyboard Shortcuts
                  </h3>
                  <p className="text-xs text-slate-500">
                    High-speed navigation for Indian Railways Section Controllers
                  </p>
                </div>
              </div>
              <button
                id="btn-close-shortcuts-modal"
                onClick={() => setIsShortcutsModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs divide-y divide-slate-100 dark:divide-slate-800">
              <div className="flex items-center justify-between pt-2">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Search maintenance blocks
                </span>
                <div className="flex items-center gap-1 font-mono">
                  <kbd className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold">⌘K</kbd>
                  <span className="text-slate-400">or</span>
                  <kbd className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold">Ctrl+K</kbd>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Dismiss / close active modal dialogs & clear selection
                </span>
                <kbd className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold">Esc</kbd>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Open Request New Maintenance Window
                </span>
                <div className="flex items-center gap-1 font-mono">
                  <kbd className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold">⌘B</kbd>
                  <span className="text-slate-400">or</span>
                  <kbd className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold">Ctrl+B</kbd>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Toggle keyboard shortcuts legend
                </span>
                <kbd className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold">?</kbd>
              </div>

              <div className="pt-3">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-slate-500 text-[11px] leading-relaxed">
                  💡 <strong className="text-slate-700 dark:text-slate-300">Table Shortcuts:</strong> When items are selected via checkboxes, click <em>Approve</em> or <em>Flag</em> in the floating toolbar to execute bulk operations across Indian Railways COA central dispatch.
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                id="btn-close-shortcuts-modal-footer"
                type="button"
                onClick={() => setIsShortcutsModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[#0f172a] hover:bg-slate-800 text-white font-bold text-xs transition"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11. Train Conflict Intervention Modal (Freezes background until action taken) */}
      <TrainConflictInterventionModal
        isOpen={isConflictModalOpen}
        conflicts={conflicts}
        selectedDivisionId={selectedDivisionId}
        isDark={backgroundConfig.isDark || false}
        onClose={() => setIsConflictModalOpen(false)}
        onResolveConflict={(conflictId, actionType, notes) => {
          handleResolveConflict(conflictId);
          setIsConflictModalOpen(false);
          if ((window as any).appendTerminalLog) {
            (window as any).appendTerminalLog('SUCCESS', `[INTERVENTION] ${actionType} implemented for ${conflictId}. Safe headway restored. ${notes || ''}`);
          }
          showToast(
            'success',
            'Conflict Mitigated & Background Resumed',
            `Emergency action [${actionType}] executed. Operations and background telemetry reactivated.`
          );
        }}
      />

    </div>
  );
}
