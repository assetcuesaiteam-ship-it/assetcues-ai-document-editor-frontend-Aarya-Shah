import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  FileText,
  GitCompare,
  Highlighter,
  List,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Plus,
  Redo2,
  Sparkles,
  Strikethrough,
  Sun,
  Table2,
  Languages,
  Undo2,
  UploadCloud,
  X,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  ListTree,
  Printer,
  Search,
  Pencil,
} from 'lucide-react';
import { renderAsync } from 'docx-preview';
import { DocumentBlock, ManagedDocument, PreviewMode, ProposedChangeSet, StyledRun } from '../types/document';
import { ChangeComparison } from './ChangeComparison';
import { AssetCuesLogo } from './AssetCuesLogo';

const HIGHLIGHT_BG: Record<string, string> = {
  yellow: '#FEF08A',
  green: '#BBF7D0',
  cyan: '#A5F3FC',
  pink: '#FBCFE8',
  red: '#FECACA',
  blue: '#BFDBFE',
  gray: '#E2E8F0',
};

const TEXT_SWATCHES = [
  { label: 'Slate', hex: '#0F172A' },
  { label: 'Teal', hex: '#053E43' },
  { label: 'Navy', hex: '#1E3A8A' },
  { label: 'Royal Blue', hex: '#2563EB' },
  { label: 'Violet', hex: '#7D2AE8' },
  { label: 'Magenta', hex: '#9A3180' },
  { label: 'Coral', hex: '#F05A28' },
  { label: 'Emerald', hex: '#059669' },
];

const HIGHLIGHT_SWATCHES = [
  { label: 'yellow', bg: '#FEF08A' },
  { label: 'green', bg: '#BBF7D0' },
  { label: 'cyan', bg: '#A5F3FC' },
  { label: 'pink', bg: '#FBCFE8' },
  { label: 'blue', bg: '#BFDBFE' },
];

const FONTS = ['Calibri', 'Arial', 'Georgia', 'Times New Roman', 'Inter'];

function runStyleToCss(r: StyledRun): React.CSSProperties {
  const deco: string[] = [];
  if (r.underline) deco.push('underline');
  if (r.strike) deco.push('line-through');
  return {
    fontWeight: r.bold ? 700 : 400,
    fontStyle: r.italic ? 'italic' : 'normal',
    textDecoration: deco.length ? deco.join(' ') : undefined,
    color: r.color || undefined,
    backgroundColor: r.highlight ? HIGHLIGHT_BG[r.highlight] : undefined,
    fontSize: r.size ? `${r.size}pt` : undefined,
    fontFamily: r.font || undefined,
  };
}

function blockStyleToCss(block: DocumentBlock): React.CSSProperties {
  const deco: string[] = [];
  if (block.isUnderline) deco.push('underline');
  if (block.isStrike) deco.push('line-through');
  return {
    textAlign: block.alignment || undefined,
    lineHeight: block.lineSpacing || undefined,
    color: block.fontColor || undefined,
    fontSize: block.fontSize ? `${block.fontSize}pt` : undefined,
    fontFamily: block.fontFamily || undefined,
    fontWeight: block.isBold ? 700 : undefined,
    fontStyle: block.isItalic ? 'italic' : undefined,
    textDecoration: deco.length ? deco.join(' ') : undefined,
  };
}

function renderRunsOrText(block: DocumentBlock) {
  if (block.runs && block.runs.length > 0) {
    return block.runs.map((r, i) => (
      <span key={i} style={runStyleToCss(r)}>
        {r.text}
      </span>
    ));
  }
  return block.text;
}

interface DocumentPreviewProps {
  activeDoc: ManagedDocument | null;
  previewMode: PreviewMode;
  darkCanvas: boolean;
  focusMode: boolean;
  aiOpen: boolean;
  backendOnline: boolean;
  geminiConfigured: boolean;
  totalInputTokens: number;
  totalOutputTokens: number;
  onChangePreviewMode: (mode: PreviewMode) => void;
  onToggleDarkCanvas: () => void;
  onToggleFocus: () => void;
  onToggleAi: () => void;
  onDownload: () => void;
  onQuickUpload: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onAcceptProposal: () => void;
  onRejectProposal: () => void;
  onQuickAction: (instruction: string) => void;
  onDirectEdit: (blockId: string, newText: string) => Promise<void>;
  onReplaceAll: (findText: string, replaceText: string) => Promise<void>;
  computeStagedBlocks: (base: DocumentBlock[], proposal: ProposedChangeSet) => DocumentBlock[];
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  activeDoc,
  previewMode,
  darkCanvas,
  focusMode,
  aiOpen,
  backendOnline,
  geminiConfigured,
  onChangePreviewMode,
  onToggleDarkCanvas,
  onToggleFocus,
  onToggleAi,
  onDownload,
  onQuickUpload,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onAcceptProposal,
  onRejectProposal,
  onQuickAction,
  onDirectEdit,
  onReplaceAll,
  computeStagedBlocks,
}) => {
  const [zoom, setZoom] = useState<number>(100);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedFont, setSelectedFont] = useState<string>('Calibri');
  const [selectedSize, setSelectedSize] = useState<number>(11);
  const [showColorMenu, setShowColorMenu] = useState(false);
  const [showHighlightMenu, setShowHighlightMenu] = useState(false);
  const [showOutline, setShowOutline] = useState(false);
  const [showTranslateMenu, setShowTranslateMenu] = useState(false);
  const [showFindBar, setShowFindBar] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const TRANSLATE_LANGS = ['Hindi', 'Marathi', 'Gujarati', 'Spanish', 'French', 'German', 'English'];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && activeDoc) {
        e.preventDefault();
        setShowFindBar((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDoc]);
  const docxContainerRef = useRef<HTMLDivElement | null>(null);

  const stagedBlocks = activeDoc?.pendingProposal
    ? computeStagedBlocks(activeDoc.currentBlocks, activeDoc.pendingProposal)
    : null;

  const displayBlocks = activeDoc
    ? previewMode === 'original'
      ? activeDoc.originalBlocks
      : stagedBlocks && previewMode === 'review'
      ? stagedBlocks
      : activeDoc.currentBlocks
    : [];

  const totalPages = Math.max(1, activeDoc?.pageCount ?? 1);

  const wordCount = useMemo(() => {
    let words = 0;
    for (const b of displayBlocks) {
      if (b.type === 'table') {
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
    return words;
  }, [displayBlocks]);

  const findMatchCount = useMemo(() => {
    const q = findText.trim();
    if (!q) return 0;
    const lower = q.toLowerCase();
    let count = 0;
    for (const b of displayBlocks) {
      const text =
        b.type === 'list' ? (b.items || []).join(' ') : (b.text || '');
      let idx = 0;
      const hay = text.toLowerCase();
      while ((idx = hay.indexOf(lower, idx)) !== -1) {
        count++;
        idx += lower.length;
      }
    }
    return count;
  }, [displayBlocks, findText]);

  const headings = useMemo(
    () => displayBlocks.filter((b) => b.type === 'heading' && (b.text || '').trim().length > 0),
    [displayBlocks]
  );

  // Render real .docx bytes if rawFile is attached and no proposal is pending
  useEffect(() => {
    if (!activeDoc?.rawFile || !docxContainerRef.current) return;
    if (previewMode === 'review' && activeDoc.pendingProposal) return;
    const container = docxContainerRef.current;
    container.innerHTML = '';
    renderAsync(activeDoc.rawFile, container, undefined, {
      className: 'docx',
      inWrapper: true,
      ignoreWidth: false,
      ignoreHeight: false,
    }).catch(() => {});
  }, [activeDoc?.rawFile, activeDoc?.id, previewMode, activeDoc?.pendingProposal]);

  const disabled = !activeDoc;

  return (
    <main className="flex-1 min-w-0 h-full flex flex-col bg-white rounded-2xl floating-studio-card overflow-hidden relative print-expand">
      {/* Signature Canva-Inspired Teal → Blue → Violet Top Header Bar */}
      <header className="h-[52px] shrink-0 canva-editor-header px-3 flex items-center justify-between gap-2 text-white select-none no-print overflow-hidden">
        {/* Left: File + doc name (strictly truncated, never collides with right controls) */}
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
          <button
            onClick={onQuickUpload}
            title="Upload new document"
            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors shrink-0"
          >
            <FileText className="w-3.5 h-3.5 text-white" />
          </button>
          <span className="text-[12.5px] font-bold tracking-tight shrink-0">File</span>
          {activeDoc && (
            <>
              <span className="text-white/40 text-xs shrink-0 hidden xl:inline">/</span>
              <span
                title={activeDoc.name}
                className="text-[12px] font-medium text-white/95 truncate max-w-[160px] hidden xl:inline"
              >
                {activeDoc.name}
              </span>
              <span
                className={`hidden 2xl:inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                  activeDoc.pendingProposal
                    ? 'bg-amber-400/25 text-amber-100 ring-1 ring-amber-300/40'
                    : 'bg-white/15 text-white/90'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    activeDoc.pendingProposal
                      ? 'bg-amber-300 animate-status-pulse'
                      : backendOnline && geminiConfigured
                      ? 'bg-emerald-300'
                      : 'bg-rose-300'
                  }`}
                />
                {activeDoc.pendingProposal ? 'Pending' : activeDoc.status}
              </span>
            </>
          )}
        </div>

        {/* Right: Tight single-row controls with shrink-0 so nothing ever overlaps */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo version"
            className="w-7 h-7 rounded-lg hover:bg-white/20 disabled:opacity-35 flex items-center justify-center transition-colors shrink-0"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo version"
            className="w-7 h-7 rounded-lg hover:bg-white/20 disabled:opacity-35 flex items-center justify-center transition-colors shrink-0"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-white/25 mx-0.5 shrink-0 hidden sm:block" />

          <button
            onClick={() => onChangePreviewMode(previewMode === 'compare' ? 'review' : 'compare')}
            disabled={!activeDoc}
            title="Side-by-side comparison"
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors disabled:opacity-35 shrink-0 ${
              previewMode === 'compare' ? 'bg-white/30' : 'hover:bg-white/20'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleDarkCanvas}
            title={darkCanvas ? 'Light canvas' : 'Dark focus canvas'}
            className="w-7 h-7 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
          >
            {darkCanvas ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          <button
            disabled={!activeDoc}
            onClick={() => setShowFindBar((v) => !v)}
            title="Find & Replace (Ctrl+F)"
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors disabled:opacity-35 shrink-0 ${
              showFindBar ? 'bg-white/30' : 'hover:bg-white/20'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleAi}
            title="Toggle AI Assistant"
            className={`h-7 px-2 rounded-lg flex items-center gap-1 text-[11px] font-semibold transition-colors shrink-0 ${
              aiOpen ? 'bg-white/30' : 'hover:bg-white/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">AI</span>
          </button>

          <button
            disabled={!activeDoc}
            onClick={() => window.print()}
            title="Export as PDF"
            className="h-7 px-2 rounded-lg bg-white/20 hover:bg-white/30 disabled:opacity-35 text-white text-[11px] font-semibold flex items-center gap-1 transition-colors shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden md:inline">PDF</span>
          </button>

          <button
            disabled={!activeDoc}
            onClick={onDownload}
            title="Download DOCX"
            className="h-7 px-2.5 rounded-lg bg-white text-[#2B4D9E] hover:bg-[#EEF3FC] disabled:opacity-40 text-[11px] font-bold flex items-center gap-1 shadow-sm transition-colors shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">DOCX</span>
          </button>
        </div>
      </header>

      {/* Canvas Area */}
      <div
        className={`flex-1 min-h-0 flex flex-col relative overflow-hidden print-expand ${
          darkCanvas ? 'canvas-dark-bg' : 'canvas-grid-bg'
        }`}
      >
        {/* Floating White Pill Formatting Toolbar (matching Canva Docs screenshot!) */}
        <div className="shrink-0 px-4 pt-3 pb-2 flex justify-center z-20 relative no-print">
          <div className="floating-toolbar-pill rounded-xl px-2 py-1.5 flex items-center gap-1 flex-nowrap overflow-x-auto max-w-full">
            {/* Heading style */}
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Make all headings bold, larger (18pt), and styled cleanly')}
              title="Format headings (H1)"
              className="h-7 px-2 rounded-lg hover:bg-slate-100 disabled:opacity-40 text-[12px] font-bold text-slate-800 flex items-center gap-1"
            >
              <span>H1</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            <div className="h-5 w-px bg-slate-200 mx-0.5" />

            {/* Font Family */}
            <select
              disabled={disabled}
              value={selectedFont}
              onChange={(e) => {
                const font = e.target.value;
                setSelectedFont(font);
                onQuickAction(`Change the font family of the entire document to ${font}`);
              }}
              aria-label="Font family"
              className="h-7 px-2 rounded-lg border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:border-[#2B4D9E]/50 focus:outline-none disabled:opacity-40"
            >
              {FONTS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            {/* Font Size Stepper */}
            <div className="flex items-center h-7 rounded-lg border border-slate-200 bg-white overflow-hidden">
              <button
                disabled={disabled}
                onClick={() => {
                  const next = Math.max(8, selectedSize - 1);
                  setSelectedSize(next);
                  onQuickAction(`Set body paragraph font size to ${next}pt`);
                }}
                className="w-6 h-full flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-40"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-7 text-center text-[11.5px] font-semibold text-slate-800 tabular-nums">
                {selectedSize}
              </span>
              <button
                disabled={disabled}
                onClick={() => {
                  const next = Math.min(36, selectedSize + 1);
                  setSelectedSize(next);
                  onQuickAction(`Set body paragraph font size to ${next}pt`);
                }}
                className="w-6 h-full flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-40"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            <div className="h-5 w-px bg-slate-200 mx-0.5" />

            {/* Text Color Picker with Rainbow Underline */}
            <div className="relative">
              <button
                disabled={disabled}
                onClick={() => {
                  setShowColorMenu((v) => !v);
                  setShowHighlightMenu(false);
                }}
                title="Text color"
                className="w-8 h-7 rounded-lg hover:bg-slate-100 disabled:opacity-40 flex flex-col items-center justify-center gap-0.5"
              >
                <span className="text-[13px] font-bold text-slate-800 leading-none">A</span>
                <span className="w-4 h-[3px] rounded-full rainbow-underline" />
              </button>
              {showColorMenu && (
                <div className="absolute top-9 left-0 bg-white rounded-xl border border-slate-200 shadow-lg p-2 flex items-center gap-1.5 z-30">
                  {TEXT_SWATCHES.map((s) => (
                    <button
                      key={s.hex}
                      title={`Change headings to ${s.label}`}
                      onClick={() => {
                        setShowColorMenu(false);
                        onQuickAction(`Change all headings font color to ${s.label} (${s.hex})`);
                      }}
                      className="w-6 h-6 rounded-full border border-slate-200 hover:scale-110 transition-transform"
                      style={{ backgroundColor: s.hex }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Highlight Picker */}
            <div className="relative">
              <button
                disabled={disabled}
                onClick={() => {
                  setShowHighlightMenu((v) => !v);
                  setShowColorMenu(false);
                }}
                title="Highlight text"
                className="w-8 h-7 rounded-lg hover:bg-slate-100 disabled:opacity-40 flex flex-col items-center justify-center gap-0.5"
              >
                <Highlighter className="w-3.5 h-3.5 text-slate-700" />
                <span className="w-4 h-[3px] rounded-full bg-yellow-300" />
              </button>
              {showHighlightMenu && (
                <div className="absolute top-9 left-0 bg-white rounded-xl border border-slate-200 shadow-lg p-2 flex items-center gap-1.5 z-30">
                  {HIGHLIGHT_SWATCHES.map((s) => (
                    <button
                      key={s.label}
                      title={`Highlight key terms in ${s.label}`}
                      onClick={() => {
                        setShowHighlightMenu(false);
                        onQuickAction(`Highlight all key headings and important numbers in ${s.label}`);
                      }}
                      className="w-6 h-6 rounded-full border border-slate-200 hover:scale-110 transition-transform"
                      style={{ backgroundColor: s.bg }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* B / I / U / S toggles */}
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Make all headings bold')}
              title="Bold headings"
              className="w-7 h-7 rounded-lg bg-[#E5ECFA] text-[#2B4D9E] hover:bg-[#D4E0F8] disabled:opacity-40 flex items-center justify-center"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Italicize the first paragraph or subtitle')}
              title="Italic"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-40 flex items-center justify-center"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Underline all section headings')}
              title="Underline"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-40 flex items-center justify-center"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Remove outdated terms using strikethrough if any are marked deprecated')}
              title="Strikethrough"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-40 flex items-center justify-center"
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>

            <div className="h-5 w-px bg-slate-200 mx-0.5 hidden sm:block" />

            {/* Alignment */}
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Left-align all paragraphs')}
              title="Align left"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-40 hidden sm:flex items-center justify-center"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Center-align all headings')}
              title="Align center headings"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-40 hidden sm:flex items-center justify-center"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Justify all body paragraphs')}
              title="Justify paragraphs"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-40 hidden sm:flex items-center justify-center"
            >
              <AlignJustify className="w-3.5 h-3.5" />
            </button>

            <div className="h-5 w-px bg-slate-200 mx-0.5 hidden md:block" />

            {/* List / Table / Translate quick actions */}
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Insert a concise bulleted summary list of key points at the end')}
              title="Insert summary bullets"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-40 hidden md:flex items-center justify-center"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={disabled}
              onClick={() => onQuickAction('Insert a clean summary table at the end of the document')}
              title="Insert summary table"
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-40 hidden md:flex items-center justify-center"
            >
              <Table2 className="w-3.5 h-3.5" />
            </button>
            <div className="relative hidden md:block">
              <button
                disabled={disabled}
                onClick={() => {
                  setShowTranslateMenu((v) => !v);
                  setShowColorMenu(false);
                  setShowHighlightMenu(false);
                }}
                title="Translate document"
                className="h-7 px-2 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-40 flex items-center gap-1 text-[11px] font-semibold"
              >
                <Languages className="w-3.5 h-3.5" />
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              {showTranslateMenu && (
                <div className="absolute top-9 right-0 w-36 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 z-30">
                  <p className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider">Translate to</p>
                  {TRANSLATE_LANGS.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => {
                        setShowTranslateMenu(false);
                        onQuickAction(`Translate the executive summary and key sections into ${lang} while preserving technical terms and AssetCues branding`);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-slate-700 hover:bg-[#EEF3FC] hover:text-[#2B4D9E]"
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>


        {/* Floating Find & Replace Bar */}
        {showFindBar && activeDoc && (
          <div className="shrink-0 mx-4 mb-2 rounded-xl bg-white border border-slate-200 shadow-md px-3 py-2 flex flex-wrap items-center gap-2 z-20 no-print animate-fade-in">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Find text…"
              className="h-7 w-40 rounded-lg border border-slate-200 px-2.5 text-[12px] focus:outline-none focus:border-[#2B4D9E]"
              autoFocus
            />
            <span className="text-[11px] font-semibold text-slate-500 tabular-nums min-w-[54px]">
              {findText.trim() ? `${findMatchCount} match${findMatchCount === 1 ? '' : 'es'}` : ''}
            </span>
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replace with…"
              className="h-7 w-40 rounded-lg border border-slate-200 px-2.5 text-[12px] focus:outline-none focus:border-[#2B4D9E]"
            />
            <button
              disabled={!findText.trim() || findMatchCount === 0}
              onClick={async () => {
                await onReplaceAll(findText.trim(), replaceText);
              }}
              className="h-7 px-3 rounded-lg bg-[#2B4D9E] hover:bg-[#211F5C] disabled:opacity-40 text-white text-[11.5px] font-bold transition-colors"
            >
              Replace All
            </button>
            <button
              onClick={() => {
                setShowFindBar(false);
                setFindText('');
                setReplaceText('');
              }}
              className="ml-auto w-6 h-6 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Pending AI Proposal Banner */}
        {activeDoc?.pendingProposal && (
          <div className="shrink-0 mx-4 mb-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 flex items-center justify-between gap-3 animate-fade-in">
            <div className="min-w-0 flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-amber-600 shrink-0" />
              <p className="text-[12px] font-semibold text-amber-900 truncate">
                AI staged {(activeDoc.pendingProposal.diffs?.length ?? 0)} change(s): {activeDoc.pendingProposal.summary}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={onRejectProposal}
                className="h-7 px-2.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11.5px] font-semibold flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Reject
              </button>
              <button
                onClick={onAcceptProposal}
                className="h-7 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11.5px] font-bold flex items-center gap-1 shadow-sm"
              >
                <Check className="w-3.5 h-3.5" />
                Accept Changes
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Document Sheet */}
        <div
          className="flex-1 min-h-0 overflow-auto px-5 pb-8 pt-3"
          onClick={() => {
            setShowColorMenu(false);
            setShowHighlightMenu(false);
          }}
        >
          {!activeDoc ? (
            <div className="h-full flex items-center justify-center">
              <div className="max-w-md w-full bg-white rounded-3xl paper-sheet p-10 text-center">
                <div className="flex justify-center mb-4">
                  <AssetCuesLogo className="h-16 w-auto" />
                </div>
                <div className="h-[3px] w-24 rounded-full ac-spectrum-bar mx-auto mb-4" />
                <h2 className="text-xl font-extrabold text-[#211F5C]">
                  AI Document Studio
                </h2>
                <p className="text-[13px] text-slate-500 mt-2 leading-relaxed">
                  Upload any <span className="font-semibold text-slate-700">.docx</span> report, policy, or SOP to edit typography, tables, colors, and wording using Google Gemini — with live red/green diffs and instant rollback.
                </p>
                <button
                  onClick={onQuickUpload}
                  className="mt-6 h-11 px-6 rounded-2xl ai-pill-glow text-white text-[13px] font-bold inline-flex items-center gap-2 shadow-md shadow-indigo-500/20 hover:opacity-95 transition-opacity"
                >
                  <UploadCloud className="w-4 h-4" />
                  Upload .docx to Start
                </button>
              </div>
            </div>
          ) : previewMode === 'compare' && activeDoc.pendingProposal && stagedBlocks ? (
            <div className="max-w-5xl mx-auto">
              <ChangeComparison
                originalBlocks={activeDoc.currentBlocks}
                modifiedBlocks={stagedBlocks}
                operations={activeDoc.pendingProposal.operations}
              />
            </div>
          ) : (
            <div
              className="mx-auto transition-transform origin-top"
              style={{
                width: `${Math.max(60, Math.min(130, zoom))}%`,
                maxWidth: zoom <= 100 ? '816px' : '1100px',
              }}
            >
              {activeDoc.rawFile && !activeDoc.pendingProposal && previewMode !== 'original' ? (
                <div ref={docxContainerRef} className="w-full" />
              ) : (
                <div className="bg-white rounded-md paper-sheet px-10 sm:px-14 py-12 min-h-[760px] space-y-4 print-sheet">
                  {displayBlocks.map((block) => {
                    const diff = activeDoc.pendingProposal?.diffs?.find((d) => d.block_id === block.id);
                    const ringClass =
                      diff && previewMode === 'review'
                        ? diff.change_type === 'added'
                          ? 'bg-emerald-50/70 ring-1 ring-emerald-200 rounded-lg px-2 py-1'
                          : diff.change_type === 'deleted'
                          ? 'bg-rose-50/70 ring-1 ring-rose-200 rounded-lg px-2 py-1 line-through opacity-75'
                          : 'bg-amber-50/60 ring-1 ring-amber-200 rounded-lg px-2 py-1'
                        : '';

                    if (block.type === 'heading') {
                      const cls =
                        block.level === 1
                          ? 'text-[22px] font-extrabold text-slate-900 tracking-tight'
                          : block.level === 2
                          ? 'text-[17px] font-bold text-slate-800 pt-2'
                          : 'text-[14.5px] font-bold text-slate-800';
                      if (editingBlockId === block.id) {
                        return (
                          <div key={block.id} className="space-y-2 rounded-xl border border-[#2B4D9E]/45 bg-[#EEF3FC]/60 p-2.5 no-print">
                            <textarea
                              value={editingDraft}
                              onChange={(e) => setEditingDraft(e.target.value)}
                              rows={2}
                              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[15px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2B4D9E]/25"
                              autoFocus
                            />
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setEditingBlockId(null)}
                                className="h-6 px-2.5 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-600"
                              >
                                Cancel
                              </button>
                              <button
                                disabled={savingEdit}
                                onClick={async () => {
                                  setSavingEdit(true);
                                  await onDirectEdit(block.id, editingDraft);
                                  setSavingEdit(false);
                                  setEditingBlockId(null);
                                }}
                                className="h-6 px-3 rounded-md bg-[#2B4D9E] text-white text-[11px] font-bold"
                              >
                                {savingEdit ? 'Saving…' : 'Save'}
                              </button>
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div
                          key={block.id}
                          className="group relative rounded-lg hover:bg-slate-50/80 transition-colors"
                          onDoubleClick={() => {
                            if (!activeDoc.pendingProposal) {
                              setEditingBlockId(block.id);
                              setEditingDraft(block.text || '');
                            }
                          }}
                        >
                          <h3 id={block.id} className={`${cls} ${ringClass}`} style={blockStyleToCss(block)}>
                            {renderRunsOrText(block)}
                          </h3>
                          {!activeDoc.pendingProposal && (
                            <button
                              onClick={() => {
                                setEditingBlockId(block.id);
                                setEditingDraft(block.text || '');
                              }}
                              title="Edit heading directly"
                              className="opacity-0 group-hover:opacity-100 absolute top-1 right-1 p-1 rounded-md bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-[#2B4D9E] no-print"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      );
                    }

                    if (block.type === 'list' && block.items) {
                      return (
                        <ul key={block.id} className={`list-disc pl-6 space-y-1 text-[13.5px] text-slate-700 ${ringClass}`}>
                          {block.items.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      );
                    }

                    if (block.type === 'table' && block.headers && block.rows) {
                      return (
                        <div key={block.id} className={`overflow-x-auto my-3 ${ringClass}`}>
                          <table className="w-full border-collapse text-[12.5px] border border-slate-200 rounded-lg overflow-hidden">
                            <thead>
                              <tr className="bg-slate-50">
                                {block.headers.map((h, idx) => (
                                  <th
                                    key={idx}
                                    className="border border-slate-200 px-3 py-2 text-left font-bold text-slate-700"
                                  >
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {block.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-slate-50/70">
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="border border-slate-200 px-3 py-2 text-slate-700">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    }

                    if (editingBlockId === block.id) {
                      return (
                        <div key={block.id} className="space-y-2 rounded-xl border border-[#2B4D9E]/45 bg-[#EEF3FC]/60 p-2.5 no-print">
                          <textarea
                            value={editingDraft}
                            onChange={(e) => setEditingDraft(e.target.value)}
                            rows={Math.max(3, Math.ceil((editingDraft.length || 60) / 75))}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[13.5px] leading-relaxed text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2B4D9E]/25"
                            autoFocus
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setEditingBlockId(null)}
                              className="h-6 px-2.5 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-600"
                            >
                              Cancel
                            </button>
                            <button
                              disabled={savingEdit}
                              onClick={async () => {
                                setSavingEdit(true);
                                await onDirectEdit(block.id, editingDraft);
                                setSavingEdit(false);
                                setEditingBlockId(null);
                              }}
                              className="h-6 px-3 rounded-md bg-[#2B4D9E] text-white text-[11px] font-bold"
                            >
                              {savingEdit ? 'Saving…' : 'Save'}
                            </button>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <div
                        key={block.id}
                        className="group relative rounded-lg hover:bg-slate-50/80 transition-colors"
                        onDoubleClick={() => {
                          if (!activeDoc.pendingProposal) {
                            setEditingBlockId(block.id);
                            setEditingDraft(block.text || '');
                          }
                        }}
                      >
                        <p
                          className={`text-[13.5px] leading-relaxed text-slate-700 ${ringClass}`}
                          style={blockStyleToCss(block)}
                        >
                          {renderRunsOrText(block)}
                        </p>
                        {!activeDoc.pendingProposal && (
                          <button
                            onClick={() => {
                              setEditingBlockId(block.id);
                              setEditingDraft(block.text || '');
                            }}
                            title="Edit paragraph directly"
                            className="opacity-0 group-hover:opacity-100 absolute top-0.5 right-0.5 p-1 rounded-md bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-[#2B4D9E] no-print"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Floating Outline Popover */}
        {showOutline && activeDoc && (
          <div className="absolute bottom-12 left-4 w-64 max-h-64 overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-30 animate-fade-in">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11.5px] font-bold text-slate-800">Document Outline</span>
              <button onClick={() => setShowOutline(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {headings.length === 0 ? (
              <p className="text-[11px] text-slate-400">No headings detected yet.</p>
            ) : (
              <div className="space-y-1">
                {headings.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => {
                      document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      setShowOutline(false);
                    }}
                    className="w-full text-left text-[11.5px] text-slate-600 hover:text-[#2B4D9E] hover:bg-[#EEF3FC] rounded-lg px-2 py-1 truncate"
                  >
                    {h.text}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Canva-Style Bottom Status Bar */}
      <footer className="h-10 shrink-0 bg-white border-t border-slate-200/80 px-3.5 flex items-center justify-between text-[11.5px] text-slate-600 select-none no-print">
        {/* Left: Outline, Diff Mode, Word Count */}
        <div className="flex items-center gap-1.5">
          <button
            disabled={!activeDoc}
            onClick={() => setShowOutline((v) => !v)}
            className="h-7 px-2.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 flex items-center gap-1.5 font-medium"
          >
            <ListTree className="w-3.5 h-3.5 text-slate-500" />
            Outline
          </button>
          <button
            disabled={!activeDoc}
            onClick={() => onChangePreviewMode(previewMode === 'original' ? 'review' : 'original')}
            className={`h-7 px-2.5 rounded-lg flex items-center gap-1.5 font-medium disabled:opacity-40 ${
              previewMode === 'original' ? 'bg-[#EEF3FC] text-[#2B4D9E]' : 'hover:bg-slate-100'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            {previewMode === 'original' ? 'Original' : 'Live Review'}
          </button>
          {activeDoc && (
            <span className="hidden sm:inline-flex items-center text-[11px] text-slate-400 pl-2 tabular-nums">
              {wordCount.toLocaleString()} words · {displayBlocks.length} blocks
            </span>
          )}
        </div>

        {/* Right: Zoom, Pages, Focus */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setZoom((z) => Math.max(60, z - 10))}
              className="w-6 h-6 rounded hover:bg-slate-100 flex items-center justify-center"
              title="Zoom out"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-10 text-center font-semibold text-slate-700 tabular-nums">{zoom}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(130, z + 10))}
              className="w-6 h-6 rounded hover:bg-slate-100 flex items-center justify-center"
              title="Zoom in"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          <div className="hidden sm:flex items-center gap-1 tabular-nums">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-5 h-5 rounded hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-medium text-slate-600">
              {currentPage}/{totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-5 h-5 rounded hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={onToggleFocus}
            title={focusMode ? 'Exit focus mode' : 'Focus mode'}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center"
          >
            {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </footer>
    </main>
  );
};
