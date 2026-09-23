import React, { useEffect, useState, useMemo } from 'react';
import { Radio, AlertCircle, ShieldCheck, ShieldAlert, Train, Activity, Eye } from 'lucide-react';

interface RadarTrain {
  id: string;
  name: string;
  type: string;
  source: string;
  target: string;
  progress: number;
  distanceKm: number;
  angle: number;
  urgency: 'critical' | 'warning' | 'safe';
}

interface ConflictRadarWidgetProps {
  trains: any[];
  maintenanceBlocks: any[];
}

export const ConflictRadarWidget: React.FC<ConflictRadarWidgetProps> = ({
  trains,
  maintenanceBlocks
}) => {
  const [sweepAngle, setSweepAngle] = useState(0);

  // Smooth, high-frequency radar sweep line animation
  useEffect(() => {
    let animationFrameId: number;
    const animate = () => {
      setSweepAngle((prev) => (prev + 2.2) % 360);
      animationFrameId = requestAnimationFrame(animate);
    };
    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // Map active trains and calculate dynamic distances to scheduled/active blocks
  const radarTrains = useMemo<RadarTrain[]>(() => {
    if (!trains || trains.length === 0) return [];

    return trains.map((train, idx) => {
      const hasBlockOnPath = maintenanceBlocks?.some(
        (block) =>
          (block.fromStationCode === train.source && block.toStationCode === train.target) ||
          (block.fromStationCode === train.target && block.toStationCode === train.source)
      );

      let distanceKm = 24.5 - (train.progress * 22.0) - ((idx * 1.5) % 3);
      if (hasBlockOnPath) {
        distanceKm = Math.max(1.2, 8.0 - (train.progress * 7.0));
      } else {
        distanceKm = Math.max(2.5, distanceKm);
      }

      distanceKm = parseFloat(distanceKm.toFixed(1));

      let urgency: 'critical' | 'warning' | 'safe' = 'safe';
      if (distanceKm < 5.0) {
        urgency = 'critical';
      } else if (distanceKm < 12.0) {
        urgency = 'warning';
      }

      const angle = (idx * (360 / trains.length) + (train.progress * 45)) % 360;

      return {
        id: train.id,
        name: train.name,
        type: train.type,
        source: train.source,
        target: train.target,
        progress: train.progress,
        distanceKm,
        angle,
        urgency
      };
    });
  }, [trains, maintenanceBlocks]);

  // Sort trains to find the closest threats
  const sortedThreats = useMemo(() => {
    return [...radarTrains].sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 4);
  }, [radarTrains]);

  const closestTrain = sortedThreats[0] || null;

  return (
    <div
      id="conflict-radar-widget-expanded-max"
      className="flex flex-col md:flex-row items-stretch gap-6 bg-slate-950 text-slate-100 p-5 rounded-2xl border-2 border-emerald-500/20 shadow-2xl w-full max-w-full md:max-w-2xl transition-all duration-300 hover:border-emerald-500/40 hover:shadow-emerald-950/20"
    >
      {/* 1. Large Circular Radar Screen Wrapper */}
      <div className="flex flex-col items-center justify-center gap-3 shrink-0 bg-slate-900/40 p-4 rounded-xl border border-slate-900">
        <div className="relative w-36 h-36 md:w-44 md:h-44 rounded-full bg-emerald-950/15 border-2 border-emerald-500/40 overflow-hidden flex items-center justify-center shadow-inner shadow-emerald-950/60">
          
          {/* Concentric Circle Guides */}
          <div className="absolute w-32 h-32 md:w-40 md:h-40 rounded-full border border-emerald-500/20" />
          <div className="absolute w-24 h-24 md:w-30 md:h-30 rounded-full border border-emerald-500/15" />
          <div className="absolute w-16 h-16 md:w-20 md:h-20 rounded-full border border-emerald-500/10" />
          <div className="absolute w-8 h-8 md:w-10 md:h-10 rounded-full border border-emerald-500/10" />
          <div className="absolute w-4 h-4 md:w-5 md:h-5 rounded-full border border-emerald-500/5" />
          
          {/* Crosshair grids */}
          <div className="absolute w-full h-[1px] bg-emerald-500/15" />
          <div className="absolute h-full w-[1px] bg-emerald-500/15" />
          
          {/* Diagonal Angle Guides */}
          <div className="absolute w-full h-[1px] bg-emerald-500/5 rotate-45" />
          <div className="absolute w-full h-[1px] bg-emerald-500/5 -rotate-45" />

          {/* Dynamic Conic Sweep Line */}
          <div
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
            style={{
              transform: `rotate(${sweepAngle}deg)`,
              background: 'conic-gradient(from 0deg, rgba(16, 185, 129, 0.35) 0deg, rgba(16, 185, 129, 0) 80deg)',
              borderRadius: '50%'
            }}
          />

          {/* Center Target (Representing active scheduled possession point) */}
          <div className="absolute w-3 h-3 rounded-full bg-amber-400 border-2 border-slate-950 shadow-md shadow-amber-400/80 z-10" />

          {/* Radar Blips representing active incoming train coordinates */}
          {radarTrains.map((train) => {
            const radiusPct = (train.distanceKm / 25) * 45; 
            const angleRad = (train.angle * Math.PI) / 180;
            const x = 50 + radiusPct * Math.cos(angleRad);
            const y = 50 + radiusPct * Math.sin(angleRad);

            const blipColor =
              train.urgency === 'critical'
                ? 'bg-rose-500 shadow-rose-500/90'
                : train.urgency === 'warning'
                  ? 'bg-amber-400 shadow-amber-400/90'
                  : 'bg-emerald-400 shadow-emerald-400/90';

            return (
              <div
                key={train.id}
                className={`absolute w-2.5 h-2.5 rounded-full ${blipColor} shadow-xl animate-pulse border-2 border-slate-950`}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                title={`${train.name}: ${train.distanceKm} km`}
              />
            );
          })}
        </div>
        
        <div className="flex items-center gap-1.5 bg-slate-950/80 px-2 py-0.5 rounded-full border border-slate-800">
          <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono uppercase">
            Radar Range: 25 km
          </span>
        </div>
      </div>

      {/* 2. Expanded Numerical Readout & Diagnostics Feed */}
      <div className="flex-1 flex flex-col justify-between select-none font-mono text-xs leading-tight space-y-3">
        
        {/* Header Title with live beacon icon */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-1.5 text-slate-200 font-extrabold uppercase tracking-widest text-[11px]">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
            <span>INTERLOCK RADAR FEED</span>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-900 animate-pulse">
            LIVE TELEMETRY
          </span>
        </div>

        {/* Primary Alert Summary */}
        {closestTrain ? (
          <div className="space-y-3 flex-1 flex flex-col justify-between">
            <div className="grid grid-cols-2 gap-2 bg-slate-900/40 p-2.5 rounded-xl border border-slate-900">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Closest Contact</span>
                <span className="font-extrabold text-slate-100 flex items-center gap-1 text-xs mt-1 truncate" title={closestTrain.name}>
                  <Train className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {closestTrain.name.split(' (')[0]}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Headway Range</span>
                <span
                  className={`font-black text-sm md:text-base tracking-tight mt-1 block ${
                    closestTrain.urgency === 'critical'
                      ? 'text-rose-500 animate-pulse'
                      : closestTrain.urgency === 'warning'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                  }`}
                >
                  {closestTrain.distanceKm} km
                </span>
              </div>
            </div>

            {/* Subtable showing nearest upcoming trains */}
            <div className="border-t border-slate-900 pt-2">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                <span>Immediate Proximity Vectors</span>
              </div>
              <div className="space-y-1.5 bg-slate-900/20 p-2 rounded-lg border border-slate-900/60">
                {sortedThreats.map((threat) => (
                  <div
                    key={threat.id}
                    className="flex items-center justify-between text-[11px] py-0.5 border-b border-slate-900/30 last:border-0"
                  >
                    <span className="text-slate-300 font-bold truncate max-w-[140px]" title={threat.name}>
                      {threat.name.split(' (')[0]}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-semibold">{threat.distanceKm} km</span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          threat.urgency === 'critical'
                            ? 'bg-rose-500'
                            : threat.urgency === 'warning'
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                        } shadow-xs`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Status diagnostics bar */}
            <div className="flex items-center justify-between border-t border-slate-900 pt-2 text-[11px]">
              <span className="text-slate-500 font-bold">Interlock Security:</span>
              <span
                className={`font-black flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] ${
                  closestTrain.urgency === 'critical'
                    ? 'text-rose-400 bg-rose-950/55 border border-rose-900/60'
                    : closestTrain.urgency === 'warning'
                      ? 'text-amber-400 bg-amber-950/40 border border-amber-900/40'
                      : 'text-emerald-400 bg-emerald-950/40 border border-emerald-900/40'
                }`}
              >
                {closestTrain.urgency === 'critical' ? (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                    <span>CRITICAL RISK LIMIT</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>SECURE HEADWAY</span>
                  </>
                )}
              </span>
            </div>
          </div>
        ) : (
          <div className="text-slate-500 flex flex-col items-center justify-center py-6 flex-1 bg-slate-900/20 rounded-xl border border-dashed border-slate-800">
            <ShieldCheck className="w-10 h-10 text-emerald-500 mb-2" />
            <span className="font-extrabold text-slate-300">ALL SECTORS SECURE</span>
            <span className="text-[10px] text-slate-600 mt-1 uppercase tracking-wider">No active proximity incursions</span>
          </div>
        )}
      </div>
    </div>
  );
};
