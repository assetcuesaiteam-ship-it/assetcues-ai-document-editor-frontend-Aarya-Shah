import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  Loader2,
  Palette,
  FileEdit,
  Table2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Sparkles,
  ArrowUpRight,
  Mic,
  MicOff,
  Zap,
} from 'lucide-react';
import { AiProvider, ChatMessage } from '../types/document';

interface ChatAssistantProps {
  messages: ChatMessage[];
  isProcessing: boolean;
  disabled: boolean;
  geminiModel: string;
  grokModel: string;
  grokConfigured: boolean;
  aiProvider: AiProvider;
  backendOnline: boolean;
  onChangeProvider: (provider: AiProvider) => void;
  onSendInstruction: (instruction: string) => void;
}

const PROMPT_GROUPS = {
  style: {
    label: 'Style',
    icon: Palette,
    prompts: [
      'Make all headings bold, navy blue, and 18pt',
      'Highlight the first paragraph in yellow',
      'Make the first paragraph italic and teal',
      'Center align all headings',
    ],
  },
  content: {
    label: 'Content',
    icon: FileEdit,
    prompts: [
      'Change ABC Technologies to AssetCues throughout',
      'Fix all grammatical mistakes',
      'Make the executive summary more formal',
      'Translate the summary into Hindi',
    ],
  },
  tables: {
    label: 'Tables',
    icon: Table2,
    prompts: [
      'Insert a summary table at the end',
      'Add a new row to the first table',
      'Add a bullet list of audit controls',
      'Add a header saying AssetCues Confidential',
    ],
  },
} as const;

type GroupKey = keyof typeof PROMPT_GROUPS;

export const ChatAssistant: React.FC<ChatAssistantProps> = ({
  messages,
  isProcessing,
  disabled,
  geminiModel,
  grokModel,
  grokConfigured,
  aiProvider,
  backendOnline,
  onChangeProvider,
  onSendInstruction,
}) => {
  const [input, setInput] = useState('');
  const [activeGroup, setActiveGroup] = useState<GroupKey>('style');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const toggleVoice = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Voice input requires Chrome or Edge.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = false;

    rec.onresult = (event: any) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);

    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isProcessing || disabled) return;
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
    }
    onSendInstruction(trimmed);
    setInput('');
  };

  const group = PROMPT_GROUPS[activeGroup];
  const lastAssistantIdx = [...messages]
    .map((m, i) => ({ role: m.role, i }))
    .filter((x) => x.role === 'assistant')
    .pop()?.i;

  const activeModelName = aiProvider === 'grok' ? grokModel : geminiModel;

  return (
    <aside className="h-full bg-white rounded-2xl floating-studio-card flex flex-col overflow-hidden no-print">
      {/* Executive Copilot Header + Gemini / Grok Switcher */}
      <div className="shrink-0 px-4 pt-3.5 pb-2.5 border-b border-slate-200 bg-gradient-to-r from-[#EEF3FC] via-white to-[#E9F7F8] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl ai-pill-glow flex items-center justify-center shadow-sm shrink-0">
              {aiProvider === 'grok' ? (
                <Zap className="w-4.5 h-4.5 text-white" />
              ) : (
                <Bot className="w-5 h-5 text-teal-100" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 truncate">AI Document Copilot</h2>
              <p className="text-[10.5px] text-slate-500 truncate">
                {backendOnline ? activeModelName : 'Connecting…'}
              </p>
            </div>
          </div>
          <span
            className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 inline-flex items-center gap-1 ${
              backendOnline
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                backendOnline ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {backendOnline ? 'Online' : 'Offline'}
          </span>
        </div>

        {/* Multi-Model Switcher: Gemini vs Grok */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/80 border border-slate-200/80 shadow-inner">
          <button
            type="button"
            onClick={() => onChangeProvider('gemini')}
            className={`h-7 rounded-lg text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-all ${
              aiProvider === 'gemini'
                ? 'bg-gradient-to-r from-[#211F5C] to-[#2B4D9E] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            Gemini
          </button>
          <button
            type="button"
            onClick={() => onChangeProvider('grok')}
            title={grokConfigured ? `Use xAI Grok (${grokModel})` : 'Add XAI_API_KEY on Render to activate Grok'}
            className={`h-7 rounded-lg text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-all ${
              aiProvider === 'grok'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Zap className="w-3 h-3" />
            Grok
            {!grokConfigured && (
              <span
                className={`text-[8.5px] font-semibold px-1 rounded ${
                  aiProvider === 'grok' ? 'bg-amber-400/25 text-amber-200' : 'bg-amber-100 text-amber-700'
                }`}
              >
                KEY
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Messages + Clickable Follow-Up Suggestion Options */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg, idx) => {
          const showFollowUps =
            msg.role === 'assistant' &&
            idx === lastAssistantIdx &&
            msg.followUpSuggestions &&
            msg.followUpSuggestions.length > 0 &&
            !isProcessing;

          return (
            <div key={msg.id} className="space-y-2 animate-fade-in">
              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[94%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed border shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-[#2B4D9E] text-white border-[#2B4D9E] rounded-br-sm'
                      : msg.status === 'error'
                      ? 'bg-red-50 text-red-800 border-red-200 rounded-bl-sm'
                      : 'bg-white text-slate-800 border-slate-200 rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.status && msg.status !== 'info' && (
                    <div className="mt-2 pt-2 border-t border-black/10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        {msg.status === 'pending' && (
                          <span className="text-amber-700 inline-flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" /> Pending ({msg.operationsCount ?? 0} op)
                          </span>
                        )}
                        {msg.status === 'applied' && (
                          <span className="text-emerald-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Committed
                          </span>
                        )}
                        {msg.status === 'rejected' && (
                          <span className="text-red-700 inline-flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Rejected
                          </span>
                        )}
                        {msg.status === 'clarification' && (
                          <span className="text-[#2B4D9E] inline-flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" /> Needs clarity
                          </span>
                        )}
                        {msg.status === 'error' && (
                          <span className="text-red-700 inline-flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" /> Error
                          </span>
                        )}
                      </span>
                      {(msg.inputTokens || msg.outputTokens) ? (
                        <span className="text-slate-400 tabular-nums">
                          {msg.inputTokens ?? 0}↑ {msg.outputTokens ?? 0}↓ tok
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1 tabular-nums">
                  {msg.timestamp}{msg.modelUsed ? ` · ${msg.modelUsed}` : ''}
                </span>
              </div>

              {showFollowUps && (
                <div className="pl-1 pt-1 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#211F5C]">
                    <Sparkles className="w-3 h-3 text-[#00A9B5]" /> Suggested Next Steps
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {msg.followUpSuggestions!.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        disabled={disabled || isProcessing}
                        onClick={() => onSendInstruction(suggestion)}
                        className="group w-full flex items-center justify-between gap-2 text-left text-xs font-medium px-3 py-2 rounded-xl border border-[#D6E2F5] bg-white text-slate-800 hover:border-[#2B4D9E] hover:bg-[#EEF3FC] hover:text-[#211F5C] shadow-sm transition-all disabled:opacity-40"
                      >
                        <span className="truncate">{suggestion}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover:text-[#2B4D9E] transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {isProcessing && (
          <div className="flex items-center gap-2.5 text-xs font-medium text-[#211F5C] bg-[#EEF3FC] border border-[#C5D4F2] rounded-2xl px-4 py-3 animate-fade-in shadow-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>
              Applying {aiProvider === 'grok' ? 'Grok' : 'Gemini'} edits &amp; preparing suggestions…
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Categorized Quick Prompt Cards */}
      <div className="shrink-0 px-3.5 pt-3 pb-2 border-t border-slate-200 bg-white">
        <div className="flex items-center gap-1.5 mb-2">
          {(Object.keys(PROMPT_GROUPS) as GroupKey[]).map((key) => {
            const g = PROMPT_GROUPS[key];
            const Icon = g.icon;
            const active = activeGroup === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveGroup(key)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all ${
                  active
                    ? 'bg-[#211F5C] text-white border-[#211F5C] shadow-sm'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {g.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-1.5 max-h-24 overflow-y-auto pr-0.5">
          {group.prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={disabled || isProcessing}
              onClick={() => onSendInstruction(prompt)}
              className="text-[11.5px] text-left px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-700 hover:border-[#053E43] hover:bg-teal-50/50 hover:text-[#211F5C] transition-all disabled:opacity-40 truncate"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Composer with Voice Mic + Send */}
      <form onSubmit={handleSubmit} className="shrink-0 p-3.5 border-t border-slate-200 bg-slate-50/80">
        {isListening && (
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            Listening… speak your edit instruction
          </div>
        )}
        <div className="flex items-end gap-1.5">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            rows={2}
            disabled={disabled || isProcessing}
            placeholder={
              disabled
                ? 'Upload a .docx first…'
                : `Ask ${aiProvider === 'grok' ? 'Grok' : 'Gemini'} or click the mic…`
            }
            className="flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] disabled:bg-slate-100"
          />
          <button
            type="button"
            disabled={disabled || isProcessing}
            onClick={toggleVoice}
            title={isListening ? 'Stop voice input' : 'Voice command input'}
            className={`h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl border transition-all disabled:opacity-40 ${
              isListening
                ? 'bg-rose-600 border-rose-600 text-white shadow-md animate-pulse'
                : 'bg-white border-slate-300 text-slate-600 hover:border-[#2B4D9E] hover:text-[#2B4D9E]'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            type="submit"
            disabled={!input.trim() || disabled || isProcessing}
            className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl bg-[#2B4D9E] text-white hover:bg-[#211F5C] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            title="Send instruction"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </aside>
  );
};
