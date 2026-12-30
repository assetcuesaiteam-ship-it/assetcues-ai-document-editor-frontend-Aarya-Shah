import React from 'react';
import {
  Plus,
  Sparkles,
  Home,
  FolderOpen,
  History,
  Palette,
  BarChart3,
  PanelLeft,
  PlayCircle,
} from 'lucide-react';

export type RailTab = 'home' | 'docs' | 'versions' | 'brand' | 'stats';

interface IconRailProps {
  activeTab: RailTab;
  sidebarOpen: boolean;
  aiOpen: boolean;
  onSelectTab: (tab: RailTab) => void;
  onToggleSidebar: () => void;
  onToggleAi: () => void;
  onQuickUpload: () => void;
  onReplayIntro: () => void;
}

export const IconRail: React.FC<IconRailProps> = ({
  activeTab,
  sidebarOpen,
  aiOpen,
  onSelectTab,
  onToggleSidebar,
  onToggleAi,
  onQuickUpload,
  onReplayIntro,
}) => {
  const navItems: Array<{ id: RailTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Home', icon: <Home className="w-[18px] h-[18px]" /> },
    { id: 'docs', label: 'Docs', icon: <FolderOpen className="w-[18px] h-[18px]" /> },
    { id: 'versions', label: 'Versions', icon: <History className="w-[18px] h-[18px]" /> },
    { id: 'brand', label: 'Brand', icon: <Palette className="w-[18px] h-[18px]" /> },
    { id: 'stats', label: 'Stats', icon: <BarChart3 className="w-[18px] h-[18px]" /> },
  ];

  return (
    <aside className="w-[68px] shrink-0 h-full flex flex-col items-center py-3 select-none z-20">
      {/* Sidebar toggle */}
      <button
        onClick={onToggleSidebar}
        title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white/70 transition-colors mb-3"
      >
        <PanelLeft className="w-[18px] h-[18px]" />
      </button>

      {/* Gradient + Create button */}
      <button
        onClick={onQuickUpload}
        title="Upload new .docx document"
        className="group flex flex-col items-center gap-1 mb-3"
      >
        <div className="w-10 h-10 rounded-full ai-pill-glow text-white flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 active:scale-95 transition-transform">
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </div>
        <span className="text-[10px] font-semibold text-violet-700">Upload</span>
      </button>

      {/* AssetCues AI Drawer Toggle */}
      <button
        onClick={onToggleAi}
        title="Toggle AssetCues AI Studio"
        className="group flex flex-col items-center gap-1 mb-4"
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            aiOpen
              ? 'bg-violet-100 text-violet-700 ring-2 ring-violet-300 shadow-sm'
              : 'bg-white/80 text-violet-600 hover:bg-violet-50 border border-violet-200/70'
          }`}
        >
          <Sparkles className="w-[19px] h-[19px]" />
        </div>
        <span className="text-[10px] font-semibold text-slate-700 leading-none">AI</span>
      </button>

      {/* Navigation tabs */}
      <nav className="flex-1 flex flex-col items-center gap-2 w-full px-1.5">
        {navItems.map((item) => {
          const active = sidebarOpen && activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              title={item.label}
              className={`w-full py-2 rounded-xl flex flex-col items-center gap-1 transition-all ${
                active
                  ? 'bg-violet-100/90 text-violet-700 shadow-sm'
                  : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Replay Intro Video button */}
      <button
        onClick={onReplayIntro}
        title="Replay AssetCues intro video"
        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-violet-700 hover:bg-violet-50 transition-colors mb-1.5"
      >
        <PlayCircle className="w-[18px] h-[18px]" />
      </button>

      {/* Bottom user avatar */}
      <div
        title="AssetCues Studio Workspace"
        className="w-9 h-9 rounded-full bg-emerald-700 text-white text-sm font-bold flex items-center justify-center shadow-sm mt-2"
      >
        A
      </div>
    </aside>
  );
};
