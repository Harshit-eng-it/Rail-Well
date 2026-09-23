import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { 
  Flame, 
  Activity, 
  Info, 
  Clock, 
  ShieldCheck,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Train
} from 'lucide-react';

export interface HeatmapCell {
  corridorId: string;
  corridorName: string;
  fullName: string;
  timeSlotId: string;
  timeSlotLabel: string;
  timeRange: string;
  utilization: number; // 0 to 100%
  trainsPerHour: number;
  maintenanceOpportunity: 'OPTIMAL' | 'MODERATE' | 'RESTRICTED';
  recommendedAction: string;
}

interface TrafficDensityHeatmapProps {
  isDark?: boolean;
  selectedDivisionId?: string;
  onSelectCorridorSlot?: (cell: HeatmapCell) => void;
  onQuickRequestBlock?: (corridor: string, timeSlot: string) => void;
}

interface CorridorConfig {
  id: string;
  name: string;
  fullName: string;
  lengthKm: number;
}

// Comprehensive Division Corridors Registry mapped to all Indian Railways Divisions
const DIVISION_CORRIDORS: Record<string, CorridorConfig[]> = {
  DLI: [
    { id: 'NDLS-GZB', name: 'NDLS ↔ GZB', fullName: 'New Delhi ↔ Ghaziabad', lengthKm: 25 },
    { id: 'GZB-ALJN', name: 'GZB ↔ ALJN', fullName: 'Ghaziabad ↔ Aligarh', lengthKm: 101 },
    { id: 'ALJN-TDL', name: 'ALJN ↔ TDL', fullName: 'Aligarh ↔ Tundla', lengthKm: 78 },
    { id: 'TDL-CNB', name: 'TDL ↔ CNB', fullName: 'Tundla ↔ Kanpur Central', lengthKm: 231 },
    { id: 'NDLS-PWL', name: 'NDLS ↔ PWL', fullName: 'New Delhi ↔ Palwal', lengthKm: 58 }
  ],
  PRYJ: [
    { id: 'ALJN-TDL', name: 'ALJN ↔ TDL', fullName: 'Aligarh ↔ Tundla', lengthKm: 78 },
    { id: 'TDL-ETW', name: 'TDL ↔ ETW', fullName: 'Tundla ↔ Etawah', lengthKm: 92 },
    { id: 'ETW-CNB', name: 'ETW ↔ CNB', fullName: 'Etawah ↔ Kanpur Central', lengthKm: 139 },
    { id: 'CNB-PRYJ', name: 'CNB ↔ PRYJ', fullName: 'Kanpur ↔ Prayagraj', lengthKm: 194 },
    { id: 'PRYJ-DDU', name: 'PRYJ ↔ DDU', fullName: 'Prayagraj ↔ Pt. Deen Dayal', lengthKm: 153 }
  ],
  BCT: [
    { id: 'MMCT-DDR', name: 'MMCT ↔ DDR', fullName: 'Mumbai Central ↔ Dadar', lengthKm: 6 },
    { id: 'DDR-BVI', name: 'DDR ↔ BVI', fullName: 'Dadar ↔ Borivali', lengthKm: 28 },
    { id: 'BVI-BSR', name: 'BVI ↔ BSR', fullName: 'Borivali ↔ Vasai Road', lengthKm: 18 },
    { id: 'BSR-VR', name: 'BSR ↔ VR', fullName: 'Vasai Road ↔ Virar', lengthKm: 12 },
    { id: 'VR-ST', name: 'VR ↔ ST', fullName: 'Virar ↔ Surat Central', lengthKm: 215 }
  ],
  HWH: [
    { id: 'HWH-SHE', name: 'HWH ↔ SHE', fullName: 'Howrah ↔ Seoraphuli', lengthKm: 22 },
    { id: 'SHE-BWN', name: 'SHE ↔ BWN', fullName: 'Seoraphuli ↔ Barddhaman', lengthKm: 85 },
    { id: 'BWN-DGR', name: 'BWN ↔ DGR', fullName: 'Barddhaman ↔ Durgapur', lengthKm: 65 },
    { id: 'DGR-ASN', name: 'DGR ↔ ASN', fullName: 'Durgapur ↔ Asansol', lengthKm: 42 },
    { id: 'ASN-DHN', name: 'ASN ↔ DHN', fullName: 'Asansol ↔ Dhanbad', lengthKm: 59 }
  ],
  MAS: [
    { id: 'MAS-PER', name: 'MAS ↔ PER', fullName: 'Chennai Central ↔ Perambur', lengthKm: 6 },
    { id: 'PER-AJJ', name: 'PER ↔ AJJ', fullName: 'Perambur ↔ Arakkonam', lengthKm: 63 },
    { id: 'MS-TBM', name: 'MS ↔ TBM', fullName: 'Chennai Egmore ↔ Tambaram', lengthKm: 25 },
    { id: 'AJJ-KPD', name: 'AJJ ↔ KPD', fullName: 'Arakkonam ↔ Katpadi', lengthKm: 61 },
    { id: 'KPD-JTJ', name: 'KPD ↔ JTJ', fullName: 'Katpadi ↔ Jolarpettai', lengthKm: 84 }
  ],
  UMB: [
    { id: 'UMB-CDG', name: 'UMB ↔ CDG', fullName: 'Ambala Cantt ↔ Chandigarh', lengthKm: 45 },
    { id: 'CDG-KLK', name: 'CDG ↔ KLK', fullName: 'Chandigarh ↔ Kalka', lengthKm: 37 },
    { id: 'UMB-SRE', name: 'UMB ↔ SRE', fullName: 'Ambala ↔ Saharanpur', lengthKm: 81 },
    { id: 'UMB-LDH', name: 'UMB ↔ LDH', fullName: 'Ambala ↔ Ludhiana', lengthKm: 114 },
    { id: 'LDH-JUC', name: 'LDH ↔ JUC', fullName: 'Ludhiana ↔ Jalandhar City', lengthKm: 58 }
  ],
  LKO: [
    { id: 'LKO-ON', name: 'LKO ↔ ON', fullName: 'Lucknow ↔ Unnao', lengthKm: 55 },
    { id: 'ON-CNB', name: 'ON ↔ CNB', fullName: 'Unnao ↔ Kanpur Central', lengthKm: 18 },
    { id: 'LKO-AY', name: 'LKO ↔ AY', fullName: 'Lucknow ↔ Ayodhya Dham', lengthKm: 135 },
    { id: 'AY-BSB', name: 'AY ↔ BSB', fullName: 'Ayodhya ↔ Varanasi', lengthKm: 189 },
    { id: 'LKO-RBL', name: 'LKO ↔ RBL', fullName: 'Lucknow ↔ Rae Bareli', lengthKm: 78 }
  ],
  KOTA: [
    { id: 'KOTA-SWM', name: 'KOTA ↔ SWM', fullName: 'Kota ↔ Sawai Madhopur', lengthKm: 108 },
    { id: 'SWM-GGC', name: 'SWM ↔ GGC', fullName: 'Sawai Madhopur ↔ Gangapur', lengthKm: 64 },
    { id: 'GGC-BTE', name: 'GGC ↔ BTE', fullName: 'Gangapur ↔ Bharatpur', lengthKm: 122 },
    { id: 'KOTA-RMA', name: 'KOTA ↔ RMA', fullName: 'Kota ↔ Ramganj Mandi', lengthKm: 72 },
    { id: 'RMA-SGZ', name: 'RMA ↔ SGZ', fullName: 'Ramganj Mandi ↔ Shamgarh', lengthKm: 62 }
  ],
  BSP: [
    { id: 'BSP-CPH', name: 'BSP ↔ CPH', fullName: 'Bilaspur ↔ Champa', lengthKm: 53 },
    { id: 'CPH-RIG', name: 'CPH ↔ RIG', fullName: 'Champa ↔ Raigarh', lengthKm: 80 },
    { id: 'BSP-R', name: 'BSP ↔ R', fullName: 'Bilaspur ↔ Raipur', lengthKm: 111 },
    { id: 'R-DURG', name: 'R ↔ DURG', fullName: 'Raipur ↔ Durg', lengthKm: 37 },
    { id: 'DURG-G', name: 'DURG ↔ G', fullName: 'Durg ↔ Gondia', lengthKm: 135 }
  ],
  SDAH: [
    { id: 'SDAH-DDJ', name: 'SDAH ↔ DDJ', fullName: 'Sealdah ↔ Dum Dum', lengthKm: 7 },
    { id: 'DDJ-BP', name: 'DDJ ↔ BP', fullName: 'Dum Dum ↔ Barrackpore', lengthKm: 16 },
    { id: 'BP-RHA', name: 'BP ↔ RHA', fullName: 'Barrackpore ↔ Ranaghat', lengthKm: 51 },
    { id: 'SDAH-SPR', name: 'SDAH ↔ SPR', fullName: 'Sealdah ↔ Sonarpur', lengthKm: 16 },
    { id: 'SPR-CG', name: 'SPR ↔ CG', fullName: 'Sonarpur ↔ Canning', lengthKm: 29 }
  ]
};

// Time windows across a 24-hour dispatch schedule
const TIME_SLOTS = [
  { id: 'NIGHT_EARLY', label: '00-04h', range: '00:00 - 04:00' },
  { id: 'MORNING_RUSH', label: '04-08h', range: '04:00 - 08:00' },
  { id: 'DAY_PEAK', label: '08-12h', range: '08:00 - 12:00' },
  { id: 'AFTERNOON', label: '12-16h', range: '12:00 - 16:00' },
  { id: 'EVENING_PEAK', label: '16-20h', range: '16:00 - 20:00' },
  { id: 'NIGHT_LATE', label: '20-24h', range: '20:00 - 24:00' }
];

// Baseline hourly utilization curve archetype
const BASE_PROFILE_BY_SLOT: Record<string, { util: number; trains: number }> = {
  'NIGHT_EARLY': { util: 32, trains: 4 },
  'MORNING_RUSH': { util: 82, trains: 14 },
  'DAY_PEAK': { util: 88, trains: 16 },
  'AFTERNOON': { util: 62, trains: 10 },
  'EVENING_PEAK': { util: 92, trains: 17 },
  'NIGHT_LATE': { util: 54, trains: 8 }
};

export const TrafficDensityHeatmap: React.FC<TrafficDensityHeatmapProps> = ({
  isDark = false,
  selectedDivisionId = 'DLI',
  onSelectCorridorSlot,
  onQuickRequestBlock
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  const [selectedTrackMode, setSelectedTrackMode] = useState<'BOTH' | 'UP' | 'DN'>('BOTH');
  const [filterMode, setFilterMode] = useState<'ALL' | 'SAFE_ONLY' | 'CONGESTED_ONLY'>('ALL');
  const [activeCellKey, setActiveCellKey] = useState<{ corridorId: string; timeSlotId: string } | null>(null);
  const [hoveredCellKey, setHoveredCellKey] = useState<{ corridorId: string; timeSlotId: string } | null>(null);
  const [hoverTooltipPos, setHoverTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 640, height: 240 });
  
  // Real-Time telemetry live simulation state
  const [fluctuations, setFluctuations] = useState<Record<string, number>>({});
  const [isLiveTelemetryActive, setIsLiveTelemetryActive] = useState<boolean>(true);
  const [isSpikeActive, setIsSpikeActive] = useState<boolean>(false);

  // Active corridors for the selected railway division
  const currentCorridors = useMemo<CorridorConfig[]>(() => {
    const divKey = (selectedDivisionId || 'DLI').toUpperCase();
    return DIVISION_CORRIDORS[divKey] || DIVISION_CORRIDORS['DLI'];
  }, [selectedDivisionId]);

  // Reset or initialize selection when division changes
  useEffect(() => {
    if (currentCorridors.length > 0) {
      setActiveCellKey({ corridorId: currentCorridors[0].id, timeSlotId: 'NIGHT_EARLY' });
    }
  }, [selectedDivisionId, currentCorridors]);

  // Live telemetry fluctuation interval (only if active)
  useEffect(() => {
    if (!isLiveTelemetryActive) return;

    const updateFluctuations = () => {
      const newFluctuations: Record<string, number> = {};
      currentCorridors.forEach((corridor, cIdx) => {
        TIME_SLOTS.forEach((slot, sIdx) => {
          const key = `${corridor.id}_${slot.id}`;
          // Generate realistic minor jitter (-4% to +4%)
          const jitter = (Math.sin(Date.now() / 1000 + cIdx * 2 + sIdx) * 4);
          newFluctuations[key] = Math.round(jitter);
        });
      });
      setFluctuations(newFluctuations);
    };

    updateFluctuations();
    const interval = setInterval(updateFluctuations, 4000);
    return () => clearInterval(interval);
  }, [isLiveTelemetryActive, currentCorridors]);

  // Generate complete dataset with track adjustment factors, division scalars & traffic spike
  const matrixData = useMemo<HeatmapCell[]>(() => {
    const list: HeatmapCell[] = [];

    // Division baseline utilization modifiers
    const divisionModifiers: Record<string, number> = {
      DLI: 1.0,
      PRYJ: 1.08,
      BCT: 1.12,
      HWH: 1.10,
      MAS: 0.94,
      UMB: 0.96,
      LKO: 0.92,
      KOTA: 0.88,
      BSP: 1.05,
      SDAH: 1.15
    };
    const divMod = divisionModifiers[selectedDivisionId?.toUpperCase()] || 1.0;

    currentCorridors.forEach((corridor, cIdx) => {
      TIME_SLOTS.forEach((slot) => {
        const base = BASE_PROFILE_BY_SLOT[slot.id] || { util: 50, trains: 8 };
        // Corridor specific offset based on trunk importance
        const corridorOffset = (cIdx % 2 === 0 ? 4 : -4);
        let util = Math.round((base.util + corridorOffset) * divMod);
        let trains = Math.round(base.trains * divMod);

        // Directional track adjustment
        if (selectedTrackMode === 'UP') {
          util = Math.min(100, Math.round(util * (slot.id.includes('MORNING') ? 1.06 : 0.92)));
          trains = Math.max(1, Math.round(trains * 0.55));
        } else if (selectedTrackMode === 'DN') {
          util = Math.min(100, Math.round(util * (slot.id.includes('EVENING') ? 1.06 : 0.92)));
          trains = Math.max(1, Math.round(trains * 0.55));
        }

        // Live telemetry fluctuation
        const key = `${corridor.id}_${slot.id}`;
        const shift = fluctuations[key] || 0;
        util = Math.max(12, Math.min(99, util + shift));

        // Simulated high-density traffic spike (+30%)
        if (isSpikeActive) {
          util = Math.min(100, Math.round(util * 1.3));
          trains = Math.round(trains * 1.3);
        }

        let opportunity: HeatmapCell['maintenanceOpportunity'] = 'MODERATE';
        let recommendation = 'Standard block window: requires speed restriction of 75 km/h';

        if (util < 45) {
          opportunity = 'OPTIMAL';
          recommendation = 'Prime possession window: minimal train rerouting needed (<45% occupancy)';
        } else if (util >= 78) {
          opportunity = 'RESTRICTED';
          recommendation = 'Critical congestion: express priority headways; block requires Divisional approval';
        }

        list.push({
          corridorId: corridor.id,
          corridorName: corridor.name,
          fullName: corridor.fullName,
          timeSlotId: slot.id,
          timeSlotLabel: slot.label,
          timeRange: slot.range,
          utilization: util,
          trainsPerHour: trains,
          maintenanceOpportunity: opportunity,
          recommendedAction: recommendation
        });
      });
    });

    return list;
  }, [currentCorridors, selectedTrackMode, selectedDivisionId, fluctuations, isSpikeActive]);

  // Derived active & hovered cells (guaranteed fallback to matrixData[0] to prevent null blank inspector)
  const activeCell = useMemo(() => {
    if (activeCellKey) {
      const found = matrixData.find(
        c => c.corridorId === activeCellKey.corridorId && c.timeSlotId === activeCellKey.timeSlotId
      );
      if (found) return found;
    }
    return matrixData[0] || null;
  }, [matrixData, activeCellKey]);

  const hoveredCell = useMemo(() => {
    if (!hoveredCellKey) return null;
    return matrixData.find(
      c => c.corridorId === hoveredCellKey.corridorId && c.timeSlotId === hoveredCellKey.timeSlotId
    ) || null;
  }, [matrixData, hoveredCellKey]);

  const currentDisplayCell = hoveredCell || activeCell;

  // Track responsive container width
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = Math.max(320, Math.min(840, Math.floor(entry.contentRect.width)));
        const dynamicHeight = Math.max(240, currentCorridors.length * 44 + 56);
        setDimensions((prev) => {
          if (prev.width === width && prev.height === dynamicHeight) return prev;
          return { width, height: dynamicHeight };
        });
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [currentCorridors.length]);

  // D3 Rendering & Dynamic Transitions with robust join and clean lifecycle
  useEffect(() => {
    if (!svgRef.current || matrixData.length === 0) return;

    const svg = d3.select(svgRef.current);
    
    const isSmallScreen = dimensions.width < 500;
    const margin = { 
      top: 36, 
      right: isSmallScreen ? 14 : 26, 
      bottom: 24, 
      left: isSmallScreen ? 92 : 115 
    };
    const innerWidth = Math.max(160, dimensions.width - margin.left - margin.right);
    const innerHeight = Math.max(140, dimensions.height - margin.top - margin.bottom);

    // Scales
    const xSlotIds = TIME_SLOTS.map((d) => d.id);
    const xScale = d3
      .scaleBand<string>()
      .domain(xSlotIds)
      .range([0, innerWidth])
      .padding(0.08);

    const yCorridorIds = currentCorridors.map((d) => d.id);
    const yScale = d3
      .scaleBand<string>()
      .domain(yCorridorIds)
      .range([0, innerHeight])
      .padding(0.12);

    // Color Scales
    const colorScale = (val: number): string => {
      if (val < 45) return '#206960'; // Teal/Emerald (<45% Safe)
      if (val < 65) return '#0284c7'; // Sky Blue (Moderate)
      if (val < 78) return '#d97706'; // Amber (Caution)
      return '#e11d48';               // Rose/Red (>78% Congested)
    };

    const cellBgOpacity = (cell: HeatmapCell): number => {
      // If filtering, dim non-matching cells
      if (filterMode === 'SAFE_ONLY' && cell.utilization >= 45) {
        return isDark ? 0.12 : 0.10;
      }
      if (filterMode === 'CONGESTED_ONLY' && cell.utilization < 78) {
        return isDark ? 0.12 : 0.10;
      }

      if (cell.utilization < 45) return isDark ? 0.40 : 0.26;
      if (cell.utilization < 65) return isDark ? 0.55 : 0.44;
      if (cell.utilization < 78) return isDark ? 0.72 : 0.68;
      return isDark ? 0.92 : 0.90;
    };

    // Select or append main group once to prevent duplicate groups while preserving existing elements
    let g = svg.select<SVGGElement>('g.main-heatmap-group');
    if (g.empty()) {
      g = svg.append('g').attr('class', 'main-heatmap-group');
    }
    g.attr('transform', `translate(${margin.left},${margin.top})`);

    // X Axis Labels (Time Slots at top)
    let xAxisGroup = g.select<SVGGElement>('g.x-axis');
    if (xAxisGroup.empty()) {
      xAxisGroup = g.append('g').attr('class', 'x-axis');
    }
    xAxisGroup.attr('transform', `translate(0, -10)`);

    xAxisGroup.selectAll<SVGTextElement, typeof TIME_SLOTS[0]>('text')
      .data(TIME_SLOTS, (d: any) => d.id)
      .join(
        enter => enter.append('text')
          .attr('text-anchor', 'middle')
          .attr('font-size', isSmallScreen ? '9px' : '10.5px')
          .attr('font-weight', '700')
          .attr('font-family', 'monospace'),
        update => update,
        exit => exit.remove()
      )
      .attr('x', (slot) => (xScale(slot.id) || 0) + xScale.bandwidth() / 2)
      .attr('y', 0)
      .attr('fill', isDark ? '#94a3b8' : '#64748b')
      .text((slot) => slot.label);

    // Y Axis Labels (Corridor Names at left)
    let yAxisGroup = g.select<SVGGElement>('g.y-axis');
    if (yAxisGroup.empty()) {
      yAxisGroup = g.append('g').attr('class', 'y-axis');
    }
    yAxisGroup.attr('transform', `translate(-10, 0)`);

    yAxisGroup.selectAll<SVGTextElement, CorridorConfig>('text')
      .data(currentCorridors, (d: any) => d.id)
      .join(
        enter => {
          const t = enter.append('text')
            .attr('text-anchor', 'end')
            .attr('font-size', isSmallScreen ? '9.5px' : '11px')
            .attr('font-weight', '700')
            .attr('font-family', 'monospace')
            .style('cursor', 'help');
          t.append('title');
          return t;
        },
        update => update,
        exit => exit.remove()
      )
      .attr('x', 0)
      .attr('y', (corridor) => (yScale(corridor.id) || 0) + yScale.bandwidth() / 2 + 3.5)
      .attr('fill', isDark ? '#cbd5e1' : '#1e293b')
      .text((corridor) => corridor.name)
      .select('title')
      .text((corridor) => `${corridor.fullName} (${corridor.lengthKm} km)`);

    // Cells Layer Group Setup
    let cellsLayer = g.select<SVGGElement>('g.cells-layer');
    if (cellsLayer.empty()) {
      cellsLayer = g.append('g').attr('class', 'cells-layer');
    }

    const cellKey = (d: HeatmapCell) => `${d.corridorId}_${d.timeSlotId}`;

    const cellGroups = cellsLayer
      .selectAll<SVGGElement, HeatmapCell>('g.cell-group')
      .data(matrixData, cellKey)
      .join(
        enter => {
          const grp = enter.append('g')
            .attr('class', 'cell-group')
            .style('cursor', 'pointer');

          grp.append('rect')
            .attr('class', 'cell-rect')
            .attr('rx', 6)
            .attr('ry', 6);

          grp.append('text')
            .attr('class', 'cell-label')
            .attr('text-anchor', 'middle')
            .attr('font-weight', '700')
            .attr('font-family', 'monospace')
            .attr('pointer-events', 'none');

          return grp;
        },
        update => update,
        exit => exit.remove()
      );

    // Position each cell group safely
    cellGroups.attr('transform', (d) => {
      const x = xScale(d.timeSlotId) ?? 0;
      const y = yScale(d.corridorId) ?? 0;
      return `translate(${x}, ${y})`;
    });

    const currentActiveId = activeCell?.corridorId;
    const currentActiveSlot = activeCell?.timeSlotId;

    // Rect attributes & styles
    cellGroups.select<SVGRectElement>('rect.cell-rect')
      .attr('width', xScale.bandwidth())
      .attr('height', yScale.bandwidth())
      .attr('fill', (d) => colorScale(d.utilization))
      .attr('fill-opacity', (d) => cellBgOpacity(d))
      .attr('stroke', (d) => {
        const isActive = d.corridorId === currentActiveId && d.timeSlotId === currentActiveSlot;
        if (isActive) {
          return isDark ? '#38bdf8' : '#0f172a';
        }
        if (filterMode === 'SAFE_ONLY' && d.utilization < 45) {
          return '#10b981';
        }
        if (filterMode === 'CONGESTED_ONLY' && d.utilization >= 78) {
          return '#f43f5e';
        }
        return colorScale(d.utilization);
      })
      .attr('stroke-width', (d) => {
        const isActive = d.corridorId === currentActiveId && d.timeSlotId === currentActiveSlot;
        if (isActive) return 2.5;
        if (filterMode === 'SAFE_ONLY' && d.utilization < 45) return 2;
        if (filterMode === 'CONGESTED_ONLY' && d.utilization >= 78) return 2;
        return 1;
      })
      .attr('stroke-opacity', (d) => {
        const isActive = d.corridorId === currentActiveId && d.timeSlotId === currentActiveSlot;
        if (isActive) return 1;
        if (filterMode === 'SAFE_ONLY' && d.utilization >= 45) return 0.2;
        if (filterMode === 'CONGESTED_ONLY' && d.utilization < 78) return 0.2;
        return 0.6;
      })
      .on('mouseenter', (event: MouseEvent, d: HeatmapCell) => {
        setHoveredCellKey({ corridorId: d.corridorId, timeSlotId: d.timeSlotId });
        const bounds = svgRef.current?.getBoundingClientRect();
        if (bounds) {
          setHoverTooltipPos({
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top
          });
        }
      })
      .on('mousemove', (event: MouseEvent) => {
        const bounds = svgRef.current?.getBoundingClientRect();
        if (bounds) {
          setHoverTooltipPos({
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top
          });
        }
      })
      .on('mouseleave', () => {
        setHoveredCellKey(null);
        setHoverTooltipPos(null);
      })
      .on('click', (_event, d: HeatmapCell) => {
        setActiveCellKey({ corridorId: d.corridorId, timeSlotId: d.timeSlotId });
        if (onSelectCorridorSlot) {
          onSelectCorridorSlot(d);
        }
      });

    // Label text & styling
    const bandwidth = xScale.bandwidth();
    const fontSize = bandwidth > 55 ? '11px' : bandwidth > 38 ? '9.5px' : '8px';

    cellGroups.select<SVGTextElement>('text.cell-label')
      .attr('x', bandwidth / 2)
      .attr('y', yScale.bandwidth() / 2 + 3.5)
      .attr('font-size', fontSize)
      .attr('fill', (d) => {
        const isDimmed = (filterMode === 'SAFE_ONLY' && d.utilization >= 45) ||
                         (filterMode === 'CONGESTED_ONLY' && d.utilization < 78);
        if (isDimmed) return isDark ? '#475569' : '#94a3b8';
        if (d.utilization >= 78) return '#ffffff';
        return isDark ? '#f8fafc' : '#0f172a';
      })
      .text((d) => `${d.utilization}%`);

  }, [matrixData, dimensions, isDark, activeCell, currentCorridors, filterMode, onSelectCorridorSlot]);

  // Overall average corridor utilization
  const avgUtilization = useMemo(() => {
    if (matrixData.length === 0) return 0;
    const sum = matrixData.reduce((acc, curr) => acc + curr.utilization, 0);
    return Math.round(sum / matrixData.length);
  }, [matrixData]);

  // Count optimal possession slots (<45% density)
  const optimalSlotsCount = useMemo(() => {
    return matrixData.filter((d) => d.utilization < 45).length;
  }, [matrixData]);

  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#DCE1DB]';
  const textPrimary = isDark ? 'text-slate-100' : 'text-[#0f172a]';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div 
      id="widget-traffic-density-heatmap"
      className={`${cardBg} rounded-xl border p-4 sm:p-5 shadow-xs transition-all`}
    >
      {/* Widget Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#e11d48]/10 text-[#e11d48] flex items-center justify-center shrink-0 border border-[#e11d48]/20">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm font-bold ${textPrimary} tracking-tight`}>
                Traffic Density Heatmap
              </h3>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#206960]/10 text-[#206960] border border-[#206960]/20 flex items-center gap-1">
                <ShieldCheck className="w-2.5 h-2.5" />
                <span>{optimalSlotsCount} Safe Windows</span>
              </span>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hidden md:inline-flex items-center gap-1">
                <Train className="w-2.5 h-2.5 text-[#206960]" />
                <span>Div: {selectedDivisionId}</span>
              </span>
            </div>
            <p className={`text-xs ${textSecondary} mt-0.5`}>
              Track utilization & line occupancy percentages rendered via D3 across {selectedDivisionId} trunk corridors
            </p>
          </div>
        </div>

        {/* Action Controls & Filters */}
        <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
          {/* Pause / Resume Live Telemetry */}
          <button
            id="btn-heatmap-toggle-telemetry"
            type="button"
            onClick={() => setIsLiveTelemetryActive(!isLiveTelemetryActive)}
            title={isLiveTelemetryActive ? 'Pause real-time telemetry updates' : 'Resume real-time telemetry updates'}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 cursor-pointer transition"
          >
            {isLiveTelemetryActive ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping mr-0.5" />
                <Pause className="w-3 h-3" />
                <span className="hidden sm:inline">Live</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 text-amber-500" />
                <span className="text-amber-600 dark:text-amber-400 font-bold">Paused</span>
              </>
            )}
          </button>

          {/* Simulate Traffic Spike (Interactive toggle) */}
          <button
            id="btn-heatmap-simulate-spike"
            type="button"
            onClick={() => setIsSpikeActive(!isSpikeActive)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer hover:scale-105 active:scale-98 ${
              isSpikeActive 
                ? 'bg-[#e11d48] text-white animate-pulse shadow-md border border-[#e11d48]' 
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{isSpikeActive ? 'Traffic Spike Active!' : 'Simulate Spike'}</span>
          </button>

          {/* Directional Track Mode Selector */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <button
              id="btn-heatmap-track-both"
              type="button"
              onClick={() => setSelectedTrackMode('BOTH')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                selectedTrackMode === 'BOTH'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              UP + DN
            </button>
            <button
              id="btn-heatmap-track-up"
              type="button"
              onClick={() => setSelectedTrackMode('UP')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                selectedTrackMode === 'UP'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              UP Main
            </button>
            <button
              id="btn-heatmap-track-dn"
              type="button"
              onClick={() => setSelectedTrackMode('DN')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                selectedTrackMode === 'DN'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              DN Main
            </button>
          </div>

          {/* Quick Highlight Filter Modes */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <button
              id="btn-heatmap-filter-all"
              type="button"
              onClick={() => setFilterMode('ALL')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                filterMode === 'ALL'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All
            </button>
            <button
              id="btn-heatmap-filter-safe"
              type="button"
              onClick={() => setFilterMode(filterMode === 'SAFE_ONLY' ? 'ALL' : 'SAFE_ONLY')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer flex items-center gap-1 ${
                filterMode === 'SAFE_ONLY'
                  ? 'bg-[#206960] text-white shadow-2xs'
                  : 'text-emerald-700 dark:text-emerald-400 hover:text-emerald-800'
              }`}
              title="Highlight Optimal Possession Slots (<45% density)"
            >
              <ShieldCheck className="w-3 h-3" />
              <span>Safe Only</span>
            </button>
            <button
              id="btn-heatmap-filter-congested"
              type="button"
              onClick={() => setFilterMode(filterMode === 'CONGESTED_ONLY' ? 'ALL' : 'CONGESTED_ONLY')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer flex items-center gap-1 ${
                filterMode === 'CONGESTED_ONLY'
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'text-rose-700 dark:text-rose-400 hover:text-rose-800'
              }`}
              title="Highlight Peak Congestion Windows (>78% density)"
            >
              <AlertTriangle className="w-3 h-3" />
              <span>Peak Only</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Heatmap Container & Live Detail Card */}
      <div className="mt-3 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        
        {/* D3 SVG Canvas (8 Cols) with relative floating tooltip */}
        <div 
          ref={containerRef} 
          id="d3-heatmap-svg-container"
          className="lg:col-span-8 w-full overflow-x-auto flex justify-center py-1"
        >
          <div className="relative inline-block">
            <svg
              ref={svgRef}
              width={dimensions.width}
              height={dimensions.height}
              viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
              className="h-auto select-none"
              aria-label="Track density heatmap visualization"
            />

            {/* Floating On-Canvas Hover Tooltip */}
            {hoveredCell && hoverTooltipPos && (
              <div 
                className="absolute pointer-events-none z-30 transform -translate-x-1/2 -translate-y-full mb-2 bg-slate-900/95 text-white p-2.5 rounded-lg shadow-xl border border-slate-700 text-[11px] space-y-1 backdrop-blur-md whitespace-nowrap animate-in fade-in zoom-in-95 duration-100"
                style={{
                  left: Math.max(120, Math.min(dimensions.width - 120, hoverTooltipPos.x)),
                  top: Math.max(30, hoverTooltipPos.y - 12)
                }}
              >
                <div className="flex items-center justify-between gap-3 font-bold">
                  <span className="text-emerald-400 font-mono">{hoveredCell.corridorName}</span>
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono ${
                    hoveredCell.utilization < 45 ? 'bg-emerald-500/20 text-emerald-300' :
                    hoveredCell.utilization < 78 ? 'bg-amber-500/20 text-amber-300' :
                    'bg-rose-500/20 text-rose-300'
                  }`}>
                    {hoveredCell.utilization}% Occupancy
                  </span>
                </div>
                <div className="text-[10px] text-slate-300 font-mono">
                  {hoveredCell.fullName} | {hoveredCell.timeRange}
                </div>
                <div className="text-[10px] text-slate-400 flex items-center justify-between gap-2 pt-0.5 border-t border-slate-800">
                  <span>{hoveredCell.trainsPerHour} trains/hr</span>
                  <span className="text-[#38bdf8] font-semibold">Click to select slot</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Selected / Hovered Cell Interactive Inspector (4 Cols) */}
        <div className="lg:col-span-4 h-full flex flex-col justify-between p-3.5 rounded-xl bg-[#f8fafc] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-xs">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-slate-700/60">
              <span className="font-bold text-[11px] uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#206960]" />
                Corridor Telemetry
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                Avg: <strong className={textPrimary}>{avgUtilization}%</strong>
              </span>
            </div>

            {/* Content for Hovered / Active or Default View */}
            {currentDisplayCell ? (
              <div className="mt-2.5 space-y-2 animate-in fade-in duration-150">
                <div className="flex items-start justify-between gap-1">
                  <div>
                    <span className="font-bold text-sm text-[#0f172a] dark:text-slate-100 font-mono block">
                      {currentDisplayCell.fullName}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Line: {selectedTrackMode === 'BOTH' ? 'UP & DN Dual Trunk' : `${selectedTrackMode} Main Track`}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-mono shrink-0 ${
                    currentDisplayCell.maintenanceOpportunity === 'OPTIMAL'
                      ? 'bg-[#206960]/15 text-[#206960]'
                      : currentDisplayCell.maintenanceOpportunity === 'MODERATE'
                      ? 'bg-[#d97706]/15 text-[#d97706]'
                      : 'bg-[#e11d48]/15 text-[#e11d48]'
                  }`}>
                    {currentDisplayCell.maintenanceOpportunity}
                  </span>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{currentDisplayCell.timeRange}</span>
                  </span>
                  <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                    {currentDisplayCell.trainsPerHour} trains/hr
                  </span>
                </div>

                {/* Progress Bar of Cell Utilization */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className={textSecondary}>Line Occupancy:</span>
                    <span className="font-mono font-bold text-sm text-[#0f172a] dark:text-slate-100">
                      {currentDisplayCell.utilization}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-300"
                      style={{ 
                        width: `${currentDisplayCell.utilization}%`,
                        backgroundColor: currentDisplayCell.utilization < 45 ? '#206960' : currentDisplayCell.utilization < 78 ? '#d97706' : '#e11d48'
                      }}
                    />
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900/60 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/60 leading-relaxed">
                  {currentDisplayCell.recommendedAction}
                </div>

                {/* Quick Possession Request Button */}
                <button
                  id="btn-quick-register-block"
                  type="button"
                  onClick={() => onQuickRequestBlock && onQuickRequestBlock(currentDisplayCell.corridorName || currentDisplayCell.fullName, currentDisplayCell.timeRange)}
                  className={`mt-2.5 w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition hover:scale-[1.02] active:scale-98 cursor-pointer shadow-2xs ${
                    currentDisplayCell.utilization >= 78 
                      ? 'bg-rose-600 hover:bg-rose-700 text-white' 
                      : 'bg-[#206960] hover:bg-[#174d46] text-white'
                  }`}
                >
                  <span>+ Register Block Request ({currentDisplayCell.timeSlotLabel})</span>
                </button>
              </div>
            ) : (
              <div className="mt-3 py-2 space-y-2 text-slate-500 dark:text-slate-400">
                <div className="flex items-start gap-2 text-xs leading-relaxed">
                  <Info className="w-4 h-4 text-[#206960] shrink-0 mt-0.5" />
                  <span>
                    Hover over or click any cell in the grid to inspect corridor line occupancy, scheduled train density, and safe possession windows.
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px]">
                  <strong>Tip:</strong> Emerald cells indicate &lt;45% utilization, representing optimal possession slots for track & OHE maintenance.
                </div>
              </div>
            )}
          </div>

          {/* Color Scale Legend */}
          <div className="pt-2.5 mt-2 border-t border-slate-200/60 dark:border-slate-700/60">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Utilization Thresholds
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#206960]" />
                <span>&lt;45% (Safe)</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0284c7]" />
                <span>45-65% (Mod)</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#d97706]" />
                <span>65-78% (Caution)</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#e11d48]" />
                <span>&gt;78% (Peak)</span>
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
