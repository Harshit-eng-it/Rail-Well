import React from 'react';
import { Truck, AlertTriangle, BatteryCharging, CheckCircle2, Navigation } from 'lucide-react';
import { motion } from 'motion/react';

export interface EquipmentItem {
  id: string;
  name: string;
  type: 'Tamping Machine' | 'Tower Wagon' | 'Ballast Regulator' | 'Rail Grinder';
  code: string;
  location: string;
  status: 'READY' | 'ACTIVE' | 'MAINTENANCE';
  fuelLevel: number; // 0-100%
  batteryLevel: number; // 0-100%
  operator: string;
}

const INITIAL_EQUIPMENT: EquipmentItem[] = [
  {
    id: 'eq-1',
    name: 'Plasser Tamping Machine',
    type: 'Tamping Machine',
    code: 'TM-412',
    location: 'NDLS-GZB',
    status: 'ACTIVE',
    fuelLevel: 78,
    batteryLevel: 92,
    operator: 'S. K. Yadav'
  },
  {
    id: 'eq-2',
    name: 'OHE Tower Wagon',
    type: 'Tower Wagon',
    code: 'TW-084',
    location: 'GZB-ALJN',
    status: 'READY',
    fuelLevel: 85,
    batteryLevel: 98,
    operator: 'Ramesh Sharma'
  },
  {
    id: 'eq-3',
    name: 'Kershaw Ballast Regulator',
    type: 'Ballast Regulator',
    code: 'BR-903',
    location: 'MUT-SRE',
    status: 'READY',
    fuelLevel: 42,
    batteryLevel: 80,
    operator: 'Arjun Singh'
  },
  {
    id: 'eq-4',
    name: 'Harsco Rail Grinding Machine',
    type: 'Rail Grinder',
    code: 'RG-511',
    location: 'NDLS-MUT',
    status: 'MAINTENANCE',
    fuelLevel: 15,
    batteryLevel: 35,
    operator: 'Amit Verma'
  }
];

interface EquipmentStatusWidgetProps {
  isDark: boolean;
  onLocateEquipment?: (location: string) => void;
}

export const EquipmentStatusWidget: React.FC<EquipmentStatusWidgetProps> = ({
  isDark,
  onLocateEquipment
}) => {
  return (
    <div 
      id="equipment-status-widget-container"
      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs"
    >
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#206960]" />
            Maintenance Equipment & Fleet Registry
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational status, live telemetry, and energy diagnostics of track machinery
          </p>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#206960]/10 text-[#206960] font-bold">
          4 Machines Online
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {INITIAL_EQUIPMENT.map((item) => {
          const statusColors = {
            READY: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800', label: 'READY' },
            ACTIVE: { bg: 'bg-[#206960]/10 text-[#206960] border-[#206960]/20', label: 'ACTIVE' },
            MAINTENANCE: { bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-800', label: 'MAINTENANCE' }
          };

          const activeStatus = statusColors[item.status];

          return (
            <motion.div
              key={item.id}
              whileHover={{ y: -2 }}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col justify-between space-y-3"
            >
              {/* Header: Name and status badge */}
              <div>
                <div className="flex items-start justify-between gap-1">
                  <div className="truncate">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.type}</div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate mt-0.5">
                      {item.name}
                    </h4>
                  </div>
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${activeStatus.bg}`}>
                    {activeStatus.label}
                  </span>
                </div>

                <div className="mt-2 text-xs font-mono flex items-center gap-1.5 bg-white dark:bg-slate-950/40 px-2 py-1 rounded border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400">ID:</span>
                  <span className="text-slate-700 dark:text-slate-300 font-bold">{item.code}</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-400">Loc:</span>
                  <span className="text-slate-700 dark:text-slate-300 font-bold truncate">{item.location}</span>
                </div>
              </div>

              {/* Energy diagnostics (fuel & battery) */}
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[10px] font-medium text-slate-500 mb-0.5">
                    <span>Fuel Level</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{item.fuelLevel}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${item.fuelLevel < 20 ? 'bg-rose-500' : item.fuelLevel < 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${item.fuelLevel}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[10px] font-medium text-slate-500 mb-0.5">
                    <span className="flex items-center gap-1">
                      <BatteryCharging className="w-2.5 h-2.5 text-blue-500" />
                      Battery Diagnostics
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{item.batteryLevel}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${item.batteryLevel}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action area */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                <span className="truncate">Op: {item.operator}</span>
                
                {onLocateEquipment && (
                  <button
                    onClick={() => onLocateEquipment(item.location)}
                    className="flex items-center gap-1 text-[#206960] hover:text-[#174d46] font-bold transition"
                    title="Focus map on machinery corridor"
                  >
                    <Navigation className="w-2.5 h-2.5 rotate-45 text-[#206960]" />
                    <span>Locate</span>
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
