import React, { useMemo, useRef, useState } from 'react';
import {
  FileText,
  UploadCloud,
  Trash2,
  Star,
  Sparkles,
  RotateCcw,
  X,
  CheckCircle2,
  Layers,
  Table2,
  Cpu,
} from 'lucide-react';
import { ManagedDocument } from '../types/document';
import { AssetCuesLogo } from './AssetCuesLogo';
import { RailTab } from './IconRail';

interface SidebarProps {
  activeTab: RailTab;
  documents: ManagedDocument[];
  activeDoc: ManagedDocument | null;
  totalInputTokens: number;
  totalOutputTokens: number;
  onSelectDoc: (id: string) => void;
  onUploadDoc: (file: File) => void;
  onReplaceDoc: (file: File) => void;
  onRemoveDoc: (id: string) => void;
  onRestoreVersion: (idx: number) => void;
  onQuickAction: (instruction: string) => void;
}

const THUMB_COLORS = [
  'bg-gradient-to-br from-cyan-400 to-blue-600',
  'bg-gradient-to-br from-violet-500 to-fuchsia-600',
  'bg-gradient-to-br from-emerald-400 to-teal-600',
  'bg-gradient-to-br from-orange-400 to-rose-500',
  'bg-gradient-to-br from-indigo-400 to-blue-700',
];

const BRAND_PRESETS = [
  {
    name: 'AssetCues Teal Executive',
    desc: 'Deep teal bold headings, clean Calibri body, crisp spacing.',
    swatch: 'from-[#053E43] via-[#00A9B5] to-[#2563EB]',
    prompt: 'Make all headings bold, deep teal (#053E43), 18pt, and set body paragraphs to Calibri 11pt with 1.15 line spacing',
  },
  {
    name: 'Canva Modern Violet',
    desc: 'Vibrant violet titles, crisp dark slate body, airy padding.',
    swatch: 'from-[#7D2AE8] via-[#4F46E5] to-[#00C4CC]',
    prompt: 'Make all headings bold royal violet (#6D28D9), 18pt, and align body paragraphs cleanly',
  },
  {
    name: 'Boardroom Navy Report',
    desc: 'Classic navy headings, justified formal prose, Georgia serif.',
    swatch: 'from-[#0F172A] via-[#1E3A8A] to-[#3B82F6]',
    prompt: 'Change all headings to bold navy blue (#1E3A8A) and justify all body paragraphs with Georgia font',
  },
  {
    name: 'Polish & Proofread All',
    desc: 'Fix grammar, spelling, clarity, and tighten awkward phrasing.',
    swatch: 'from-[#F05A28] via-[#E8433E] to-[#9A3180]',
    prompt: 'Fix all grammatical mistakes, spelling errors, and improve readability across the entire document',
  },
];

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  documents,
  activeDoc,
  totalInputTokens,
  totalOutputTokens,
  onSelectDoc,
  onUploadDoc,
  onRemoveDoc,
  onRestoreVersion,
  onQuickAction,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({});
  const [showTip, setShowTip] = useState(true);

  const toggleStar = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setStarredIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const docStats = useMemo(() => {
    if (!activeDoc) return { words: 0, headings: 0, tables: 0, blocks: 0 };
    const blocks = activeDoc.currentBlocks;
    let words = 0;
    let headings = 0;
    let tables = 0;
    for (const b of blocks) {
      if (b.type === 'heading') headings++;
      if (b.type === 'table') {
        tables++;
        if (b.headers) words += b.headers.join(' ').split(/\s+/).filter(Boolean).length;
        if (b.rows) {
          for (const r of b.rows) words += r.join(' ').split(/\s+/).filter(Boolean).length;
        }
      } else if (b.type === 'list' && b.items) {
        words += b.items.join(' ').split(/\s+/).filter(Boolean).length;
      } else if (b.text) {
        words += b.text.split(/\s+/).filter(Boolean).length;
      }
    }
    return { words, headings, tables, blocks: blocks.length };
  }, [activeDoc]);

  const sortedDocs = useMemo(() => {
    return [...documents].sort((a, b) => Number(Boolean(starredIds[b.id])) - Number(Boolean(starredIds[a.id])));
  }, [documents, starredIds]);

  return (
    <aside className="w-[258px] shrink-0 h-full flex flex-col px-3 py-3 select-none">
      {/* Highlighted AssetCues Wordmark */}
      <div className="px-1.5 pt-0.5 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AssetCuesLogo compact />
          <div className="flex flex-col leading-none">
            <span className="text-[20px] font-extrabold tracking-tight bg-gradient-to-r from-[#053E43] via-[#2563EB] to-[#7D2AE8] bg-clip-text text-transparent">
              AssetCues
            </span>
            <span className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-teal-700/80 mt-0.5">
              AI Doc Studio
            </span>
          </div>
        </div>
      </div>

      {/* Elevated White Pill Upload Button */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".docx"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUploadDoc(f);
          e.target.value = '';
        }}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="w-full mb-4 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 rounded-2xl py-2.5 px-4 flex items-center justify-center gap-2 text-[13px] font-semibold shadow-sm hover:shadow transition-all"
      >
        <UploadCloud className="w-4 h-4 text-violet-600" />
        Upload .docx File
      </button>

      {/* Scrollable Body by Active Rail Tab */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-0.5">
        {(activeTab === 'home' || activeTab === 'docs') && (
          <>
            {/* Soft Dashed Canva Tip Box */}
            {showTip && (
              <div className="relative rounded-2xl border border-dashed border-slate-300/90 bg-white/60 px-3.5 py-3 text-center">
                <button
                  onClick={() => setShowTip(false)}
                  aria-label="Dismiss tip"
                  className="absolute top-2 right-2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <p className="text-[12px] font-bold text-slate-800 mb-0.5">Star docs & edit fast</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Select a document below or use the floating toolbar & AI assistant to format live.
                </p>
              </div>
            )}

            {/* Recent Documents */}
            <div className="pt-1">
              <div className="flex items-center justify-between px-1.5 mb-2">
                <span className="text-[11.5px] font-bold text-slate-600">Recent documents</span>
                <span className="text-[10.5px] font-semibold text-slate-400 tabular-nums">
                  {documents.length}
                </span>
              </div>

              {sortedDocs.length === 0 ? (
                <div className="rounded-2xl bg-white/60 border border-slate-200/70 p-4 text-center">
                  <FileText className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                  <p className="text-[11.5px] font-medium text-slate-500">No documents yet</p>
                  <p className="text-[10.5px] text-slate-400 mt-0.5">Upload a .docx file to begin</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {sortedDocs.map((doc, i) => {
                    const isActive = activeDoc?.id === doc.id;
                    const isStarred = Boolean(starredIds[doc.id]);
                    const thumbClass = THUMB_COLORS[i % THUMB_COLORS.length];
                    return (
                      <div
                        key={doc.id}
                        onClick={() => onSelectDoc(doc.id)}
                        className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-xl cursor-pointer transition-all ${
                          isActive
                            ? 'bg-violet-100/95 text-violet-900 shadow-sm ring-1 ring-violet-200/80'
                            : 'hover:bg-white/75 text-slate-700'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white text-[11px] font-bold shadow-sm ${thumbClass}`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={`text-[12.5px] truncate ${isActive ? 'font-bold' : 'font-medium'}`}>
                            {doc.name}
                          </p>
                          <p className="text-[10px] text-slate-400 tabular-nums">
                            {formatSize(doc.sizeBytes)} · v{doc.versions.length > 0 ? doc.versions[doc.activeVersionIndex]?.versionNumber ?? 0 : 0}
                          </p>
                        </div>
                        <button
                          onClick={(e) => toggleStar(doc.id, e)}
                          title={isStarred ? 'Unstar' : 'Star'}
                          className={`p-1 rounded-md transition-opacity ${
                            isStarred
                              ? 'text-amber-500 opacity-100'
                              : 'text-slate-300 opacity-0 group-hover:opacity-100 hover:text-amber-500'
                          }`}
                        >
                          <Star className="w-3.5 h-3.5" fill={isStarred ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'versions' && (
          <div className="space-y-2">
            <div className="px-1.5">
              <p className="text-[12px] font-bold text-slate-800">Version History</p>
              <p className="text-[10.5px] text-slate-500">Restore any earlier snapshot in one click.</p>
            </div>
            {!activeDoc || activeDoc.versions.length === 0 ? (
              <div className="rounded-2xl bg-white/60 border border-slate-200/70 p-4 text-center text-[11.5px] text-slate-500">
                Upload a document to track versions.
              </div>
            ) : (
              activeDoc.versions.map((v, idx) => {
                const isCurrent = idx === activeDoc.activeVersionIndex;
                return (
                  <div
                    key={v.id}
                    className={`rounded-2xl p-3 border transition-all ${
                      isCurrent
                        ? 'bg-violet-50 border-violet-200 shadow-sm'
                        : 'bg-white/75 border-slate-200/80 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-bold text-slate-800 flex items-center gap-1.5">
                        {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-violet-600" />}
                        {v.label}
                      </span>
                      <span className="text-[10px] text-slate-400 tabular-nums">{v.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{v.summary}</p>
                    {!isCurrent && (
                      <button
                        onClick={() => onRestoreVersion(idx)}
                        className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-violet-700 hover:underline"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Restore this version
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'brand' && (
          <div className="space-y-2.5">
            <div className="px-1.5">
              <p className="text-[12px] font-bold text-slate-800">AssetCues Style Kits</p>
              <p className="text-[10.5px] text-slate-500">Apply full-document themes via Gemini.</p>
            </div>
            {BRAND_PRESETS.map((preset) => (
              <button
                key={preset.name}
                disabled={!activeDoc}
                onClick={() => onQuickAction(preset.prompt)}
                className="w-full text-left rounded-2xl bg-white/85 hover:bg-white border border-slate-200/80 p-3 shadow-sm hover:shadow transition-all disabled:opacity-45 disabled:cursor-not-allowed group"
              >
                <div className={`h-2.5 w-full rounded-full bg-gradient-to-r ${preset.swatch} mb-2`} />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-bold text-slate-800 group-hover:text-violet-700">
                    {preset.name}
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                </div>
                <p className="text-[10.5px] text-slate-500 mt-0.5 leading-snug">{preset.desc}</p>
              </button>
            ))}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-2.5">
            <div className="px-1.5">
              <p className="text-[12px] font-bold text-slate-800">Document Insights</p>
              <p className="text-[10.5px] text-slate-500">Live structure & token usage.</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-white/90 border border-slate-200/80 p-3 shadow-sm">
                <FileText className="w-4 h-4 text-cyan-600 mb-1.5" />
                <p className="text-[18px] font-extrabold text-slate-900 tabular-nums leading-none">
                  {docStats.words.toLocaleString()}
                </p>
                <p className="text-[10.5px] font-medium text-slate-500 mt-1">Words</p>
              </div>
              <div className="rounded-2xl bg-white/90 border border-slate-200/80 p-3 shadow-sm">
                <Layers className="w-4 h-4 text-violet-600 mb-1.5" />
                <p className="text-[18px] font-extrabold text-slate-900 tabular-nums leading-none">
                  {docStats.blocks}
                </p>
                <p className="text-[10.5px] font-medium text-slate-500 mt-1">Blocks</p>
              </div>
              <div className="rounded-2xl bg-white/90 border border-slate-200/80 p-3 shadow-sm">
                <Table2 className="w-4 h-4 text-blue-600 mb-1.5" />
                <p className="text-[18px] font-extrabold text-slate-900 tabular-nums leading-none">
                  {docStats.tables}
                </p>
                <p className="text-[10.5px] font-medium text-slate-500 mt-1">Tables</p>
              </div>
              <div className="rounded-2xl bg-white/90 border border-slate-200/80 p-3 shadow-sm">
                <Cpu className="w-4 h-4 text-emerald-600 mb-1.5" />
                <p className="text-[18px] font-extrabold text-slate-900 tabular-nums leading-none">
                  {(totalInputTokens + totalOutputTokens).toLocaleString()}
                </p>
                <p className="text-[10.5px] font-medium text-slate-500 mt-1">Tokens</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Trash / Remove active doc action (matches Canva bottom rail) */}
      <div className="pt-2 border-t border-slate-200/60 mt-2">
        <button
          disabled={!activeDoc}
          onClick={() => activeDoc && onRemoveDoc(activeDoc.id)}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Delete active document
        </button>
      </div>
    </aside>
  );
};
