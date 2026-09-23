import React, { useState, useMemo } from 'react';
import { 
  GitBranch, 
  RotateCw, 
  Sparkles, 
  Check, 
  Clock, 
  AlertTriangle, 
  Filter, 
  Info,
  Maximize2
} from 'lucide-react';
import { Station, TrainTrajectory, MaintenanceBlock } from '../types';
import { STATIONS } from '../data/mockData';

interface StringChartProps {
  trains: TrainTrajectory[];
  maintenanceBlocks: MaintenanceBlock[];
  onApproveBlock: (id: string) => void;
  onSelectBlock?: (block: MaintenanceBlock) => void;
}

export const StringChart: React.FC<StringChartProps> = ({
  trains,
  maintenanceBlocks,
  onApproveBlock,
  onSelectBlock
}) => {
  const [viewMode, setViewMode] = useState<'strings' | 'gantt'>('strings');
  const [filterTrainType, setFilterTrainType] = useState<string>('ALL');
  const [hoveredTrain, setHoveredTrain] = useState<TrainTrajectory | null>(null);
  const [hoveredBlock, setHoveredBlock] = useState<MaintenanceBlock | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Time window bounds in minutes (05:00 = 300 min, 13:00 = 780 min)
  const timeStartMin = 300; // 05:00
  const timeEndMin = 840;   // 14:00
  const totalTimeRange = timeEndMin - timeStartMin; // 540 minutes

  // SVG Dimension ViewBox
  const svgWidth = 960;
  const svgHeight = 380;
  const margin = { top: 40, right: 30, bottom: 40, left: 110 };
  const chartWidth = svgWidth - margin.left - margin.right;
  const chartHeight = svgHeight - margin.top - margin.bottom;

  // Station Y coordinate scale (0 to 435 km)
  const maxKm = 435; // Kanpur Central
  const getYForKm = (km: number) => {
    return margin.top + (km / maxKm) * chartHeight;
  };

  const getXForMinutes = (mins: number) => {
    const clamped = Math.max(timeStartMin, Math.min(timeEndMin, mins));
    return margin.left + ((clamped - timeStartMin) / totalTimeRange) * chartWidth;
  };

  // Convert HH:MM to minutes
  const parseTimeToMin = (timeStr: string): number => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  // Generate hourly ticks
  const hourTicks = useMemo(() => {
    const ticks: { hour: number; label: string; x: number }[] = [];
    for (let m = timeStartMin; m <= timeEndMin; m += 60) {
      const h = Math.floor(m / 60);
      const label = `${String(h).padStart(2, '0')}:00`;
      ticks.push({ hour: h, label, x: getXForMinutes(m) });
    }
    return ticks;
  }, []);

  // Filter trains
  const filteredTrains = useMemo(() => {
    if (filterTrainType === 'ALL') return trains;
    if (filterTrainType === 'PASSENGER') return trains.filter(t => t.type !== 'Freight Goods');
    if (filterTrainType === 'FREIGHT') return trains.filter(t => t.type === 'Freight Goods');
    return trains;
  }, [trains, filterTrainType]);

  // Handle optimal quick apply
  const optimalBlock = maintenanceBlocks.find(b => b.status === 'PENDING_APPROVAL' && b.riskLevel === 'safe');

  return (
    <section id="time-distance-string-chart" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      
      {/* Chart Header Bar */}
      <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
        
        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/60">
            <GitBranch className="w-5 h-5 text-teal-700" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              Time-Distance String Graph & Maintenance Window Timeline
            </h2>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              Delhi - Kanpur Golden Quadrilateral Trunk (NDLS → GZB → ALJN → TDL → CNB)
            </p>
          </div>
        </div>

        {/* View Switcher & Train Filter Controls */}
        <div className="flex items-center gap-2.5">
          
          {/* Strings vs Gantt */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              id="view-toggle-strings"
              onClick={() => setViewMode('strings')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                viewMode === 'strings'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              String Slopes
            </button>
            <button
              id="view-toggle-gantt"
              onClick={() => setViewMode('gantt')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                viewMode === 'gantt'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Track Gantt
            </button>
          </div>

          {/* Train Filter Dropdown */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs">
            <select
              value={filterTrainType}
              onChange={(e) => setFilterTrainType(e.target.value)}
              className="bg-white border border-slate-300 text-slate-700 font-semibold px-2.5 py-1.5 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-teal-700 cursor-pointer shadow-2xs"
            >
              <option value="ALL">All Trains (Passenger & Freight)</option>
              <option value="PASSENGER">Vande Bharat & Rajdhani Only</option>
              <option value="FREIGHT">Freight / Goods Rakes</option>
            </select>
          </div>

        </div>

      </div>

      {/* Interactive Legend & Sub-bar */}
      <div className="px-4 py-2 bg-slate-50/40 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px]">
        
        {/* Color Legend */}
        <div className="flex flex-wrap items-center gap-4 text-slate-600 font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-teal-600 rounded-sm"></span>
            <span>Vande Bharat (130 km/h)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-purple-600 rounded-sm"></span>
            <span>Shatabdi Express</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-blue-600 rounded-sm"></span>
            <span>Rajdhani Express</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-amber-500 rounded-sm border-b border-dashed border-amber-600"></span>
            <span>Heavy Freight (Goods)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-purple-100 border border-purple-500 border-dashed"></span>
            <span className="text-purple-800 font-semibold">AI Proposed Block</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-teal-100 border border-teal-600"></span>
            <span className="text-teal-800 font-semibold">Scheduled Block (COA)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-red-100 border border-red-600"></span>
            <span className="text-red-700 font-semibold">Conflict Risk</span>
          </div>
        </div>

        {/* Corridor Mileage indicator */}
        <div className="hidden lg:flex items-center gap-1.5 text-slate-500 font-mono text-[10px]">
          <span>Span: 435 KM</span>
          <span>•</span>
          <span>Double Electrified Automatic Block (ABTS)</span>
        </div>
      </div>

      {/* SVG Container */}
      <div className="relative p-4 overflow-x-auto bg-white">
        
        <div className="min-w-[780px] select-none">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto max-h-[380px] overflow-visible"
          >
            <defs>
              {/* Pattern for Scheduled Block */}
              <pattern id="scheduled-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#206960" strokeWidth="1.5" strokeOpacity="0.25" />
              </pattern>
              
              {/* Pattern for Conflict Block */}
              <pattern id="conflict-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#dc2626" strokeWidth="1.5" strokeOpacity="0.3" />
              </pattern>
            </defs>

            {/* Background Grid */}
            <rect
              x={margin.left}
              y={margin.top}
              width={chartWidth}
              height={chartHeight}
              fill="#fafafa"
              stroke="#DCE1DB"
              strokeWidth="1"
            />

            {/* Vertical Time Gridlines */}
            {hourTicks.map((tick) => (
              <g key={`time-${tick.hour}`}>
                <line
                  x1={tick.x}
                  y1={margin.top}
                  x2={tick.x}
                  y2={margin.top + chartHeight}
                  stroke="#DCE1DB"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={tick.x}
                  y={margin.top - 12}
                  textAnchor="middle"
                  className="text-[11px] font-mono fill-slate-500 font-medium"
                >
                  {tick.label}
                </text>
                <text
                  x={tick.x}
                  y={margin.top + chartHeight + 18}
                  textAnchor="middle"
                  className="text-[10px] font-mono fill-slate-400"
                >
                  {tick.label}
                </text>
              </g>
            ))}

            {/* Horizontal Station Gridlines */}
            {STATIONS.map((station) => {
              const y = getYForKm(station.km);
              return (
                <g key={`station-${station.code}`}>
                  <line
                    x1={margin.left}
                    y1={y}
                    x2={margin.left + chartWidth}
                    y2={y}
                    stroke="#cbd5e1"
                    strokeWidth="1.2"
                  />
                  {/* Station Label on Left Y-Axis */}
                  <text
                    x={margin.left - 12}
                    y={y + 4}
                    textAnchor="end"
                    className="text-[11px] font-bold fill-slate-800 tracking-tight"
                  >
                    {station.code}
                  </text>
                  <text
                    x={margin.left - 12}
                    y={y + 16}
                    textAnchor="end"
                    className="text-[9px] font-mono fill-slate-400"
                  >
                    {station.km} km
                  </text>
                </g>
              );
            })}

            {/* SHADED MAINTENANCE BLOCKS OVERLAY */}
            {maintenanceBlocks.map((block) => {
              const startX = getXForMinutes(parseTimeToMin(block.startTime));
              const endX = getXForMinutes(parseTimeToMin(block.endTime));
              const blockW = Math.max(16, endX - startX);

              const fromStation = STATIONS.find(s => s.code === block.fromStationCode) || STATIONS[1];
              const toStation = STATIONS.find(s => s.code === block.toStationCode) || STATIONS[2];

              const y1 = getYForKm(fromStation.km);
              const y2 = getYForKm(toStation.km);
              const blockY = Math.min(y1, y2);
              const blockH = Math.max(24, Math.abs(y2 - y1));

              const isScheduled = block.status === 'SCHEDULED';
              const isEmergency = block.isEmergency || block.status === 'EMERGENCY_ENFORCED';
              const hasConflict = block.riskLevel === 'conflict' && !isScheduled;

              // Color configuration
              let fillBg = 'rgba(124, 58, 237, 0.12)';
              let borderColor = '#741552';
              let isDashed = true;

              if (isScheduled) {
                fillBg = 'rgba(13, 148, 136, 0.18)';
                borderColor = '#206960';
                isDashed = false;
              } else if (isEmergency) {
                fillBg = 'rgba(220, 38, 38, 0.22)';
                borderColor = '#dc2626';
                isDashed = false;
              } else if (hasConflict) {
                fillBg = 'rgba(217, 119, 6, 0.16)';
                borderColor = '#d97706';
                isDashed = true;
              }

              return (
                <g 
                  key={`block-${block.id}`}
                  className="cursor-pointer transition-opacity hover:opacity-90"
                  onMouseEnter={(e) => {
                    setHoveredBlock(block);
                    setHoveredTrain(null);
                    setTooltipPos({ x: e.clientX, y: e.clientY });
                  }}
                  onMouseLeave={() => setHoveredBlock(null)}
                  onClick={() => onSelectBlock && onSelectBlock(block)}
                >
                  {/* Block Rectangle */}
                  <rect
                    x={startX}
                    y={blockY}
                    width={blockW}
                    height={blockH}
                    rx="4"
                    fill={fillBg}
                    stroke={borderColor}
                    strokeWidth={isScheduled ? 2 : 1.5}
                    strokeDasharray={isDashed ? '4 3' : 'none'}
                  />

                  {/* Shading fill texture */}
                  <rect
                    x={startX}
                    y={blockY}
                    width={blockW}
                    height={blockH}
                    rx="4"
                    fill={hasConflict ? 'url(#conflict-hatch)' : isScheduled ? 'url(#scheduled-hatch)' : 'transparent'}
                    opacity="0.7"
                    pointerEvents="none"
                  />

                  {/* Block Label */}
                  <foreignObject
                    x={startX + 4}
                    y={blockY + 4}
                    width={blockW - 8}
                    height={blockH - 8}
                    className="overflow-hidden pointer-events-none"
                  >
                    <div className="flex flex-col justify-start items-start text-[9px] font-mono leading-tight">
                      <span className={`px-1 rounded font-bold ${
                        isScheduled 
                          ? 'bg-teal-700 text-white' 
                          : isEmergency 
                          ? 'bg-red-700 text-white' 
                          : hasConflict 
                          ? 'bg-amber-600 text-white' 
                          : 'bg-purple-700 text-white'
                      }`}>
                        {block.blockCode}
                      </span>
                      <span className="text-[9px] font-bold text-slate-800 truncate mt-0.5 max-w-full">
                        {block.workCategory.split(' ')[0]}
                      </span>
                      <span className="text-[8px] text-slate-600 font-mono">
                        {block.trackId.split(' ')[0]}
                      </span>
                    </div>
                  </foreignObject>
                </g>
              );
            })}

            {/* TRAIN TRAJECTORY STRINGS */}
            {viewMode === 'strings' && filteredTrains.map((train) => {
              // Build SVG path
              const pathD = train.points.map((pt, idx) => {
                const station = STATIONS.find(s => s.code === pt.stationCode);
                const x = getXForMinutes(pt.timeMinutes);
                const y = getYForKm(station ? station.km : 0);
                return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
              }).join(' ');

              const isHovered = hoveredTrain?.id === train.id;
              const isFreight = train.type === 'Freight Goods';

              return (
                <g 
                  key={`train-${train.id}`}
                  className="cursor-pointer group"
                  onMouseEnter={(e) => {
                    setHoveredTrain(train);
                    setHoveredBlock(null);
                    setTooltipPos({ x: e.clientX, y: e.clientY });
                  }}
                  onMouseLeave={() => setHoveredTrain(null)}
                >
                  {/* Invisible thick stroke for easy mouse hovering */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="14"
                  />

                  {/* Visible Train String */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={train.color}
                    strokeWidth={isHovered ? 3.5 : isFreight ? 2 : 2.5}
                    strokeDasharray={isFreight ? '6 4' : 'none'}
                    className="transition-all duration-150"
                  />

                  {/* Waypoint circles */}
                  {train.points.map((pt, pIdx) => {
                    const st = STATIONS.find(s => s.code === pt.stationCode);
                    const cx = getXForMinutes(pt.timeMinutes);
                    const cy = getYForKm(st ? st.km : 0);
                    return (
                      <circle
                        key={`pt-${train.id}-${pIdx}`}
                        cx={cx}
                        cy={cy}
                        r={isHovered ? 4 : 2.5}
                        fill={train.color}
                        stroke="#ffffff"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {/* Train Label Along First Segment */}
                  {train.points.length >= 2 && (
                    <text
                      x={getXForMinutes(train.points[0].timeMinutes) + 12}
                      y={getYForKm(STATIONS.find(s => s.code === train.points[0].stationCode)?.km || 0) + (train.direction === 'DOWN' ? 14 : -6)}
                      className="text-[9px] font-mono font-bold"
                      fill={train.color}
                    >
                      {train.number} {train.name.split(' ')[0]}
                    </text>
                  )}
                </g>
              );
            })}

            {/* LIVE TIME INDICATOR LINE (07:15 IST) */}
            <g>
              <line
                x1={getXForMinutes(435)} // 07:15
                y1={margin.top}
                x2={getXForMinutes(435)}
                y2={margin.top + chartHeight}
                stroke="#dc2626"
                strokeWidth="1.8"
                strokeDasharray="4 2"
              />
              <circle
                cx={getXForMinutes(435)}
                cy={margin.top}
                r="3.5"
                fill="#dc2626"
              />
              <rect
                x={getXForMinutes(435) - 28}
                y={margin.top - 32}
                width="56"
                height="16"
                rx="3"
                fill="#dc2626"
              />
              <text
                x={getXForMinutes(435)}
                y={margin.top - 20}
                textAnchor="middle"
                className="text-[9px] font-mono font-bold fill-white"
              >
                LIVE 07:15
              </text>
            </g>

          </svg>
        </div>

      </div>

      {/* Dynamic Hover Tooltip */}
      {hoveredTrain && (
        <div 
          className="fixed z-50 pointer-events-none p-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs space-y-1 w-64 border border-slate-700 animate-in fade-in duration-100"
          style={{ 
            left: Math.min(window.innerWidth - 270, tooltipPos.x + 16), 
            top: Math.min(window.innerHeight - 180, tooltipPos.y - 40) 
          }}
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <span className="font-bold text-teal-400 font-mono">#{hoveredTrain.number}</span>
            <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
              {hoveredTrain.type}
            </span>
          </div>
          <div className="font-bold text-slate-100">{hoveredTrain.name}</div>
          <div className="text-[11px] text-slate-300">
            {hoveredTrain.origin} → {hoveredTrain.destination}
          </div>
          <div className="pt-1 flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-400">Max Speed: {hoveredTrain.speedKmH} km/h</span>
            <span className={hoveredTrain.delayMin > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
              {hoveredTrain.delayMin > 0 ? `+${hoveredTrain.delayMin}m Delay` : 'On-Time (0m)'}
            </span>
          </div>
        </div>
      )}

      {hoveredBlock && (
        <div 
          className="fixed z-50 pointer-events-none p-3.5 rounded-xl bg-slate-900 text-white shadow-xl text-xs space-y-1.5 w-72 border border-slate-700 animate-in fade-in duration-100"
          style={{ 
            left: Math.min(window.innerWidth - 300, tooltipPos.x + 16), 
            top: Math.min(window.innerHeight - 200, tooltipPos.y - 40) 
          }}
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <span className="font-bold text-teal-400 font-mono">Block {hoveredBlock.blockCode}</span>
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
              hoveredBlock.status === 'SCHEDULED' 
                ? 'bg-teal-500/20 text-teal-300' 
                : 'bg-purple-500/20 text-purple-300'
            }`}>
              {hoveredBlock.status === 'SCHEDULED' ? 'Approved & Locked' : 'AI Proposed'}
            </span>
          </div>
          <div className="font-semibold text-slate-100 text-[11px]">{hoveredBlock.sectionName}</div>
          <div className="text-[10px] text-slate-300 font-mono">
            Line: {hoveredBlock.trackId} • Window: {hoveredBlock.startTime} - {hoveredBlock.endTime} ({hoveredBlock.durationMins}m)
          </div>
          <div className="text-[10px] text-slate-400">
            Work: <strong className="text-slate-200">{hoveredBlock.workCategory}</strong>
          </div>
          <div className="pt-1 text-[10px] text-slate-300 border-t border-slate-800">
            {hoveredBlock.riskDescription}
          </div>
        </div>
      )}

      {/* AI Recommendation Slot Notice Banner */}
      <div id="string-chart-ai-banner" className="p-3 bg-teal-50/70 border-t border-teal-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-teal-950 font-medium">
          <Sparkles className="w-4 h-4 text-purple-700 shrink-0" />
          <span>
            <strong>AI Slot Detected:</strong> GZB → ALJN (Track #1 UP Main, 08:30 - 10:30 IST) has zero passenger conflicts. Headway buffer margin: 18 mins.
          </span>
        </div>
        {optimalBlock && (
          <button
            id="btn-apply-optimal-block"
            onClick={() => onApproveBlock(optimalBlock.id)}
            className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-2xs transition active:scale-98 flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Approve BLK-401</span>
          </button>
        )}
      </div>

    </section>
  );
};
