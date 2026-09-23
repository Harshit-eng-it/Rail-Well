import React from 'react';
import { 
  LayoutDashboard, 
  CalendarDays, 
  PlusCircle, 
  FileText, 
  Settings,
  ShieldCheck,
  Zap,
  Layers,
  Info,
  ClipboardCheck,
  Milestone
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onRequestBlock: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onRequestBlock
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'schedule-overview', label: 'Schedule Overview', icon: CalendarDays },
    { id: 'gantt-chart', label: 'Gantt Chart', icon: Layers },
    { id: 'maintenance-history', label: 'Maintenance History', icon: ClipboardCheck },
    { id: 'production-roadmap', label: 'Production Roadmap', icon: Milestone },
    { id: 'request-block', label: 'Request Block', icon: PlusCircle, isAction: true },
    { id: 'audit-logs', label: 'Audit Logs', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleMenuClick = (item: typeof menuItems[0]) => {
    if (item.isAction) {
      onRequestBlock();
    } else {
      setActiveTab(item.id);
    }
  };

  return (
    <aside 
      id="minimal-navigation-sidebar" 
      className="w-56 lg:w-60 bg-[#ffffff] border-r border-[#DCE1DB] flex flex-col justify-between shrink-0 select-none shadow-xs"
    >
      {/* Menu List */}
      <div className="p-3 space-y-4">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1 mb-1">
            Menu
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleMenuClick(item)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition text-left ${
                    isActive
                      ? 'bg-[#206960]/10 text-[#206960] font-bold border border-[#206960]/20 shadow-2xs'
                      : item.id === 'request-block'
                        ? 'text-slate-700 hover:bg-[#206960]/5 hover:text-[#206960]'
                        : 'text-slate-600 hover:text-[#0f172a] hover:bg-[#f8fafc]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#206960]' : 'text-slate-400 group-hover:text-slate-600'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* AI System Badge Card */}
        <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#DCE1DB] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#0f172a] flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#741552]" />
              AI Headway Engine
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#741552]/10 text-[#741552] font-bold">
              v4.8
            </span>
          </div>
          <p className="text-[11px] text-slate-500 leading-snug">
            Automated conflict-free scheduling engine active across all trunk corridors.
          </p>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-[#DCE1DB] bg-[#f8fafc]/60">
        <div className="flex items-center gap-2 text-slate-500 text-[11px]">
          <ShieldCheck className="w-4 h-4 text-[#206960] shrink-0" />
          <div className="truncate">
            <div className="font-semibold text-slate-700 text-[11px] leading-tight truncate">
              COA Certified
            </div>
            <div className="text-[10px] text-slate-400">Indian Railways CRIS</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
