import React, { useState, useRef, useEffect } from 'react';
import { 
  Palette, 
  Check, 
  RotateCcw, 
  SlidersHorizontal,
  X,
  Sparkles,
  Sun,
  Moon,
  Monitor,
  Eye,
  Layers,
  Grid
} from 'lucide-react';

export interface BackgroundConfig {
  id: string;
  name: string;
  bgColor: string;
  isDark?: boolean;
  pattern: 'none' | 'dots' | 'grid' | 'stripes' | 'blueprint' | 'mesh' | 'rail-ties' | 'circuit';
  cardBg?: string;
  borderColor?: string;
  accentTheme?: 'emerald' | 'amber' | 'cyan' | 'purple' | 'rose';
  contrastMode?: 'standard' | 'soft' | 'high-contrast';
  textureOpacity?: number; // 0.05 to 0.3
  category?: 'ergonomic' | 'livery' | 'tactical';
}

export const PRESET_BACKGROUNDS: Array<{
  id: string;
  name: string;
  color: string;
  desc: string;
  isDark?: boolean;
  pattern?: BackgroundConfig['pattern'];
  accent?: BackgroundConfig['accentTheme'];
  category?: 'ergonomic' | 'livery' | 'tactical';
}> = [
  { 
    id: 'default', 
    name: 'Soft Peach Theme', 
    color: '#EDE8EB', 
    desc: 'Premium soft eye-safe operational neutral',
    accent: 'purple',
    category: 'ergonomic'
  },
  { 
    id: 'cool-porcelain', 
    name: 'Cool Porcelain', 
    color: '#f1f5f9', 
    desc: 'Crisp cool slate for high-clarity daylight',
    accent: 'cyan',
    category: 'ergonomic'
  },
  { 
    id: 'warm-pearl', 
    name: 'Warm Pearl (Anti-Fatigue)', 
    color: '#fcfbf7', 
    desc: 'Anti-fatigue warm tint for shift comfort',
    accent: 'amber',
    category: 'ergonomic'
  },
  { 
    id: 'night-ops', 
    name: 'Night Ops (Dark Shift)', 
    color: '#0f172a', 
    desc: 'Low-light tactical night dispatch deck',
    isDark: true,
    accent: 'emerald',
    category: 'tactical'
  },
  { 
    id: 'midnight-navy', 
    name: 'Midnight Radar Deck', 
    color: '#0a1128', 
    desc: 'Deep railway dark radar console',
    isDark: true,
    accent: 'cyan',
    category: 'tactical'
  },
  { 
    id: 'pure-white', 
    name: 'Pure High-Contrast', 
    color: '#ffffff', 
    desc: 'Maximized contrast pure white canvas',
    accent: 'emerald',
    category: 'ergonomic'
  }
];

interface BackgroundSelectorProps {
  currentConfig: BackgroundConfig;
  onUpdateConfig: (config: Partial<BackgroundConfig>) => void;
  onReset: () => void;
}

export const BackgroundSelector: React.FC<BackgroundSelectorProps> = ({
  currentConfig,
  onUpdateConfig,
  onReset
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        id="btn-open-background-selector"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-2xs transition cursor-pointer"
        title="Customize UI Background & Themes"
      >
        <Palette className="w-3.5 h-3.5 text-[#206960]" />
        <span className="hidden sm:inline">UI Themes</span>
        <span 
          className="w-2.5 h-2.5 rounded-full border border-slate-400"
          style={{ backgroundColor: currentConfig.bgColor }}
        />
      </button>

      {/* Popover Customization Panel */}
      {isOpen && (
        <div 
          id="popover-background-customizer"
          className="absolute right-0 mt-2 w-80 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-50 text-xs space-y-4 animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#206960]" />
              <span className="font-extrabold text-sm text-[#0f172a] dark:text-white">
                Select UI Theme
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Preset Grid */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Available Themes
            </div>

            <div className="grid grid-cols-1 gap-1.5 max-h-60 overflow-y-auto pr-0.5">
              {PRESET_BACKGROUNDS.map((preset) => {
                const isSelected = currentConfig.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    id={`btn-preset-bg-${preset.id}`}
                    type="button"
                    onClick={() => {
                      onUpdateConfig({
                        id: preset.id,
                        name: preset.name,
                        bgColor: preset.color,
                        isDark: preset.isDark || false,
                        accentTheme: preset.accent || currentConfig.accentTheme
                      });
                    }}
                    className={`p-2.5 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-[#206960] ring-2 ring-[#206960]/20 bg-slate-50 dark:bg-slate-800 shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-950'
                    }`}
                  >
                    <span 
                      className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0 shadow-2xs flex items-center justify-center"
                      style={{ backgroundColor: preset.color }}
                    >
                      {isSelected && <Check className={`w-3 h-3 ${preset.isDark ? 'text-white' : 'text-[#206960]'}`} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[11px] text-slate-800 dark:text-slate-100 flex items-center justify-between">
                        <span>{preset.name}</span>
                        <span className={`text-[8px] font-bold px-1 rounded ${
                          preset.isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {preset.isDark ? 'DARK' : 'DAY'}
                        </span>
                      </div>
                      <div className="text-[9px] text-slate-400 mt-0.5">
                        {preset.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clean Texture Toggle option */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="font-bold text-slate-500 text-[10px] uppercase">Grid Texture overlay</span>
            <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-md">
              <button
                type="button"
                onClick={() => onUpdateConfig({ pattern: 'none' })}
                className={`px-2 py-0.5 rounded text-[9px] font-bold transition cursor-pointer ${
                  currentConfig.pattern === 'none' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-400'
                }`}
              >
                Off
              </button>
              <button
                type="button"
                onClick={() => onUpdateConfig({ pattern: 'grid' })}
                className={`px-2 py-0.5 rounded text-[9px] font-bold transition cursor-pointer ${
                  currentConfig.pattern === 'grid' ? 'bg-[#206960] text-white shadow-2xs' : 'text-slate-400'
                }`}
              >
                On
              </button>
            </div>
          </div>

          {/* Reset Defaults */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px]">
            <button
              id="btn-reset-background-theme"
              type="button"
              onClick={() => {
                onReset();
                setIsOpen(false);
              }}
              className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to default</span>
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-2.5 py-1 bg-[#206960] text-white rounded-lg font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
