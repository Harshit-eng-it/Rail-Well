import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Settings, 
  Terminal, 
  ShieldAlert, 
  CheckCircle2, 
  Send, 
  Zap, 
  X, 
  Cpu, 
  Clock, 
  Gauge, 
  Info, 
  ArrowRight,
  Database,
  RefreshCw,
  Shuffle,
  Layers,
  LocateFixed,
  ArrowLeftRight,
  Navigation,
  Eye,
  PauseCircle,
  Hammer,
  Wrench
} from 'lucide-react';
import { DIVISION_NETWORKS } from '../data/networkMapData';
import { StationNode, TrackEdge, TrainParticle, MaintenanceBlock } from '../types';

interface RailwayNetworkMapProps {
  selectedDivisionId: string;
  isDark?: boolean;
  onMitigationComplete?: () => void;
  shuffleKey?: number;
  focusedLocation?: string | null;
  isPaused?: boolean;
  maintenanceBlocks?: MaintenanceBlock[];
}

export const RailwayNetworkMap: React.FC<RailwayNetworkMapProps> = ({
  selectedDivisionId,
  isDark = false,
  onMitigationComplete,
  shuffleKey,
  focusedLocation,
  isPaused = false,
  maintenanceBlocks = []
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const initialNet = DIVISION_NETWORKS[selectedDivisionId] || DIVISION_NETWORKS['DLI'];

  // Stations, tracks, and trains dynamically sourced for active division
  const [stations, setStations] = useState<StationNode[]>(initialNet.stations);
  const [tracks, setTracks] = useState<TrackEdge[]>(initialNet.tracks);
  const [trains, setTrains] = useState<TrainParticle[]>(initialNet.trains);

  // States to toggle visibility of 'Conflict' and 'Under-Maintenance' layers independently
  const [showConflicts, setShowConflicts] = useState<boolean>(true);
  const [showMaintenance, setShowMaintenance] = useState<boolean>(true);

  // Tab & Filter states for right-hand telemetry / train fleet inspector
  const [activePanelTab, setActivePanelTab] = useState<'CORRIDORS' | 'TRAINS'>('CORRIDORS');
  const [trainFilter, setTrainFilter] = useState<'ALL' | 'ORIGINATING' | 'PASSING' | 'CROSSING'>('ALL');

  // Target zoom and centering coordinates (in percentages 0-100)
  const targetScaleRef = useRef<number>(1.0);
  const targetCenterRef = useRef<{ x: number; y: number }>({ x: 50, y: 50 });
  const currentScaleRef = useRef<number>(1.0);
  const currentCenterRef = useRef<{ x: number; y: number }>({ x: 50, y: 50 });

  // Helper to convert percentage coordinates into zoom/center-transformed pixel coordinates
  const getCanvasCoords = (pctX: number, pctY: number, width: number, height: number) => {
    const rx = (pctX / 100) * width;
    const ry = (pctY / 100) * height;
    const cx = (currentCenterRef.current.x / 100) * width;
    const cy = (currentCenterRef.current.y / 100) * height;
    return {
      x: (rx - cx) * currentScaleRef.current + width / 2,
      y: (ry - cy) * currentScaleRef.current + height / 2
    };
  };

  // Resolve matching location coordinate bounds
  const matchLocationToCoords = (locationStr: string) => {
    if (!locationStr) return null;
    // Extract Station Codes (e.g. "NDLS", "GZB") from the location text
    const matchedStations = stations.filter(s => {
      const codePattern = new RegExp(`\\b${s.code}\\b`, 'i');
      const namePattern = new RegExp(s.name, 'i');
      return codePattern.test(locationStr) || namePattern.test(locationStr);
    });

    if (matchedStations.length > 0) {
      const avgX = matchedStations.reduce((sum, s) => sum + s.x, 0) / matchedStations.length;
      const avgY = matchedStations.reduce((sum, s) => sum + s.y, 0) / matchedStations.length;
      return { x: avgX, y: avgY };
    }

    // Fallback to track match
    const matchedTrack = tracks.find(t => {
      return locationStr.toLowerCase().includes(t.source.toLowerCase()) || 
             locationStr.toLowerCase().includes(t.target.toLowerCase()) ||
             locationStr.toLowerCase().includes(t.name.toLowerCase());
    });

    if (matchedTrack) {
      const sourceNode = stations.find(s => s.code === matchedTrack.source);
      const targetNode = stations.find(s => s.code === matchedTrack.target);
      if (sourceNode && targetNode) {
        return {
          x: (sourceNode.x + targetNode.x) / 2,
          y: (sourceNode.y + targetNode.y) / 2
        };
      }
    }

    return null;
  };

  // Center/Zoom on focused location change
  useEffect(() => {
    if (focusedLocation) {
      const coords = matchLocationToCoords(focusedLocation);
      if (coords) {
        targetCenterRef.current = coords;
        targetScaleRef.current = 2.0; // Zoom in to focus
        if ((window as any).appendTerminalLog) {
          (window as any).appendTerminalLog('SYSTEM', `[MAP] Centering and zooming onto conflict corridor: ${focusedLocation} (x: ${coords.x.toFixed(1)}%, y: ${coords.y.toFixed(1)}%)`);
        }
      }
    }
  }, [focusedLocation, stations, tracks]);

  // Synchronize network graph whenever the division changes
  useEffect(() => {
    const net = DIVISION_NETWORKS[selectedDivisionId] || DIVISION_NETWORKS['DLI'];
    if (net) {
      setStations(net.stations);
      setTracks(net.tracks.map(t => ({
        ...t,
        occupancy: Math.max(15, Math.min(96, t.occupancy + Math.round((Math.random() - 0.5) * 8)))
      })));
      setTrains(net.trains.map((tr, idx) => ({
        ...tr,
        progress: (idx * 0.28 + Math.random() * 0.3) % 1.0,
        speed: Math.max(0.002, Math.min(0.0055, tr.speed * (0.9 + Math.random() * 0.2)))
      })));
      setHoveredNode(null);
      setHoveredEdge(null);
      setSelectedEdge(null);
    }
  }, [selectedDivisionId]);

  // Respond to global shuffle trigger
  useEffect(() => {
    if (shuffleKey !== undefined && shuffleKey > 0) {
      handleShufflePhysics();
    }
  }, [shuffleKey]);

  // Periodic live graph polling from FastAPI backend every 5 seconds
  useEffect(() => {
    const fetchGraphData = () => {
      fetch('/api/routes/graph')
        .then((res) => res.json())
        .then((data) => {
          if (data && data.edges) {
            setTracks((prevTracks) =>
              prevTracks.map((t) => {
                const matched = data.edges.find(
                  (e: any) =>
                    (e.source === t.source && e.target === t.target) ||
                    (e.source === t.target && e.target === t.source)
                );
                const delta = Math.round((Math.random() - 0.5) * 6);
                if (matched) {
                  return {
                    ...t,
                    speedLimit: matched.base_speed_kmh || t.speedLimit,
                    occupancy: Math.max(10, Math.min(98, Math.round(t.occupancy + delta)))
                  };
                }
                return {
                  ...t,
                  occupancy: Math.max(10, Math.min(98, Math.round(t.occupancy + delta)))
                };
              })
            );
          }
        })
        .catch((err) => console.warn('Error fetching backend routes graph, using simulated flow:', err));
    };

    fetchGraphData();
    const timer = setInterval(fetchGraphData, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleShufflePhysics = () => {
    setTracks(prev => prev.map(t => ({
      ...t,
      occupancy: Math.max(15, Math.min(98, Math.round(t.occupancy + (Math.random() * 14 - 7))))
    })));
    setTrains(prev => prev.map(tr => ({
      ...tr,
      progress: (tr.progress + 0.18 + Math.random() * 0.25) % 1.0,
      speed: Math.max(0.0025, Math.min(0.006, tr.speed * (0.85 + Math.random() * 0.3)))
    })));
  };


  // UI state
  const [hoveredNode, setHoveredNode] = useState<StationNode | null>(null);
  const [hoveredEdge, setHoveredEdge] = useState<TrackEdge | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<TrackEdge | null>(null);
  const [selectedBlockPin, setSelectedBlockPin] = useState<MaintenanceBlock | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isMitigating, setIsMitigating] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Canvas size state
  const [dimensions, setDimensions] = useState({ width: 800, height: 400 });

  // Keep mutable state synchronized for canvas rendering loop without restarting animation loop
  const renderStateRef = useRef({
    stations,
    tracks,
    trains,
    hoveredNode,
    hoveredEdge,
    selectedEdge,
    dimensions,
    isDark,
    selectedDivisionId
  });

  useEffect(() => {
    renderStateRef.current = {
      stations,
      tracks,
      trains,
      hoveredNode,
      hoveredEdge,
      selectedEdge,
      dimensions,
      isDark,
      selectedDivisionId
    };
  });

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const nextWidth = containerRef.current.clientWidth;
        const nextHeight = containerRef.current.clientHeight || 360;
        setDimensions((prev) => {
          if (prev.width === nextWidth && prev.height === nextHeight) {
            return prev;
          }
          return { width: nextWidth, height: nextHeight };
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Frame ticker for physics and canvas render loop
  useEffect(() => {
    let animationId: number;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pulse factor for radar ripples & glow
    let t = 0;
    let radarValue = 0;

    const render = () => {
      t += 0.04;
      radarValue = (radarValue + 0.8) % 35;

      // Smoothly interpolate current zoom scale and center
      currentScaleRef.current += (targetScaleRef.current - currentScaleRef.current) * 0.08;
      currentCenterRef.current.x += (targetCenterRef.current.x - currentCenterRef.current.x) * 0.08;
      currentCenterRef.current.y += (targetCenterRef.current.y - currentCenterRef.current.y) * 0.08;

      const {
        stations: currStations,
        tracks: currTracks,
        trains: currTrains,
        hoveredNode: currHoveredNode,
        hoveredEdge: currHoveredEdge,
        selectedEdge: currSelectedEdge,
        dimensions: currDimensions,
        isDark: currIsDark,
        selectedDivisionId: currDivisionId
      } = renderStateRef.current;
      const stations = currStations;
      const tracks = currTracks;
      const trains = currTrains;
      const hoveredNode = currHoveredNode;
      const hoveredEdge = currHoveredEdge;
      const selectedEdge = currSelectedEdge;
      const dimensions = currDimensions;
      const isDark = currIsDark;
      const selectedDivisionId = currDivisionId;

      // Clear Canvas
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      // -----------------------------------------------------------------------
      // 1. Draw Track Edges (Track Lines)
      // -----------------------------------------------------------------------
      tracks.forEach((edge) => {
        const sourceNode = stations.find((s) => s.code === edge.source);
        const targetNode = stations.find((s) => s.code === edge.target);

        if (!sourceNode || !targetNode) return;

        // Convert percentage to pixel coordinates using smooth zoom/centering
        const { x: x1, y: y1 } = getCanvasCoords(sourceNode.x, sourceNode.y, dimensions.width, dimensions.height);
        const { x: x2, y: y2 } = getCanvasCoords(targetNode.x, targetNode.y, dimensions.width, dimensions.height);

        const isHovered = hoveredEdge?.id === edge.id;
        const isSelected = selectedEdge?.id === edge.id;

        // Determine if highlight visibility is toggled on
        const isConflictVisible = edge.status === 'conflict' && showConflicts;
        const isMaintenanceVisible = edge.status === 'maintenance' && showMaintenance;

        // Draw track base
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        
        // Handle curved paths for Chord alternative lines
        if (edge.isChordLine) {
          ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 25 * currentScaleRef.current, x2, y2);
        } else {
          // Double lines spacing
          const offsetMultiplier = (edge.name.includes('UP') ? -3 : 3) * currentScaleRef.current;
          ctx.moveTo(x1, y1 + offsetMultiplier);
          ctx.lineTo(x2, y2 + offsetMultiplier);
        }

        // Dynamic styling depending on track status and layer visibility toggles
        if (isConflictVisible) {
          ctx.strokeStyle = '#ef4444'; // Coral Red
          ctx.lineWidth = (isHovered || isSelected ? 4 : 2.5) * currentScaleRef.current;
          // Glow effect for conflict lines
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 8 + Math.sin(t * 3) * 4;
        } else if (isMaintenanceVisible) {
          ctx.strokeStyle = '#f59e0b'; // Amber warning
          ctx.lineWidth = (isHovered || isSelected ? 3.5 : 2.5) * currentScaleRef.current;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 5;
        } else if (edge.status === 'mitigated') {
          ctx.strokeStyle = '#0d9488'; // Emerald Teal
          ctx.lineWidth = (isHovered || isSelected ? 4 : 2.5) * currentScaleRef.current;
          ctx.shadowColor = '#0d9488';
          ctx.shadowBlur = 10;
        } else {
          ctx.strokeStyle = isDark ? '#334155' : '#cbd5e1'; // Deep slate track bed or light grey
          ctx.lineWidth = (edge.isChordLine ? 2 : 3) * currentScaleRef.current;
          ctx.shadowBlur = 0;
        }

        ctx.stroke();
        ctx.shadowBlur = 0; // Reset shadow

        // If it's a conflict and visibility layer is ON, draw secondary expanding radar ring on the track midpoint
        if (isConflictVisible) {
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;

          ctx.beginPath();
          ctx.arc(midX, midY, radarValue * currentScaleRef.current, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(239, 68, 68, ${Math.max(0, 1 - radarValue / 35)})`;
          ctx.lineWidth = 1.5 * currentScaleRef.current;
          ctx.stroke();

          // Pulse flash alert marker dot
          ctx.beginPath();
          ctx.arc(midX, midY, (5 + Math.sin(t * 4) * 1.5) * currentScaleRef.current, 0, Math.PI * 2);
          ctx.fillStyle = '#ef4444';
          ctx.fill();
        }

        // Draw track fault exclamation indicator badge if visibility layer is ON
        if (isMaintenanceVisible || isConflictVisible) {
          const midX = (x1 + x2) / 2;
          const midY = edge.isChordLine ? (y1 + y2) / 2 + 12 * currentScaleRef.current : (y1 + y2) / 2;
          
          ctx.beginPath();
          ctx.arc(midX, midY - 12 * currentScaleRef.current, 8 * currentScaleRef.current, 0, Math.PI * 2);
          ctx.fillStyle = isConflictVisible ? '#ef4444' : '#f59e0b';
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = `bold ${Math.max(6, Math.round(10 * currentScaleRef.current))}px monospace`;
          ctx.textAlign = 'center';
          ctx.fillText('!', midX, midY - 9 * currentScaleRef.current);
        }
      });

      // -----------------------------------------------------------------------
      // 2. Animate Train Particles Physics (Originating, Passing, and Crossing Trains)
      // -----------------------------------------------------------------------
      trains.forEach((train) => {
        const sourceNode = stations.find((s) => s.code === train.source);
        const targetNode = stations.find((s) => s.code === train.target);

        if (!sourceNode || !targetNode) return;

        // Calculate progress steps (frozen if isPaused)
        if (!isPaused) {
          train.progress += train.speed;
          if (train.progress >= 1.0) {
            train.progress = 0; // Loop train paths
          }
        }

        // Convert percentage to pixel coordinates using smooth zoom/centering
        const { x: x1, y: y1 } = getCanvasCoords(sourceNode.x, sourceNode.y, dimensions.width, dimensions.height);
        const { x: x2, y: y2 } = getCanvasCoords(targetNode.x, targetNode.y, dimensions.width, dimensions.height);

        const isCrossing = train.movementType === 'CROSSING' || train.direction === 'DN';
        const isPassing = train.movementType === 'PASSING';

        // Track line vector & normal
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;

        // Double track line spacing:
        // UP trains run on right track (+nx), DN / CROSSING trains run on left track (-nx)
        const lateralOffset = (isCrossing ? -5 : 5) * currentScaleRef.current;

        // Start, End, and Heading vector depending on direction
        let startX = x1;
        let startY = y1;
        let endX = x2;
        let endY = y2;
        let headingX = dx / dist;
        let headingY = dy / dist;

        if (isCrossing) {
          startX = x2;
          startY = y2;
          endX = x1;
          endY = y1;
          headingX = -dx / dist;
          headingY = -dy / dist;
        }

        let trainX = 0;
        let trainY = 0;

        // Adjust train path if chord line
        const trackEdge = tracks.find(
          (t) => (t.source === train.source && t.target === train.target) || 
                 (t.source === train.target && t.target === train.source)
        );

        if (trackEdge?.isChordLine) {
          // Quad bezier curve layout interpolation
          const cx = (x1 + x2) / 2;
          const cy = (y1 + y2) / 2 + 25 * currentScaleRef.current;
          const t_val = isCrossing ? (1 - train.progress) : train.progress;
          trainX = (1 - t_val) * (1 - t_val) * x1 + 2 * (1 - t_val) * t_val * cx + t_val * t_val * x2 + nx * lateralOffset;
          trainY = (1 - t_val) * (1 - t_val) * y1 + 2 * (1 - t_val) * t_val * cy + t_val * t_val * y2 + ny * lateralOffset;
        } else {
          trainX = startX + (endX - startX) * train.progress + nx * lateralOffset;
          trainY = startY + (endY - startY) * train.progress + ny * lateralOffset;
        }

        // 1. Locomotive Headlamp Beam (Yellow LED glow pointing forward in direction of travel)
        const beamDist = 16 * currentScaleRef.current;
        const beamGrad = ctx.createLinearGradient(
          trainX, trainY,
          trainX + headingX * beamDist, trainY + headingY * beamDist
        );
        beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.7)');
        beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.beginPath();
        ctx.moveTo(trainX, trainY);
        ctx.lineTo(
          trainX + headingX * beamDist + nx * (4 * currentScaleRef.current),
          trainY + headingY * beamDist + ny * (4 * currentScaleRef.current)
        );
        ctx.lineTo(
          trainX + headingX * beamDist - nx * (4 * currentScaleRef.current),
          trainY + headingY * beamDist - ny * (4 * currentScaleRef.current)
        );
        ctx.closePath();
        ctx.fillStyle = beamGrad;
        ctx.fill();

        // 2. Draw train glowing head particle
        ctx.beginPath();
        ctx.arc(trainX, trainY, 6.5 * currentScaleRef.current, 0, Math.PI * 2);
        ctx.fillStyle = train.color;
        ctx.shadowColor = train.color;
        ctx.shadowBlur = 9 * currentScaleRef.current;
        ctx.fill();
        ctx.shadowBlur = 0; // Reset

        // 3. Particle trail behind train along opposite heading
        ctx.beginPath();
        ctx.arc(trainX - headingX * 9 * currentScaleRef.current, trainY - headingY * 9 * currentScaleRef.current, 4 * currentScaleRef.current, 0, Math.PI * 2);
        ctx.fillStyle = `${train.color}aa`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(trainX - headingX * 16 * currentScaleRef.current, trainY - headingY * 16 * currentScaleRef.current, 2.5 * currentScaleRef.current, 0, Math.PI * 2);
        ctx.fillStyle = `${train.color}55`;
        ctx.fill();

        // 4. Red Tail Marker Light (at rear of rake)
        ctx.beginPath();
        ctx.arc(trainX - headingX * 8 * currentScaleRef.current, trainY - headingY * 8 * currentScaleRef.current, 2 * currentScaleRef.current, 0, Math.PI * 2);
        ctx.fillStyle = Math.sin(t * 6) > 0 ? '#ef4444' : '#991b1b';
        ctx.fill();

        // 5. Train Label and Movement Badge
        const tagText = isCrossing ? '⇄ CROSSING' : isPassing ? '→ PASSING' : '● ORIGIN';
        const tagColor = isCrossing ? '#f43f5e' : isPassing ? '#f59e0b' : '#06b6d4';
        
        ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
        ctx.font = `bold ${Math.max(7, Math.round(9 * currentScaleRef.current))}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillText(train.name, trainX, trainY - 14 * currentScaleRef.current);

        // Sub-badge with movement type & speed
        ctx.fillStyle = tagColor;
        ctx.font = `bold ${Math.max(6, Math.round(7.5 * currentScaleRef.current))}px monospace`;
        const speedKmh = train.currentSpeedKmh || (train.type === 'Rajdhani' ? 130 : train.type === 'Vande Bharat' ? 160 : 110);
        ctx.fillText(`${tagText} • ${speedKmh} km/h`, trainX, trainY - 5 * currentScaleRef.current);
      });

      // -----------------------------------------------------------------------
      // 3. Draw Station Nodes (Glowing Circles)
      // -----------------------------------------------------------------------
      stations.forEach((node) => {
        // Pixel coordinates from percentage values using smooth zoom/centering
        const { x, y } = getCanvasCoords(node.x, node.y, dimensions.width, dimensions.height);

        const isHovered = hoveredNode?.code === node.code;
        const isActiveDivision = node.division === selectedDivisionId;

        // Dynamic halo glow depending on status
        ctx.beginPath();
        ctx.arc(x, y, (isHovered ? 20 : 15) * currentScaleRef.current, 0, Math.PI * 2);
        
        if (node.status === 'restricted') {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.15)'; // Coral translucent halo
          ctx.strokeStyle = '#ef4444';
        } else if (isActiveDivision) {
          ctx.fillStyle = 'rgba(124, 58, 237, 0.15)'; // Electric Purple halo for active workspace node
          ctx.strokeStyle = '#7c3aed';
        } else {
          ctx.fillStyle = isDark ? 'rgba(15, 118, 110, 0.12)' : 'rgba(13, 148, 136, 0.08)'; // Teal halo
          ctx.strokeStyle = '#0d9488'; // Emerald Teal
        }
        
        ctx.lineWidth = (isHovered || isActiveDivision ? 3.5 : 2) * currentScaleRef.current;
        ctx.fill();
        ctx.stroke();

        // Inner solid core node
        ctx.beginPath();
        ctx.arc(x, y, (isHovered ? 9 : 7) * currentScaleRef.current, 0, Math.PI * 2);
        ctx.fillStyle = node.status === 'restricted' ? '#ef4444' : isActiveDivision ? '#7c3aed' : '#0d9488';
        ctx.fill();

        // Draw Text Labels
        ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
        ctx.font = `bold ${Math.max(8, Math.round(11 * currentScaleRef.current))}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillText(node.code, x, y + 26 * currentScaleRef.current);

        // Micro Name Label
        ctx.fillStyle = isDark ? '#64748b' : '#64748b';
        ctx.font = `${Math.max(6, Math.round(9 * currentScaleRef.current))}px system-ui`;
        ctx.fillText(node.name, x, y + 36 * currentScaleRef.current);

        // Division Badge overlay
        ctx.fillStyle = isDark ? '#1e293b' : '#f8fafc';
        ctx.strokeStyle = isDark ? '#475569' : '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x - 14 * currentScaleRef.current, y - 24 * currentScaleRef.current, 28 * currentScaleRef.current, 12 * currentScaleRef.current, 3 * currentScaleRef.current);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
        ctx.font = `bold ${Math.max(5, Math.round(8 * currentScaleRef.current))}px monospace`;
        ctx.fillText(node.division, x, y - 16 * currentScaleRef.current);
      });

      // Request next frame
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [dimensions.width, dimensions.height, isPaused]);

  // Handle Mouse Hover / Moving checks on Canvas (Simple coordinate math checks)
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 1. Hit-Test Station Nodes (radius 22px check)
    let foundNode: StationNode | null = null;
    for (const node of stations) {
      const { x: nodeX, y: nodeY } = getCanvasCoords(node.x, node.y, dimensions.width, dimensions.height);
      const distance = Math.sqrt((x - nodeX) ** 2 + (y - nodeY) ** 2);
      if (distance < 22 * currentScaleRef.current) {
        foundNode = node;
        break;
      }
    }

    if (foundNode) {
      if (hoveredNode?.code !== foundNode.code) {
        setHoveredNode(foundNode);
      }
      if (hoveredEdge !== null) {
        setHoveredEdge(null);
      }
      setMousePos({ x, y });
      return;
    } else {
      if (hoveredNode !== null) {
        setHoveredNode(null);
      }
    }

    // 2. Hit-Test Track Edges (check distance to line segment)
    let foundEdge: TrackEdge | null = null;
    for (const edge of tracks) {
      const src = stations.find((s) => s.code === edge.source);
      const tgt = stations.find((s) => s.code === edge.target);

      if (!src || !tgt) continue;

      const { x: x1, y: y1 } = getCanvasCoords(src.x, src.y, dimensions.width, dimensions.height);
      const { x: x2, y: y2 } = getCanvasCoords(tgt.x, tgt.y, dimensions.width, dimensions.height);

      // Distance from mouse coordinate to segment
      const A = x - x1;
      const B = y - y1;
      const C = x2 - x1;
      const D = y2 - y1;

      const dot = A * C + B * D;
      const lenSq = C * C + D * D;
      let param = -1;
      if (lenSq !== 0) param = dot / lenSq;

      let xx = 0;
      let yy = 0;

      if (param < 0) {
        xx = x1;
        yy = y1;
      } else if (param > 1) {
        xx = x2;
        yy = y2;
      } else {
        xx = x1 + param * C;
        yy = y1 + param * D;
      }

      const dist = Math.sqrt((x - xx) ** 2 + (y - yy) ** 2);
      // Tolerance of 10 pixels close to track edge lines
      if (dist < 10 * currentScaleRef.current) {
        foundEdge = edge;
        break;
      }
    }

    if (hoveredEdge?.id !== foundEdge?.id) {
      setHoveredEdge(foundEdge);
    }
    if (foundEdge) {
      setMousePos({ x, y });
    }
  };

  // Handle Canvas Clicking
  const handleCanvasClick = () => {
    if (hoveredEdge) {
      setSelectedEdge(hoveredEdge);
      setIsDrawerOpen(true);
    } else if (hoveredNode) {
      // If station node is clicked, we can create a mock track request
      const connectedEdge = tracks.find(t => t.source === hoveredNode.code || t.target === hoveredNode.code);
      if (connectedEdge) {
        setSelectedEdge(connectedEdge);
        setIsDrawerOpen(true);
      }
    } else {
      setSelectedEdge(null);
    }
  };

  // Simulate complete AI optimization of the track conflict via beautiful FLIP / Physics updates
  const triggerAiReroutingMitigation = () => {
    setIsMitigating(true);

    setTimeout(() => {
      // 1. Reroute train trajectories to bypass the ALJN conflict node entirely
      setTrains((prev) => 
        prev.map((train) => {
          if (train.id === 'TRN-12302' && train.source === 'GZB' && train.target === 'ALJN') {
            // Train 12302 is Rajdhani Express. Detour it smoothly along Chord line!
            return {
              ...train,
              name: 'HWH Rajdhani (DETOURED via TDL Chord)',
              source: 'GZB',
              target: 'TDL',
              color: '#7c3aed', // Turn purple for AI detoured active trains
              progress: 0.1,
              speed: 0.0055,
              detoured: true
            };
          }
          return train;
        })
      );

      // 2. Transition track status to "mitigated" (Emerald teal glow)
      setTracks((prev) => 
        prev.map((track) => {
          if (track.id === 'T3') {
            return {
              ...track,
              status: 'mitigated',
              occupancy: 0 // Emptied out for tamping possession
            };
          }
          if (track.id === 'T_CHORD1' || track.id === 'T_CHORD2') {
            return {
              ...track,
              status: 'mitigated',
              occupancy: 70 // Rerouted flow increases capacity
            };
          }
          return track;
        })
      );

      // 3. Mark Aligarh station as operational
      setStations((prev) => 
        prev.map((s) => s.code === 'ALJN' ? { ...s, status: 'operational' } : s)
      );

      setIsMitigating(false);
      setIsDrawerOpen(false);

      if (onMitigationComplete) {
        onMitigationComplete();
      }
    }, 2800);
  };

  // Reset visual layout simulation for current division
  const resetNetworkMapState = () => {
    const net = DIVISION_NETWORKS[selectedDivisionId] || DIVISION_NETWORKS['DLI'];
    if (net) {
      setTracks([...net.tracks]);
      setTrains([...net.trains]);
      setStations([...net.stations]);
      setHoveredNode(null);
      setHoveredEdge(null);
      setSelectedEdge(null);
    }
  };

  // Structured payload generated for Gemini optimization API
  const mockGeminiPayload = selectedEdge ? {
    model: "gemini-2.5-flash",
    requestType: "DYNAMIC_REROUTE_OPTIMIZATION",
    block_id: `BLK-${selectedEdge.source}-${selectedEdge.target}-${selectedEdge.id}`,
    division: selectedDivisionId,
    trackDetails: {
      id: selectedEdge.id,
      name: selectedEdge.name,
      corridor: `${selectedEdge.source} to ${selectedEdge.target}`,
      current_occupancy: `${selectedEdge.occupancy}%`,
      status: selectedEdge.status
    },
    constraints: {
      max_headway_breach_mins: 15,
      alternative_routes_available: ["Yamuna Bypass Chord", "Loop Track 3"],
      restricted_stations: ["ALJN"]
    },
    action: "DETOUR_AND_RELEASE_POSSESSION"
  } : null;

  const getEquipmentIconInfo = (equipment: string) => {
    const name = (equipment || '').toLowerCase();
    if (name.includes('tamping')) {
      return {
        Icon: Hammer,
        bg: 'bg-amber-500 border-amber-400',
        text: 'text-amber-500',
        label: 'Tamping Machine'
      };
    }
    if (name.includes('ohe') || name.includes('tower') || name.includes('wiring') || name.includes('wagon')) {
      return {
        Icon: Zap,
        bg: 'bg-cyan-500 border-cyan-400',
        text: 'text-cyan-500',
        label: 'OHE Tower Wagon'
      };
    }
    if (
      name.includes('inspection') || 
      name.includes('test') || 
      name.includes('interlocking') || 
      name.includes('telecom') || 
      name.includes('signal') || 
      name.includes('usfd') || 
      name.includes('ultrasonic')
    ) {
      return {
        Icon: Eye,
        bg: 'bg-purple-500 border-purple-400',
        text: 'text-purple-500',
        label: 'Track & Interlocking Inspection Vehicle'
      };
    }
    if (name.includes('crane') || name.includes('jack') || name.includes('hydraulic') || name.includes('renewal')) {
      return {
        Icon: Wrench,
        bg: 'bg-rose-500 border-rose-400',
        text: 'text-rose-500',
        label: 'Hydraulic Crane Rake'
      };
    }
    return {
      Icon: Wrench,
      bg: 'bg-teal-500 border-teal-400',
      text: 'text-teal-500',
      label: 'Maintenance Unit'
    };
  };

  return (
    <div className={`rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#DCE1DB]'} p-4 sm:p-5 relative`}>
      
      {/* Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0d9488]/10 text-[#0d9488] flex items-center justify-center shrink-0 border border-[#0d9488]/20">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-[#0f172a]'} tracking-tight`}>
                Live Network Graph & Train Movement Physics Stage
              </h3>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-teal-500/10 text-teal-700 dark:text-teal-400 border border-teal-500/20">
                Division: {selectedDivisionId}
              </span>
              <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1 animate-pulse">
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
                <span>Active Conflict Detected</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Click on track segments (e.g. glowing red UP Main corridor) to analyze headway telemetry and launch Gemini optimization.
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 self-start">
          <button 
            id="btn-shuffle-map-physics"
            onClick={handleShufflePhysics}
            title="Randomize active train physics and fluctuate corridor traffic"
            className="px-2.5 py-1.5 rounded-md bg-[#0d9488]/10 hover:bg-[#0d9488]/20 text-xs font-semibold text-[#0d9488] transition flex items-center gap-1.5 border border-[#0d9488]/25"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle Traffic & Physics</span>
          </button>
          <button 
            id="btn-reset-map-physics"
            onClick={resetNetworkMapState}
            className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 transition flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Grid containing Canvas (2/3 width) and Live Telemetry (1/3 width) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Left: Canvas Stage */}
        <div className="lg:col-span-2 relative">
          <div 
            ref={containerRef}
            id="railway-canvas-container"
            className="w-full relative rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 overflow-hidden cursor-crosshair h-[380px]"
          >
            <canvas
              ref={canvasRef}
              width={dimensions.width}
              height={dimensions.height}
              onMouseMove={handleMouseMove}
              onClick={handleCanvasClick}
              className="block w-full h-full"
            />

            {/* Sleek, Minimalist Floating Reset Map View button */}
            <button
              onClick={() => {
                targetScaleRef.current = 1.0;
                targetCenterRef.current = { x: 50, y: 50 };
                if ((window as any).appendTerminalLog) {
                  (window as any).appendTerminalLog('SYSTEM', '[MAP] Map zoom and centering reset to default overview.');
                }
              }}
              className="absolute top-3 left-3 px-2.5 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-850 text-white font-bold text-[10px] transition flex items-center gap-1.5 border border-slate-800 shadow-lg z-20"
            >
              <RefreshCw className="w-3 h-3 text-teal-400 shrink-0" />
              <span>Reset Map View</span>
            </button>

            {/* Simulation & Background Freeze Overlay Notice */}
            {isPaused && (
              <div className="absolute top-3 right-3 bg-amber-500/95 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 shadow-2xl backdrop-blur-md border border-amber-300 z-30 pointer-events-none animate-pulse">
                <PauseCircle className="w-4 h-4 text-slate-950" />
                <span>Simulation & Background Paused (Request Active)</span>
              </div>
            )}

            {/* Dynamic Glassmorphism Overlay Tooltip (Fades in when hover over stations/tracks) */}
            <AnimatePresence>
              {hoveredNode && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute pointer-events-none p-3 rounded-lg border border-slate-200/60 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-lg text-xs"
                  style={{ 
                    left: `${getCanvasCoords(hoveredNode.x, hoveredNode.y, dimensions.width, dimensions.height).x + 15}px`, 
                    top: `${getCanvasCoords(hoveredNode.x, hoveredNode.y, dimensions.width, dimensions.height).y - 40}px`,
                    maxWidth: '220px',
                    zIndex: 20
                  }}
                >
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                    <span className="px-1.5 py-0.5 rounded bg-[#0d9488]/15 text-[#0d9488] font-mono text-[9px]">Station</span>
                    <span>{hoveredNode.name} ({hoveredNode.code})</span>
                  </div>
                  <div className="mt-2 space-y-1 text-slate-500 font-mono text-[10px]">
                    <div>Division Workspace: <span className="text-slate-800 dark:text-slate-200 font-bold">{hoveredNode.division}</span></div>
                    <div>Platforms: <span className="text-slate-800 dark:text-slate-200">{hoveredNode.platforms} active</span></div>
                    <div>Status: <span className={`font-bold ${hoveredNode.status === 'restricted' ? 'text-red-500' : 'text-emerald-500'}`}>{hoveredNode.status.toUpperCase()}</span></div>
                  </div>
                </motion.div>
              )}

              {hoveredEdge && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute pointer-events-none p-3 rounded-lg border border-slate-200/60 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-lg text-xs"
                  style={{ 
                    left: `${mousePos.x + 15}px`, 
                    top: `${mousePos.y + 15}px`,
                    maxWidth: '240px',
                    zIndex: 20
                  }}
                >
                  <div className="flex items-center justify-between font-bold text-slate-900 dark:text-slate-100 pb-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-mono">{hoveredEdge.source} → {hoveredEdge.target}</span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      hoveredEdge.status === 'conflict' ? 'bg-red-500/10 text-red-500' : 
                      hoveredEdge.status === 'maintenance' ? 'bg-amber-500/10 text-amber-500' :
                      hoveredEdge.status === 'mitigated' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'
                    }`}>
                      {hoveredEdge.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1 text-slate-500 font-mono text-[10px]">
                    <div>Corridor: <span className="text-slate-800 dark:text-slate-200 font-bold">{hoveredEdge.name}</span></div>
                    <div>Capacity Occupied: 
                      <span className={`font-bold ml-1 ${hoveredEdge.occupancy > 80 ? 'text-red-500' : 'text-slate-800 dark:text-slate-200'}`}>
                        {hoveredEdge.occupancy}%
                      </span>
                    </div>
                    <div>Permissible Speed: <span className="text-slate-800 dark:text-slate-200">{hoveredEdge.speedLimit} km/h</span></div>
                    {hoveredEdge.faultDescription && (
                      <div className="text-red-500 font-bold mt-1.5 bg-red-500/10 p-1 rounded">⚠️ {hoveredEdge.faultDescription}</div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Visual Pins representing current maintenance locations */}
            {showMaintenance && maintenanceBlocks && maintenanceBlocks.map((block) => {
              const s1 = stations.find(s => s.code === block.fromStationCode);
              const s2 = stations.find(s => s.code === block.toStationCode);
              if (!s1 || !s2) return null;

              const midPctX = (s1.x + s2.x) / 2;
              const midPctY = (s1.y + s2.y) / 2;
              const coords = getCanvasCoords(midPctX, midPctY, dimensions.width, dimensions.height);

              // Don't render pins that are off-canvas (to keep UI pristine)
              if (coords.x < 0 || coords.x > dimensions.width || coords.y < 0 || coords.y > dimensions.height) {
                return null;
              }

              const { Icon, bg, label } = getEquipmentIconInfo(block.equipmentAssigned || '');

              return (
                <div
                  key={block.id}
                  className="absolute group z-30"
                  style={{
                    left: `${coords.x}px`,
                    top: `${coords.y}px`,
                    transform: 'translate(-50%, -100%)',
                  }}
                >
                  {/* Pin Radar ripple */}
                  <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-20 animate-ping" style={{ transform: 'scale(1.8)' }} />
                  
                  {/* Pin Marker (Clickable with Click Options) */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBlockPin(block);
                      if ((window as any).appendTerminalLog) {
                        (window as any).appendTerminalLog('INFO', `Selected possession block pin ${block.blockCode} for tactical mitigation options.`);
                      }
                    }}
                    className={`w-7 h-7 rounded-full ${bg} text-white flex items-center justify-center shadow-lg cursor-pointer border border-white dark:border-slate-900 transition-all duration-200 group-hover:scale-125 focus:outline-hidden`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                  </button>

                  {/* HTML Hover Tooltip */}
                  <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none duration-150 bg-slate-950/95 text-white p-2.5 rounded-lg shadow-xl border border-slate-800 text-[10px] w-48 -translate-x-1/2 left-1/2 bottom-full mb-2 z-40 font-mono">
                    <div className="font-bold text-teal-400 border-b border-slate-800 pb-1 mb-1 flex items-center justify-between">
                      <span>{block.blockCode}</span>
                      <span className="text-[8px] bg-slate-800 px-1 py-0.5 rounded text-slate-300">{block.status}</span>
                    </div>
                    <div className="space-y-0.5 text-slate-300">
                      <div><strong className="text-slate-400">Section:</strong> {block.fromStationCode} → {block.toStationCode}</div>
                      <div><strong className="text-slate-400">Equipment:</strong> {block.equipmentAssigned || 'Standard Rake'}</div>
                      <div><strong className="text-slate-400">Type:</strong> {label}</div>
                      <div><strong className="text-slate-400">Work:</strong> {block.workCategory}</div>
                    </div>
                    <div className="mt-1.5 pt-1 border-t border-slate-800 text-[8px] text-amber-400 font-bold uppercase text-center animate-pulse">
                      ⚡ Click to Open Action Controls
                    </div>
                    {/* Tail */}
                    <div className="w-2 h-2 bg-slate-950 border-r border-b border-slate-800 transform rotate-45 absolute bottom-[-4px] left-1/2 -translate-x-1/2" />
                  </div>
                </div>
              );
            })}

            {/* Interactive Pin Action Options Popup Panel */}
            <AnimatePresence>
              {selectedBlockPin && (
                <motion.div
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.95 }}
                  className="absolute bottom-4 right-4 w-72 bg-slate-950/95 border border-slate-800 rounded-xl shadow-2xl p-3.5 z-40 text-slate-100 font-mono text-[10px] backdrop-blur-md"
                  onClick={(e) => e.stopPropagation()} // Stop propagation from closing
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                      <div>
                        <h4 className="font-bold text-amber-400">{selectedBlockPin.blockCode} Options</h4>
                        <p className="text-[9px] text-slate-500">{selectedBlockPin.fromStationCode} ⇄ {selectedBlockPin.toStationCode}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedBlockPin(null)}
                      className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="space-y-0.5 text-[9px] text-slate-300">
                      <div><span className="text-slate-500">Equipment:</span> {selectedBlockPin.equipmentAssigned || 'Standard Rake'}</div>
                      <div><span className="text-slate-500">Scheduled:</span> <span className="text-amber-300">{selectedBlockPin.startTime} - {selectedBlockPin.endTime}</span></div>
                      <div><span className="text-slate-500">Work Unit:</span> {selectedBlockPin.assignedCrew || 'P-Way Division'}</div>
                    </div>

                    <div className="border-t border-slate-900/60 pt-2">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Possession Safety Center</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {/* Option 1: TSR */}
                        <button
                          onClick={() => {
                            if ((window as any).appendTerminalLog) {
                              (window as any).appendTerminalLog('SAFETY', `[TSR] Temporary Speed Restriction of 30 km/h applied to adjacent tracks near ${selectedBlockPin.fromStationCode}.`);
                            }
                            alert(`Temporary Speed Restriction (TSR) of 30 km/h applied successfully on adjacent corridors to protect ${selectedBlockPin.blockCode}.`);
                          }}
                          className="p-1.5 rounded bg-slate-900 hover:bg-amber-600/20 hover:border-amber-500/30 border border-slate-800 text-left transition"
                        >
                          <div className="flex items-center gap-1 text-amber-400 font-bold text-[9px]">
                            <Gauge className="w-3 h-3 text-amber-400" />
                            <span>Enforce TSR</span>
                          </div>
                          <p className="text-[8px] text-slate-500 mt-0.5 leading-tight">Restrict adjacent lines to 30km/h.</p>
                        </button>

                        {/* Option 2: OHE Power */}
                        <button
                          onClick={() => {
                            if ((window as any).appendTerminalLog) {
                              (window as any).appendTerminalLog('SECURITY', `[OHE] Overhead power grid section ${selectedBlockPin.fromStationCode}-${selectedBlockPin.toStationCode} isolated.`);
                            }
                            alert(`Overhead Electrical (OHE) Traction Power de-energized. Safety isolators locked for ${selectedBlockPin.blockCode} zone.`);
                          }}
                          className="p-1.5 rounded bg-slate-900 hover:bg-cyan-600/20 hover:border-cyan-500/30 border border-slate-800 text-left transition"
                        >
                          <div className="flex items-center gap-1 text-cyan-400 font-bold text-[9px]">
                            <Zap className="w-3 h-3 text-cyan-400" />
                            <span>Isolate OHE</span>
                          </div>
                          <p className="text-[8px] text-slate-500 mt-0.5 leading-tight">De-energize traction power.</p>
                        </button>

                        {/* Option 3: Signal Lock */}
                        <button
                          onClick={() => {
                            if ((window as any).appendTerminalLog) {
                              (window as any).appendTerminalLog('CRITICAL', `[SIGNAL] Routes leading to ${selectedBlockPin.fromStationCode}-${selectedBlockPin.toStationCode} interlocked red.`);
                            }
                            alert(`Signal routing interlock engaged. Red aspects forced on signals entering ${selectedBlockPin.fromStationCode}-${selectedBlockPin.toStationCode}.`);
                          }}
                          className="p-1.5 rounded bg-slate-900 hover:bg-rose-600/20 hover:border-rose-500/30 border border-slate-800 text-left transition"
                        >
                          <div className="flex items-center gap-1 text-rose-400 font-bold text-[9px]">
                            <ShieldAlert className="w-3 h-3 text-rose-400" />
                            <span>Signal Lock</span>
                          </div>
                          <p className="text-[8px] text-slate-500 mt-0.5 leading-tight">Force red signal lock blocks.</p>
                        </button>

                        {/* Option 4: Handback Possession */}
                        <button
                          onClick={() => {
                            if ((window as any).appendTerminalLog) {
                              (window as any).appendTerminalLog('SUCCESS', `[HANDBACK] Possession Block ${selectedBlockPin.blockCode} cleared. Handing track back to operations.`);
                            }
                            alert(`Possession handback certificate dispatched. Block ${selectedBlockPin.blockCode} successfully handbacked and scheduled track cleared.`);
                            setSelectedBlockPin(null);
                          }}
                          className="p-1.5 rounded bg-[#0d9488]/10 hover:bg-[#0d9488]/30 border border-[#0d9488]/30 text-left transition"
                        >
                          <div className="flex items-center gap-1 text-teal-400 font-bold text-[9px]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                            <span>Handback</span>
                          </div>
                          <p className="text-[8px] text-slate-500 mt-0.5 leading-tight">Release track back to operations.</p>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Live Telemetry & Train Fleet Movement Panel */}
        <div className={`rounded-lg border p-3.5 overflow-hidden h-[380px] flex flex-col justify-between ${isDark ? 'bg-slate-950/60 border-slate-800 text-slate-200' : 'bg-slate-50 border-[#DCE1DB] text-[#0f172a]'}`}>
          <div className="flex flex-col h-[305px]">
            {/* Header Tabs: Corridors vs Live Fleet */}
            <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800/80 p-0.5 rounded-lg text-[11px] font-bold">
                <button
                  type="button"
                  id="tab-network-corridors"
                  onClick={() => setActivePanelTab('CORRIDORS')}
                  className={`px-2.5 py-1 rounded-md transition ${activePanelTab === 'CORRIDORS' ? 'bg-white dark:bg-slate-900 text-[#0d9488] shadow-xs' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  Corridors ({tracks.length})
                </button>
                <button
                  type="button"
                  id="tab-network-trains"
                  onClick={() => setActivePanelTab('TRAINS')}
                  className={`px-2.5 py-1 rounded-md transition ${activePanelTab === 'TRAINS' ? 'bg-white dark:bg-slate-900 text-[#0d9488] shadow-xs' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  Live Fleet ({trains.length})
                </button>
              </div>

              {activePanelTab === 'CORRIDORS' ? (
                <span className="text-[10px] font-mono bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 font-bold">
                  {tracks.length} Sects
                </span>
              ) : (
                <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Active
                </span>
              )}
            </div>

            {/* If Live Fleet is selected: Train category filters (All, Originating, Passing, Crossing) */}
            {activePanelTab === 'TRAINS' && (
              <div className="flex items-center gap-1 pb-2 mb-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto shrink-0 text-[10px]">
                {(['ALL', 'ORIGINATING', 'PASSING', 'CROSSING'] as const).map((filter) => {
                  const count = filter === 'ALL' 
                    ? trains.length 
                    : trains.filter(t => (t.movementType || 'ORIGINATING') === filter).length;
                  return (
                    <button
                      key={filter}
                      onClick={() => setTrainFilter(filter)}
                      className={`px-2 py-0.5 rounded-full font-bold whitespace-nowrap transition ${
                        trainFilter === filter
                          ? 'bg-[#0d9488] text-white shadow-2xs'
                          : 'bg-slate-200/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {filter === 'ALL' ? 'All' : filter === 'ORIGINATING' ? '● Origin' : filter === 'PASSING' ? '→ Passing' : '⇄ Crossing'} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* List: Corridors Tab */}
            {activePanelTab === 'CORRIDORS' && (
              <div className="space-y-2.5 flex-1 overflow-y-auto pr-1">
                {tracks.map((track) => {
                  const hasIssue = track.status === 'conflict' || track.status === 'maintenance';
                  return (
                    <div 
                      key={track.id}
                      onClick={() => {
                        setSelectedEdge(track);
                        setIsDrawerOpen(true);
                      }}
                      className={`p-2 rounded-lg border transition cursor-pointer text-[11px] font-mono flex flex-col gap-1 ${
                        selectedEdge?.id === track.id
                          ? 'bg-[#7c3aed]/10 border-[#7c3aed]/40'
                          : hasIssue 
                            ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30 hover:border-red-300'
                            : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{track.name}</span>
                        <span className={`text-[9px] font-bold px-1 py-0.5 rounded ${
                          track.status === 'conflict' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                          track.status === 'maintenance' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                          track.status === 'mitigated' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                          'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}>
                          {track.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span>{track.source} &rarr; {track.target}</span>
                        <span>{track.speedLimit} km/h</span>
                      </div>

                      {/* Progress bar representing Occupancy */}
                      <div>
                        <div className="flex justify-between text-[9px] text-slate-400 mb-0.5">
                          <span>Capacity Occupied</span>
                          <span className={track.occupancy > 80 ? 'text-red-500 font-bold' : ''}>{track.occupancy}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              track.status === 'conflict' ? 'bg-red-500' :
                              track.status === 'maintenance' ? 'bg-amber-500' :
                              track.status === 'mitigated' ? 'bg-emerald-500' : 'bg-[#0d9488]'
                            }`}
                            style={{ width: `${track.occupancy}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* List: Live Fleet Tab */}
            {activePanelTab === 'TRAINS' && (
              <div className="space-y-2 flex-1 overflow-y-auto pr-1">
                {trains
                  .filter((t) => {
                    if (trainFilter === 'ALL') return true;
                    return (t.movementType || 'ORIGINATING') === trainFilter;
                  })
                  .map((train) => {
                    const mType = train.movementType || 'ORIGINATING';
                    const isCrossing = mType === 'CROSSING' || train.direction === 'DN';
                    const isPassing = mType === 'PASSING';
                    const badgeColor = isCrossing 
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20' 
                      : isPassing 
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20' 
                        : 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/20';

                    const pct = Math.round(train.progress * 100);

                    return (
                      <div
                        key={train.id}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-[11px] font-mono flex flex-col gap-1.5 hover:border-slate-300 dark:hover:border-slate-700 transition"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 truncate">
                            <span 
                              className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs" 
                              style={{ backgroundColor: train.color }} 
                            />
                            <span className="font-bold text-slate-800 dark:text-slate-200 truncate">{train.name}</span>
                          </div>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${badgeColor}`}>
                            {isCrossing ? '⇄ CROSSING' : isPassing ? '→ PASSING' : '● ORIGIN'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1 truncate">
                            <span>{train.source}</span>
                            <span>&rarr;</span>
                            <span>{train.target}</span>
                            {train.viaIntermediate && (
                              <span className="text-slate-400 text-[9px]">({train.viaIntermediate})</span>
                            )}
                          </span>
                          <span className="font-bold text-teal-600 dark:text-teal-400 shrink-0">
                            {train.currentSpeedKmh || 120} km/h ({train.direction || 'UP'})
                          </span>
                        </div>

                        {/* Progress and Locate Button */}
                        <div className="flex items-center gap-2 pt-0.5">
                          <div className="flex-1 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${pct}%`, backgroundColor: train.color }}
                            />
                          </div>
                          <span className="text-[9px] text-slate-400 font-bold shrink-0">{pct}%</span>
                          <button
                            type="button"
                            title={`Focus camera on ${train.name}`}
                            onClick={() => {
                              const s = stations.find(n => n.code === train.source);
                              const t = stations.find(n => n.code === train.target);
                              if (s && t) {
                                targetCenterRef.current = {
                                  x: (s.x + t.x) / 2,
                                  y: (s.y + t.y) / 2
                                };
                                targetScaleRef.current = 1.4;
                                if ((window as any).appendTerminalLog) {
                                  (window as any).appendTerminalLog('INFO', `Camera locked to ${train.name} on ${train.source}-${train.target} (${mType}).`);
                                }
                              }
                            }}
                            className="p-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                          >
                            <LocateFixed className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-400 flex items-center gap-1 leading-tight">
            <Info className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
            <span>
              {activePanelTab === 'CORRIDORS' 
                ? 'Select any section from the list or click a track line on the graph stage to invoke the Gemini possession optimizer.'
                : 'Click the crosshair icon on any train to smoothly center and magnify its live track corridor.'}
            </span>
          </div>
        </div>

      </div>

      {/* Network Legend Indicator Row */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 mt-3 text-xs text-slate-500 font-mono">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-1 bg-[#cbd5e1] rounded"></span>
          <span>Clear Track Corridor</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-1 bg-red-500 rounded animate-pulse"></span>
          <span>Schedule Conflict Zone (Overlapping Slots)</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-1 bg-[#f59e0b] rounded"></span>
          <span>Maintenance Block Active</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-1 bg-[#0d9488] rounded"></span>
          <span>AI-Mitigated Safe Route</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-pink-500 shadow-md"></span>
          <span>Animate Train Physics Stream</span>
        </span>
      </div>

      {/* -----------------------------------------------------------------------
          3. Slide-over AI Optimization Request Drawer (HTML Side Drawer panel)
         ----------------------------------------------------------------------- */}
      <AnimatePresence>
        {isDrawerOpen && selectedEdge && (
          <>
            {/* Backdrop cover overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-slate-950 z-40"
            />

            {/* Right Drawer Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 20, stiffness: 100 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-[460px] md:w-[500px] bg-slate-900 border-l border-slate-800 text-slate-100 z-50 p-5 overflow-y-auto shadow-2xl flex flex-col justify-between"
            >
              <div>
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#7c3aed]/10 text-[#7c3aed] flex items-center justify-center border border-[#7c3aed]/20">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white tracking-tight">Gemini AI Possession Planner</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Automated track scheduling & headway coordinator</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Conflict Status Bar */}
                {selectedEdge.status === 'conflict' && (
                  <div className="mt-4 p-3 rounded-lg bg-red-950/40 border border-red-900/50 text-xs flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-red-400">Headway Conflict Triggered</div>
                      <p className="text-red-300 mt-0.5 leading-relaxed">
                        Train #12302 (HWH Rajdhani) and #12004 (Swarna Shatabdi) overlap with maintenance block BLK-X. Risk index: <span className="font-bold">95%</span> (Critical clash predicted).
                      </p>
                    </div>
                  </div>
                )}

                {/* Segment Specs grid */}
                <div className="mt-5 space-y-4">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1">
                    Track Corridor Parameters
                  </h5>
                  <div className="grid grid-cols-2 gap-3.5 text-xs font-mono">
                    <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800">
                      <div className="text-[10px] text-slate-500 uppercase">Section</div>
                      <div className="text-white font-bold mt-1">{selectedEdge.source} → {selectedEdge.target}</div>
                    </div>
                    <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800">
                      <div className="text-[10px] text-slate-500 uppercase">Track Name</div>
                      <div className="text-white font-bold mt-1">{selectedEdge.name}</div>
                    </div>
                    <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800">
                      <div className="text-[10px] text-slate-500 uppercase">Capacity Load</div>
                      <div className="text-white font-bold mt-1">{selectedEdge.occupancy}% Occupancy</div>
                    </div>
                    <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800">
                      <div className="text-[10px] text-slate-500 uppercase">Design Speed Limit</div>
                      <div className="text-white font-bold mt-1">{selectedEdge.speedLimit} km/h</div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Action Mitigation Area */}
              <div className="pt-4 border-t border-slate-800 mt-6 space-y-3">
                <div className="text-[11px] text-slate-400 leading-relaxed">
                  Triggering the AI optimizer invokes **Gemini-2.5-Flash** and **NetworkX** shortest-path routing algorithm on the FastAPI backend to compute optimal train detours, clear conflict status, and synchronize with the Indian Railways COA.
                </div>

                <div className="flex gap-3">
                  <button
                    id="btn-drawer-cancel"
                    onClick={() => setIsDrawerOpen(false)}
                    className="flex-1 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 font-bold text-xs text-slate-300 transition"
                  >
                    Dismiss Panel
                  </button>
                  
                  <button
                    id="btn-drawer-ai-mitigate"
                    onClick={triggerAiReroutingMitigation}
                    disabled={isMitigating || selectedEdge.status === 'mitigated'}
                    className="flex-1 py-2.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] disabled:bg-slate-800 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
                  >
                    {isMitigating ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Rerouting Network...</span>
                      </>
                    ) : selectedEdge.status === 'mitigated' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Detour Locked</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Auto-Mitigate via AI</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
