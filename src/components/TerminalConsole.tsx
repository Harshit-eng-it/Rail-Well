import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Trash2, Play, Cpu, Sparkles, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface TerminalLine {
  timestamp: string;
  type: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'SYSTEM';
  message: string;
}

interface TerminalConsoleProps {
  isDark?: boolean;
  selectedDivisionId: string;
  onTriggerSelfHeal?: () => void;
  onSimulateIssue?: (type: string) => void;
  healerActive: boolean;
  onToggleHealer: () => void;
}

export const TerminalConsole: React.FC<TerminalConsoleProps> = ({
  isDark = false,
  selectedDivisionId,
  onTriggerSelfHeal,
  onSimulateIssue,
  healerActive,
  onToggleHealer
}) => {
  const [logs, setLogs] = useState<TerminalLine[]>([]);
  const [commandInput, setCommandInput] = useState<string>('');
  const logsContainerRef = useRef<HTMLDivElement | null>(null);

  // Generate initial operational logs
  useEffect(() => {
    const initTime = new Date();
    const formatTime = (d: Date) => d.toTimeString().split(' ')[0] + ' IST';
    
    setLogs([
      {
        timestamp: formatTime(new Date(initTime.getTime() - 600000)),
        type: 'SYSTEM',
        message: `Indian Railways COA terminal node initialized for Division: [${selectedDivisionId}].`
      },
      {
        timestamp: formatTime(new Date(initTime.getTime() - 400000)),
        type: 'INFO',
        message: `Listening to telemetry on UP/DN Main Line tracks (Km 0 - Km 450).`
      },
      {
        timestamp: formatTime(new Date(initTime.getTime() - 200000)),
        type: 'SUCCESS',
        message: `Headway margin algorithm v4.8 reporting green. Zero active block violations.`
      }
    ]);
  }, [selectedDivisionId]);

  // Periodic Operational Log Telemetry Stream - constantly changes issue data!
  useEffect(() => {
    const streamInterval = setInterval(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0] + ' IST';
      
      const eventPool: { type: TerminalLine['type']; msg: string }[] = [
        { type: 'INFO', msg: `Voltage stabilizer OHE line check: 25.4 kV detected (Normal).` },
        { type: 'INFO', msg: `GPS tracker Train #22436 reported headway spacing 18.2 km.` },
        { type: 'WARN', msg: `Minor temperature expansion on UP Main rail steel (Km 84.5): +2.1°C shift.` },
        { type: 'INFO', msg: `COA Central database handshake latency: 48ms.` },
        { type: 'INFO', msg: `Axle counter diagnostic at Ghaziabad Jn platform 3: OK.` },
        { type: 'WARN', msg: `Wind velocity alert at Subedarganj: 28 km/h. Monitoring OHE wire oscillations.` },
        { type: 'SUCCESS', msg: `USFD Ultrasonic rail integrity index verified safe on Track 1.` }
      ];

      // Pick a random event to append
      const randomEvent = eventPool[Math.floor(Math.random() * eventPool.length)];
      
      setLogs((prev) => [
        ...prev,
        {
          timestamp: timeStr,
          type: randomEvent.type,
          message: randomEvent.msg
        }
      ].slice(-100)); // Keep last 100 logs
    }, 6000);

    return () => clearInterval(streamInterval);
  }, []);

  // Scroll to bottom on log updates locally without dragging the page scrollbar
  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Command submission handler
  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;

    const trimmed = commandInput.trim().toLowerCase();
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0] + ' IST';

    const userLog: TerminalLine = {
      timestamp: timeStr,
      type: 'SYSTEM',
      message: `ir-admin$ ${commandInput}`
    };

    let replyLog: TerminalLine;

    if (trimmed === 'clear') {
      setLogs([userLog]);
      setCommandInput('');
      return;
    } else if (trimmed === 'help') {
      replyLog = {
        timestamp: timeStr,
        type: 'INFO',
        message: `Available commands: /help, /clear, /diagnose, /self-heal, /trigger-issue, /status`
      };
    } else if (trimmed === 'diagnose' || trimmed === '/diagnose') {
      replyLog = {
        timestamp: timeStr,
        type: 'SUCCESS',
        message: `Self-diagnostic: Division ${selectedDivisionId} tracks are fully calibrated. 0 permanent faults.`
      };
    } else if (trimmed === 'self-heal' || trimmed === '/self-heal') {
      if (onTriggerSelfHeal) onTriggerSelfHeal();
      replyLog = {
        timestamp: timeStr,
        type: 'SUCCESS',
        message: `Manual trigger: Executing Autonomic Self-Healer on outstanding conflicts...`
      };
    } else if (trimmed === 'status' || trimmed === '/status') {
      replyLog = {
        timestamp: timeStr,
        type: 'INFO',
        message: `Division: ${selectedDivisionId} | Healer: ${healerActive ? 'ACTIVE' : 'SUSPENDED'} | Connected: COA Server Central`
      };
    } else if (trimmed.startsWith('simulate') || trimmed.startsWith('/trigger-issue')) {
      if (onSimulateIssue) onSimulateIssue('OHE Wire Tension Defect');
      replyLog = {
        timestamp: timeStr,
        type: 'ERROR',
        message: `Simulated Line fault triggered near Km 120.4! Dispatching alerts...`
      };
    } else {
      replyLog = {
        timestamp: timeStr,
        type: 'WARN',
        message: `Unknown command "${commandInput}". Type /help for list of valid console commands.`
      };
    }

    setLogs((prev) => [...prev, userLog, replyLog]);
    setCommandInput('');
  };

  // Helper method to write custom logs from App.tsx
  const appendLog = (type: TerminalLine['type'], msg: string) => {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0] + ' IST';
    setLogs((prev) => [
      ...prev,
      { timestamp: timeStr, type, message: msg }
    ].slice(-100));
  };

  // Bind to window for external logging from App.tsx (Self-healer etc.)
  useEffect(() => {
    (window as any).appendTerminalLog = appendLog;
    return () => {
      delete (window as any).appendTerminalLog;
    };
  }, []);

  return (
    <div 
      id="operational-terminal-console"
      className="bg-[#0f172a] text-slate-100 rounded-xl border border-slate-800 shadow-lg overflow-hidden flex flex-col h-[320px] font-mono select-text"
    >
      {/* Terminal Title Bar */}
      <div className="bg-[#1e293b] px-4 py-2.5 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#206960]" />
          <span className="text-xs font-bold tracking-tight text-slate-200">
            Division [{selectedDivisionId}] Operational Terminal & Autonomic Self-Healer
          </span>
        </div>

        {/* Console Controls */}
        <div className="flex items-center gap-3">
          {/* Autonomic Healer Toggle */}
          <button
            id="btn-toggle-self-healer"
            onClick={onToggleHealer}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold tracking-tight transition cursor-pointer hover:scale-105 active:scale-95 ${
              healerActive 
                ? 'bg-[#206960]/20 text-[#2dd4bf] border border-[#206960]/40' 
                : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-slate-200'
            }`}
            title="When active, safety issues automatically create and register maintenance block requests"
          >
            <Cpu className={`w-3 h-3 ${healerActive ? 'animate-spin' : ''}`} />
            <span>Self-Healer: {healerActive ? 'ACTIVE' : 'SUSPENDED'}</span>
          </button>

          {/* Quick Issue Trigger Button */}
          <button
            id="btn-simulate-emergency-fault"
            onClick={() => onSimulateIssue && onSimulateIssue('OHE Tension Defect')}
            className="flex items-center gap-1 bg-red-950/40 text-red-400 border border-red-900/50 hover:bg-red-900/30 px-2 py-1 rounded-md text-[10px] font-bold transition hover:scale-105 active:scale-95 cursor-pointer"
            title="Click to trigger a high-voltage issue"
          >
            <AlertTriangle className="w-3 h-3 text-red-400 animate-pulse" />
            <span>Simulate Fault</span>
          </button>

          {/* Clean terminal log */}
          <button
            id="btn-clear-terminal-logs"
            onClick={() => setLogs([])}
            className="text-slate-400 hover:text-slate-100 transition p-1"
            title="Clear logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal Display Logs */}
      <div 
        ref={logsContainerRef}
        className="flex-1 p-3 overflow-y-auto space-y-1.5 text-[11px] leading-relaxed scrollbar-thin scrollbar-thumb-slate-800"
      >
        {logs.map((log, index) => {
          let typeColor = 'text-sky-400';
          if (log.type === 'SUCCESS') typeColor = 'text-emerald-400 font-bold';
          if (log.type === 'WARN') typeColor = 'text-amber-400 font-bold';
          if (log.type === 'ERROR') typeColor = 'text-rose-500 font-bold';
          if (log.type === 'SYSTEM') typeColor = 'text-teal-400';

          return (
            <div key={index} className="flex items-start gap-2 hover:bg-slate-900/50 px-1 py-0.5 rounded transition">
              <span className="text-slate-500 shrink-0 font-mono">[{log.timestamp}]</span>
              <span className={`${typeColor} shrink-0 font-bold font-mono`}>[{log.type}]</span>
              <span className="text-slate-300 font-mono leading-tight break-all">{log.message}</span>
            </div>
          );
        })}
      </div>

      {/* Interactive Command Input Form */}
      <form onSubmit={handleCommandSubmit} className="bg-[#1e293b]/50 p-2 border-t border-slate-800 flex items-center gap-2 shrink-0">
        <span className="text-slate-400 font-bold text-xs pl-1">ir-admin$</span>
        <input
          id="terminal-input-field"
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder="Type console command (e.g., /diagnose, /self-heal, /help) or trigger custom diagnostic scripts..."
          className="flex-1 bg-transparent border-none text-slate-100 placeholder-slate-500 text-xs focus:outline-hidden focus:ring-0 select-text"
          autoComplete="off"
        />
        <button
          id="btn-terminal-command-enter"
          type="submit"
          className="px-2.5 py-1 rounded bg-[#206960] hover:bg-[#174d46] text-white text-[10px] font-bold transition hover:scale-102 cursor-pointer"
        >
          Execute
        </button>
      </form>
    </div>
  );
};
