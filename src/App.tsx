import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AiProvider,
  ChatMessage,
  DocumentBlock,
  DocumentVersion,
  ManagedDocument,
  PreviewMode,
  ProposedChangeSet,
} from './types/document';
import { useResizablePanels } from './hooks/useResizablePanels';
import { documentApi } from './services/api';
import { IconRail, RailTab } from './components/IconRail';
import { Sidebar } from './components/Sidebar';
import { DocumentPreview } from './components/DocumentPreview';
import { ChatAssistant } from './components/ChatAssistant';
import { IntroOpener } from './components/IntroOpener';

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function mapBackendBlock(b: any): DocumentBlock {
  return {
    id: b.id,
    type: b.type,
    level: b.level ?? undefined,
    text: b.text ?? undefined,
    items: b.items ?? undefined,
    headers: b.headers ?? undefined,
    rows: b.rows ?? undefined,
    isBold: b.is_bold ?? undefined,
    isItalic: b.is_italic ?? undefined,
    isUnderline: b.is_underline ?? undefined,
    isStrike: b.is_strike ?? undefined,
    fontColor: b.font_color ?? undefined,
    highlightColor: b.highlight_color ?? undefined,
    fontSize: b.font_size ?? undefined,
    fontFamily: b.font_family ?? undefined,
    alignment: b.alignment ?? undefined,
    lineSpacing: b.line_spacing ?? undefined,
    runs: b.runs ?? undefined,
    page: b.page ?? 1,
  };
}

function mapBackendVersion(v: any): DocumentVersion {
  return {
    id: v.id,
    versionNumber: v.version_number,
    label: v.label,
    summary: v.summary,
    timestamp: new Date(v.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    author: v.change_type === 'upload' ? 'Uploaded File' : 'AI Edit',
    blocks: [],
    changeType: v.change_type === 'ai-edit' ? 'ai-edit' : v.change_type === 'restore' ? 'restore' : 'upload',
  };
}

function mapBackendDetail(d: any): ManagedDocument {
  const blocks = (d.blocks ?? []).map(mapBackendBlock);
  const versions = (d.versions ?? []).map(mapBackendVersion);
  const activeIdx = Math.max(
    0,
    versions.findIndex((v: DocumentVersion) => v.versionNumber === d.active_version_number)
  );
  return {
    id: d.id,
    name: d.name,
    format: d.format,
    sizeBytes: d.size_bytes,
    uploadedAt: new Date(d.created_at).toLocaleString(),
    status: d.status,
    pageCount: d.page_count,
    originalBlocks: blocks,
    currentBlocks: blocks,
    versions,
    activeVersionIndex: activeIdx,
    pendingProposal: null,
  };
}

export default function App() {
  const [documents, setDocuments] = useState<ManagedDocument[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [chatByDoc, setChatByDoc] = useState<Record<string, ChatMessage[]>>({});
  const [previewMode, setPreviewMode] = useState<PreviewMode>('review');
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [backendOnline, setBackendOnline] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [geminiModel, setGeminiModel] = useState('gemini-3.5-flash-lite');
  const [grokModel, setGrokModel] = useState('grok-3-mini');
  const [grokConfigured, setGrokConfigured] = useState(false);
  const [aiProvider, setAiProvider] = useState<AiProvider>('gemini');
  const [darkCanvas, setDarkCanvas] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [railTab, setRailTab] = useState<RailTab>('home');
  const [introReplay, setIntroReplay] = useState(0);

  const quickUploadRef = useRef<HTMLInputElement | null>(null);
  const panels = useResizablePanels();

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === activeDocId) ?? null,
    [documents, activeDocId]
  );

  const messages = activeDoc ? chatByDoc[activeDoc.id] ?? [] : [];

  const totalInputTokens = useMemo(
    () => messages.reduce((sum, m) => sum + (m.inputTokens ?? 0), 0),
    [messages]
  );
  const totalOutputTokens = useMemo(
    () => messages.reduce((sum, m) => sum + (m.outputTokens ?? 0), 0),
    [messages]
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const refreshDocumentDetail = useCallback(async (docId: string) => {
    const res = await documentApi.getDocumentDetail(docId);
    if (!res.ok) return;
    const detail = await res.json();
    const mapped = mapBackendDetail(detail);
    setDocuments((prev) =>
      prev.some((d) => d.id === docId)
        ? prev.map((d) => (d.id === docId ? { ...mapped, rawFile: d.rawFile } : d))
        : [mapped, ...prev]
    );
  }, []);

  const loadDocumentsFromBackend = useCallback(async () => {
    try {
      const hRes = await documentApi.health();
      if (hRes.ok) {
        const health = await hRes.json();
        setBackendOnline(true);
        setGeminiConfigured(Boolean(health.gemini_configured));
        setGeminiModel(health.gemini_model || 'gemini-3.5-flash-lite');
        setGrokModel(health.grok_model || 'grok-3-mini');
        setGrokConfigured(Boolean(health.grok_configured));
      } else {
        setBackendOnline(false);
        return;
      }

      const listRes = await documentApi.listDocuments();
      if (!listRes.ok) return;
      const list = await listRes.json();
      if (Array.isArray(list) && list.length > 0) {
        const details = await Promise.all(
          list.map(async (item: any) => {
            const r = await documentApi.getDocumentDetail(item.id);
            return r.ok ? mapBackendDetail(await r.json()) : null;
          })
        );
        const valid = details.filter(Boolean) as ManagedDocument[];
        setDocuments(valid);
        if (valid[0]) setActiveDocId((curr) => curr ?? valid[0].id);
      }
    } catch {
      setBackendOnline(false);
    }
  }, []);

  useEffect(() => {
    loadDocumentsFromBackend();
  }, [loadDocumentsFromBackend]);

  const handleUploadDoc = async (file: File) => {
    if (!backendOnline) {
      showToast('Backend is offline. Start uvicorn on port 8001 first.');
      return;
    }
    try {
      const res = await documentApi.uploadDocument(file);
      const data = await res.json();
      if (!res.ok) {
        showToast(data.detail || 'Upload failed.');
        return;
      }
      const mapped = mapBackendDetail(data);
      setDocuments((prev) => [mapped, ...prev]);
      setActiveDocId(mapped.id);
      setChatByDoc((prev) => ({
        ...prev,
        [mapped.id]: [
          {
            id: `msg-welcome-${Date.now()}`,
            role: 'assistant',
            content: `Loaded ${mapped.name} (${mapped.currentBlocks.length} blocks). Use the floating formatting bar above the page or click any suggestion below.`,
            timestamp: nowTime(),
            status: 'info',
            followUpSuggestions: [
              'Make all headings bold, navy blue, and 18pt',
              'Fix all grammatical mistakes',
              'Insert a summary table at the end',
            ],
          },
        ],
      }));
      showToast(`Uploaded ${mapped.name}`);
    } catch {
      showToast('Network error while uploading to FastAPI backend.');
    }
  };

  const handleRemoveDoc = async (id: string) => {
    try {
      await documentApi.deleteDocument(id);
      setDocuments((prev) => {
        const remaining = prev.filter((d) => d.id !== id);
        if (activeDocId === id) setActiveDocId(remaining[0]?.id ?? null);
        return remaining;
      });
      showToast('Document deleted.');
    } catch {
      showToast('Failed to delete document.');
    }
  };

  const handleSendInstruction = async (instruction: string) => {
    if (!activeDoc) return;

    // Ensure AI drawer is open when user triggers a command from toolbar or Brand presets
    if (panels.rightCollapsed) {
      panels.toggleRight();
    }

    setChatByDoc((prev) => ({
      ...prev,
      [activeDoc.id]: [
        ...(prev[activeDoc.id] ?? []),
        { id: `msg-u-${Date.now()}`, role: 'user', content: instruction, timestamp: nowTime() },
      ],
    }));

    setIsProcessing(true);
    try {
      const res = await documentApi.sendChatInstruction(activeDoc.id, instruction, aiProvider);
      const data = await res.json();

      if (!res.ok) {
        setChatByDoc((prev) => ({
          ...prev,
          [activeDoc.id]: [
            ...(prev[activeDoc.id] ?? []),
            {
              id: `msg-err-${Date.now()}`,
              role: 'assistant',
              content: data.detail || `Server returned ${res.status}`,
              timestamp: nowTime(),
              status: 'error',
            },
          ],
        }));
        return;
      }

      const plan = data.plan;
      const stagedBlocks = (data.staged_blocks ?? []).map(mapBackendBlock);

      if (plan.requires_clarification) {
        setChatByDoc((prev) => ({
          ...prev,
          [activeDoc.id]: [
            ...(prev[activeDoc.id] ?? []),
            {
              id: data.message_id || `msg-a-${Date.now()}`,
              role: 'assistant',
              content: plan.clarification_question || plan.summary,
              timestamp: nowTime(),
              status: 'clarification',
              inputTokens: data.input_tokens,
              outputTokens: data.output_tokens,
              modelUsed: data.model_used,
              followUpSuggestions: plan.follow_up_suggestions ?? [],
            },
          ],
        }));
      } else if (data.proposal_id) {
        const proposal: ProposedChangeSet = {
          id: data.proposal_id,
          summary: plan.summary,
          operations: plan.operations ?? [],
          requires_clarification: false,
          timestamp: nowTime(),
          stagedBlocks,
          diffs: data.diffs ?? [],
        };
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === activeDoc.id
              ? { ...d, pendingProposal: proposal, status: 'Pending Review' }
              : d
          )
        );
        setPreviewMode('review');
        setChatByDoc((prev) => ({
          ...prev,
          [activeDoc.id]: [
            ...(prev[activeDoc.id] ?? []),
            {
              id: data.message_id || `msg-a-${Date.now()}`,
              role: 'assistant',
              content: `${plan.summary}\n\nInspect the live highlights and click Accept Changes or Reject.`,
              timestamp: nowTime(),
              status: 'pending',
              operationsCount: plan.operations?.length ?? 0,
              inputTokens: data.input_tokens,
              outputTokens: data.output_tokens,
              modelUsed: data.model_used,
              followUpSuggestions: plan.follow_up_suggestions ?? [],
            },
          ],
        }));
      } else {
        setChatByDoc((prev) => ({
          ...prev,
          [activeDoc.id]: [
            ...(prev[activeDoc.id] ?? []),
            {
              id: data.message_id || `msg-a-${Date.now()}`,
              role: 'assistant',
              content: plan.summary || 'No document edits were staged.',
              timestamp: nowTime(),
              status: 'info',
              inputTokens: data.input_tokens,
              outputTokens: data.output_tokens,
              modelUsed: data.model_used,
              followUpSuggestions: plan.follow_up_suggestions ?? [],
            },
          ],
        }));
      }
    } catch {
      setChatByDoc((prev) => ({
        ...prev,
        [activeDoc.id]: [
          ...(prev[activeDoc.id] ?? []),
          {
            id: `msg-err-${Date.now()}`,
            role: 'assistant',
            content: 'Could not reach the FastAPI backend on port 8001.',
            timestamp: nowTime(),
            status: 'error',
          },
        ],
      }));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDirectEdit = async (blockId: string, newText: string) => {
    if (!activeDoc) return;
    try {
      const res = await documentApi.directBlockEdit(activeDoc.id, {
        target_id: blockId,
        new_text: newText,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.detail || 'Could not save inline edit.');
        return;
      }
      await refreshDocumentDetail(activeDoc.id);
      showToast('Saved inline edit as new version.');
    } catch {
      showToast('Network error while saving inline edit.');
    }
  };

  const handleReplaceAll = async (findText: string, replaceText: string) => {
    if (!activeDoc) return;
    try {
      const res = await documentApi.directBlockEdit(activeDoc.id, {
        target_id: 'entire_document',
        old_text: findText,
        new_text: replaceText,
        replace_all: true,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.detail || 'Could not replace text.');
        return;
      }
      await refreshDocumentDetail(activeDoc.id);
      showToast(data.message || 'Replaced all matches.');
    } catch {
      showToast('Network error during Find & Replace.');
    }
  };

  const handleAcceptProposal = async () => {
    if (!activeDoc?.pendingProposal) return;
    const res = await documentApi.acceptChanges(activeDoc.id, activeDoc.pendingProposal.id);
    const data = await res.json();
    if (!res.ok) {
      showToast(data.detail || 'Failed to accept changes.');
      return;
    }
    await refreshDocumentDetail(activeDoc.id);
    setChatByDoc((prev) => ({
      ...prev,
      [activeDoc.id]: [
        ...(prev[activeDoc.id] ?? []),
        { id: `msg-acc-${Date.now()}`, role: 'assistant', content: data.message, timestamp: nowTime(), status: 'applied' },
      ],
    }));
    showToast(data.message);
  };

  const handleRejectProposal = async () => {
    if (!activeDoc?.pendingProposal) return;
    const res = await documentApi.rejectChanges(activeDoc.id);
    const data = await res.json();
    if (!res.ok) {
      showToast(data.detail || 'Failed to reject changes.');
      return;
    }
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === activeDoc.id
          ? { ...d, pendingProposal: null, status: d.activeVersionIndex === 0 ? 'Original' : 'Modified' }
          : d
      )
    );
    setChatByDoc((prev) => ({
      ...prev,
      [activeDoc.id]: [
        ...(prev[activeDoc.id] ?? []),
        { id: `msg-rej-${Date.now()}`, role: 'assistant', content: data.message, timestamp: nowTime(), status: 'rejected' },
      ],
    }));
    showToast('Proposed changes rejected.');
  };

  const handleUndo = async () => {
    if (!activeDoc) return;
    const res = await documentApi.undo(activeDoc.id);
    if (!res.ok) return;
    await refreshDocumentDetail(activeDoc.id);
    showToast('Reverted to previous version.');
  };

  const handleRedo = async () => {
    if (!activeDoc) return;
    const res = await documentApi.redo(activeDoc.id);
    if (!res.ok) return;
    await refreshDocumentDetail(activeDoc.id);
    showToast('Restored next version.');
  };

  const handleRestoreVersion = async (idx: number) => {
    if (!activeDoc) return;
    const ver = activeDoc.versions[idx];
    if (!ver) return;
    const res = await documentApi.restoreVersion(activeDoc.id, ver.id);
    if (!res.ok) return;
    await refreshDocumentDetail(activeDoc.id);
    showToast(`Restored ${ver.label}`);
  };

  const handleDownload = () => {
    if (!activeDoc) return;
    const a = document.createElement('a');
    a.href = documentApi.getDownloadUrl(activeDoc.id);
    a.download = activeDoc.name;
    a.click();
    showToast(`Downloading ${activeDoc.name}`);
  };

  const showLeft = !focusMode && !panels.leftCollapsed;
  const showRight = !focusMode && !panels.rightCollapsed;

  return (
    <div className="h-screen w-screen flex overflow-hidden studio-shell-bg print-expand">
      <IntroOpener replayTrigger={introReplay} />
      {/* Shared hidden upload input for rail + empty state */}
      <input
        ref={quickUploadRef}
        type="file"
        accept=".docx"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadDoc(f);
          e.target.value = '';
        }}
      />

      {/* Far-left Canva-style slim icon rail */}
      {!focusMode && (
        <IconRail
          activeTab={railTab}
          sidebarOpen={showLeft}
          aiOpen={showRight}
          onSelectTab={(tab) => {
            setRailTab(tab);
            if (panels.leftCollapsed) panels.toggleLeft();
          }}
          onToggleSidebar={panels.toggleLeft}
          onToggleAi={panels.toggleRight}
          onQuickUpload={() => quickUploadRef.current?.click()}
          onReplayIntro={() => setIntroReplay((n) => n + 1)}
        />
      )}

      {/* Soft Sidebar Drawer */}
      {showLeft && (
        <div className="hidden md:block h-full shrink-0 no-print">
          <Sidebar
            activeTab={railTab}
            documents={documents}
            activeDoc={activeDoc}
            totalInputTokens={totalInputTokens}
            totalOutputTokens={totalOutputTokens}
            onSelectDoc={setActiveDocId}
            onUploadDoc={handleUploadDoc}
            onReplaceDoc={handleUploadDoc}
            onRemoveDoc={handleRemoveDoc}
            onRestoreVersion={handleRestoreVersion}
            onQuickAction={handleSendInstruction}
          />
        </div>
      )}

      {/* Floating Main Workspace (Editor Card + Optional Docked AI Studio Card) */}
      <div className={`flex-1 min-w-0 h-full flex gap-3 print-expand ${focusMode ? 'p-0' : 'p-2.5 pl-1.5'}`}>
        <DocumentPreview
          activeDoc={activeDoc}
          previewMode={previewMode}
          darkCanvas={darkCanvas}
          focusMode={focusMode}
          aiOpen={showRight}
          backendOnline={backendOnline}
          geminiConfigured={geminiConfigured}
          totalInputTokens={totalInputTokens}
          totalOutputTokens={totalOutputTokens}
          onChangePreviewMode={setPreviewMode}
          onToggleDarkCanvas={() => setDarkCanvas((v) => !v)}
          onToggleFocus={() => setFocusMode((v) => !v)}
          onToggleAi={() => {
            setFocusMode(false);
            panels.toggleRight();
          }}
          onDownload={handleDownload}
          onQuickUpload={() => quickUploadRef.current?.click()}
          canUndo={Boolean(activeDoc && activeDoc.activeVersionIndex > 0)}
          canRedo={Boolean(activeDoc && activeDoc.activeVersionIndex < activeDoc.versions.length - 1)}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onAcceptProposal={handleAcceptProposal}
          onRejectProposal={handleRejectProposal}
          onQuickAction={handleSendInstruction}
          onDirectEdit={handleDirectEdit}
          onReplaceAll={handleReplaceAll}
          computeStagedBlocks={(base, proposal) =>
            proposal.stagedBlocks && proposal.stagedBlocks.length > 0 ? proposal.stagedBlocks : base
          }
        />

        {showRight && (
          <>
            <div
              onMouseDown={panels.startDragRight}
              className="hidden md:block w-1 -mx-1.5 shrink-0 cursor-col-resize hover:bg-violet-400/60 active:bg-violet-600 rounded-full transition-colors z-10"
            />
            <div
              className="hidden md:block shrink-0 min-w-[290px] max-w-[440px] h-full no-print"
              style={{ width: `${panels.rightWidth}%` }}
            >
              <ChatAssistant
                messages={messages}
                isProcessing={isProcessing}
                disabled={!activeDoc}
                geminiModel={geminiModel}
                grokModel={grokModel}
                grokConfigured={grokConfigured}
                aiProvider={aiProvider}
                backendOnline={backendOnline}
                onChangeProvider={setAiProvider}
                onSendInstruction={handleSendInstruction}
              />
            </div>
          </>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-xl border border-white/10 animate-fade-in">
          {toast}
        </div>
      )}
    </div>
  );
}
