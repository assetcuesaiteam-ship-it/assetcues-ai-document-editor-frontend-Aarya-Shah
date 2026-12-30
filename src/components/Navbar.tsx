import React from 'react';
import {
  Download,
  PanelLeft,
  PanelRight,
  Save,
  UserCircle2,
  AlertCircle,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  Sparkles,
} from 'lucide-react';
import { AssetCuesLogo } from './AssetCuesLogo';
import { ManagedDocument } from '../types/document';

interface NavbarProps {
  activeDoc: ManagedDocument | null;
  hasUnsavedChanges: boolean;
  backendOnline: boolean;
  geminiConfigured: boolean;
  focusMode: boolean;
  darkCanvas: boolean;
  onToggleFocus: () => void;
  onToggleDarkCanvas: () => void;
  onSave: () => void;
  onDownload: () => void;
  onToggleLeft: () => void;
  onToggleRight: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeDoc,
  hasUnsavedChanges,
  backendOnline,
  geminiConfigured,
  focusMode,
  darkCanvas,
  onToggleFocus,
  onToggleDarkCanvas,
  onSave,
  onDownload,
  onToggleLeft,
  onToggleRight,
}) => {
  return (
    <header className="shrink-0 z-20">
      {/* Razor-thin 3px brand ribbon echoing AssetCues official logo dot colors */}
      <div
        className="h-[3px] w-full"
        style={{
          background: 'linear-gradient(90deg, #F05A28 0%, #9A3180 35%, #2563EB 70%, #00A9B5 100%)',
        }}
      />

      <div className="h-16 bg-[#053E43] text-white border-b border-white/10 px-4 sm:px-5 flex items-center justify-between gap-3">
        {/* Left: Highlighted AssetCues Brand Label & Title */}
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            onClick={onToggleLeft}
            className="p-2 rounded-xl text-teal-100/85 hover:text-white hover:bg-white/10 transition-colors"
            title="Toggle document sidebar"
            aria-label="Toggle document sidebar"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          {/* Prominent highlighted AssetCues brand card */}
          <div className="bg-white rounded-xl px-3.5 py-1.5 flex items-center gap-2 shrink-0 shadow-md ring-1 ring-white/40">
            <AssetCuesLogo compact />
            <div className="leading-none">
              <span className="text-[18px] font-extrabold tracking-tight text-[#053E43]">
                Asset<span className="text-[#2563EB]">Cues</span>
              </span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-teal-700/80 mt-0.5">
                AI Document Studio
              </span>
            </div>
          </div>

          <div className="hidden lg:block h-7 w-px bg-white/15" />

          <div className="hidden sm:flex items-center gap-2.5 min-w-0">
            {activeDoc && (
              <div className="hidden lg:block leading-tight min-w-0">
                <div className="text-xs font-semibold text-white truncate max-w-[240px]">
                  {activeDoc.name}
                </div>
                <div className="text-[10px] text-teal-200/75 flex items-center gap-1 mt-0.5">
                  <Sparkles className="w-3 h-3" /> {activeDoc.status}
                </div>
              </div>
            )}

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border ${
                backendOnline
                  ? geminiConfigured
                    ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/40'
                    : 'bg-amber-500/20 text-amber-100 border-amber-400/40'
                  : 'bg-white/10 text-slate-200 border-white/15'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  backendOnline
                    ? geminiConfigured
                      ? 'bg-emerald-300 animate-status-pulse'
                      : 'bg-amber-300'
                    : 'bg-slate-400'
                }`}
              />
              {backendOnline ? (geminiConfigured ? 'Gemini Ready' : 'API Key Missing') : 'Backend Offline'}
            </span>

            {activeDoc?.pendingProposal && (
              <span className="hidden xl:inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-400/20 text-amber-100 border border-amber-300/40">
                <AlertCircle className="w-3.5 h-3.5" /> Pending Review
              </span>
            )}
          </div>
        </div>

        {/* Right: Actions & Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onToggleDarkCanvas}
            className="p-2 rounded-xl text-teal-100/85 hover:text-white hover:bg-white/10 transition-colors"
            title={darkCanvas ? 'Switch to light studio canvas' : 'Switch to dark focus canvas'}
          >
            {darkCanvas ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={onToggleFocus}
            className="hidden md:inline-flex p-2 rounded-xl text-teal-100/85 hover:text-white hover:bg-white/10 transition-colors"
            title={focusMode ? 'Exit focus mode' : 'Expand focus mode'}
          >
            {focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <div className="hidden sm:block h-6 w-px bg-white/15 mx-0.5" />

          <button
            onClick={onSave}
            disabled={!activeDoc}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-white/25 text-white bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{hasUnsavedChanges ? 'Save*' : 'Save'}</span>
          </button>

          <button
            onClick={onDownload}
            disabled={!activeDoc}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm disabled:opacity-40 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download .DOCX</span>
          </button>

          <button
            onClick={onToggleRight}
            className="p-2 rounded-xl text-teal-100/85 hover:text-white hover:bg-white/10 transition-colors"
            title="Toggle AI Copilot panel"
            aria-label="Toggle AI Copilot panel"
          >
            <PanelRight className="w-4 h-4" />
          </button>

          <div className="hidden lg:flex items-center gap-2 pl-2.5 border-l border-white/15">
            <UserCircle2 className="w-7 h-7 text-teal-200" />
            <div className="leading-tight">
              <div className="text-[11px] font-semibold text-white">Enterprise Admin</div>
              <div className="text-[10px] text-teal-100/70">AssetCues Cloud</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
