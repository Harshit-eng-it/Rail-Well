import React, { useState } from 'react';
import { 
  CloudSun, 
  CloudRain, 
  Wind, 
  Eye, 
  Thermometer, 
  AlertTriangle, 
  CheckCircle2, 
  CloudFog, 
  Sun,
  ShieldAlert,
  ChevronRight,
  Droplets
} from 'lucide-react';

interface StationWeather {
  code: string;
  name: string;
  tempC: number;
  condition: 'Clear' | 'Scattered Clouds' | 'Dense Fog' | 'Moderate Rain' | 'High Winds';
  humidity: number;
  windKmh: number;
  visibilityMeters: number;
  maintenanceImpact: 'SAFE' | 'CAUTION' | 'RESTRICTED';
  advisory: string;
}

const STATION_WEATHER_DATA: StationWeather[] = [
  {
    code: 'NDLS',
    name: 'New Delhi',
    tempC: 28,
    condition: 'Clear',
    humidity: 48,
    windKmh: 12,
    visibilityMeters: 4000,
    maintenanceImpact: 'SAFE',
    advisory: 'Optimal weather. P-Way track tamping and OHE inspection windows approved.'
  },
  {
    code: 'GZB',
    name: 'Ghaziabad Jn',
    tempC: 27,
    condition: 'Scattered Clouds',
    humidity: 55,
    windKmh: 14,
    visibilityMeters: 3200,
    maintenanceImpact: 'SAFE',
    advisory: 'Clear corridor. Standard headway margins of 15 mins applied.'
  },
  {
    code: 'ALJN',
    name: 'Aligarh Jn',
    tempC: 24,
    condition: 'Dense Fog',
    humidity: 89,
    windKmh: 8,
    visibilityMeters: 350,
    maintenanceImpact: 'CAUTION',
    advisory: 'Fog advisory: Visibility < 400m. Speed restricted to 60 km/h; extend block clearance buffers by 12 mins.'
  },
  {
    code: 'TDL',
    name: 'Tundla Jn',
    tempC: 26,
    condition: 'High Winds',
    humidity: 52,
    windKmh: 34,
    visibilityMeters: 2800,
    maintenanceImpact: 'CAUTION',
    advisory: 'Crosswinds at 34 km/h: Inspect OHE catenary oscillation before high-tower maintenance.'
  },
  {
    code: 'CNB',
    name: 'Kanpur Central',
    tempC: 29,
    condition: 'Clear',
    humidity: 46,
    windKmh: 10,
    visibilityMeters: 5000,
    maintenanceImpact: 'SAFE',
    advisory: 'Yard and mainline conditions prime for relay interlocking tests.'
  },
  {
    code: 'PRYJ',
    name: 'Prayagraj Jn',
    tempC: 23,
    condition: 'Moderate Rain',
    humidity: 92,
    windKmh: 19,
    visibilityMeters: 1400,
    maintenanceImpact: 'RESTRICTED',
    advisory: 'Wet rail surface: Track welding and ballast screening paused until precipitation clears.'
  }
];

interface WeatherForecastWidgetProps {
  isDark?: boolean;
  onStationSelect?: (stationCode: string) => void;
}

export const WeatherForecastWidget: React.FC<WeatherForecastWidgetProps> = ({
  isDark = false,
  onStationSelect
}) => {
  const [selectedStationCode, setSelectedStationCode] = useState<string>('NDLS');

  const currentStation = STATION_WEATHER_DATA.find((s) => s.code === selectedStationCode) || STATION_WEATHER_DATA[0];

  const handleSelect = (code: string) => {
    setSelectedStationCode(code);
    if (onStationSelect) {
      onStationSelect(code);
    }
  };

  const getWeatherIcon = (cond: StationWeather['condition']) => {
    switch (cond) {
      case 'Clear':
        return <Sun className="w-5 h-5 text-amber-500" />;
      case 'Scattered Clouds':
        return <CloudSun className="w-5 h-5 text-sky-500" />;
      case 'Dense Fog':
        return <CloudFog className="w-5 h-5 text-slate-400" />;
      case 'Moderate Rain':
        return <CloudRain className="w-5 h-5 text-blue-500" />;
      case 'High Winds':
        return <Wind className="w-5 h-5 text-indigo-500" />;
      default:
        return <Sun className="w-5 h-5 text-amber-500" />;
    }
  };

  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#DCE1DB]';
  const textPrimary = isDark ? 'text-slate-100' : 'text-[#0f172a]';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div 
      id="widget-station-weather-forecast" 
      className={`${cardBg} rounded-xl border p-4 sm:p-5 shadow-xs transition-all`}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
            <CloudSun className="w-4 h-4" />
          </div>
          <div>
            <h3 className={`text-sm font-bold ${textPrimary} tracking-tight flex items-center gap-2`}>
              Station Weather Telemetry
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold border border-sky-500/20">
                Live Sensor Sync
              </span>
            </h3>
            <p className={`text-xs ${textSecondary}`}>
              Atmospheric conditions & operational impact across trunk corridor stations
            </p>
          </div>
        </div>

        {/* Selected station badge */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
          <span>{currentStation.name}</span>
          <span className="text-slate-400">({currentStation.code})</span>
        </div>
      </div>

      {/* Station Selector Pills */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {STATION_WEATHER_DATA.map((stn) => {
          const isSelected = stn.code === selectedStationCode;
          return (
            <button
              key={stn.code}
              id={`btn-weather-stn-${stn.code.toLowerCase()}`}
              type="button"
              onClick={() => handleSelect(stn.code)}
              className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-[#0f172a] text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <span>{stn.code}</span>
              <span className={`w-1.5 h-1.5 rounded-full ${
                stn.maintenanceImpact === 'SAFE'
                  ? 'bg-[#206960]'
                  : stn.maintenanceImpact === 'CAUTION'
                  ? 'bg-amber-500'
                  : 'bg-[#dc2626]'
              }`} />
            </button>
          );
        })}
      </div>

      {/* Selected Station Metrics Card */}
      <div className="mt-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        
        {/* Left: Core Weather Reading (5 cols) */}
        <div className="md:col-span-5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 shadow-2xs border border-slate-200/60 dark:border-slate-700/60">
              {getWeatherIcon(currentStation.condition)}
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black font-mono text-[#0f172a] dark:text-slate-100">
                  {currentStation.tempC}°C
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {currentStation.condition}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5 font-mono">
                <span className="flex items-center gap-1">
                  <Wind className="w-3 h-3 text-slate-400" />
                  {currentStation.windKmh} km/h
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3 text-slate-400" />
                  {currentStation.visibilityMeters}m
                </span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase ${
              currentStation.maintenanceImpact === 'SAFE'
                ? 'bg-[#206960]/15 text-[#206960] border border-[#206960]/30'
                : currentStation.maintenanceImpact === 'CAUTION'
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                : 'bg-[#dc2626]/15 text-[#dc2626] border border-[#dc2626]/30'
            }`}>
              {currentStation.maintenanceImpact}
            </span>
          </div>
        </div>

        {/* Right: Operational Maintenance Advisory (7 cols) */}
        <div className="md:col-span-7 p-3 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 text-xs">
          <div className="flex items-start gap-2">
            {currentStation.maintenanceImpact === 'SAFE' ? (
              <CheckCircle2 className="w-4 h-4 text-[#206960] shrink-0 mt-0.5" />
            ) : currentStation.maintenanceImpact === 'CAUTION' ? (
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-[#dc2626] shrink-0 mt-0.5" />
            )}
            <div>
              <span className="font-bold text-[#0f172a] dark:text-slate-200 text-[11px] uppercase tracking-wider block">
                Track & Possession Advisory:
              </span>
              <p className="text-slate-600 dark:text-slate-300 text-xs mt-0.5 leading-relaxed">
                {currentStation.advisory}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
