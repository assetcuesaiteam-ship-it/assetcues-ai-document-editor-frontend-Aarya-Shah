import React from 'react';
import { Layers, Clock, GitCompare, Cpu } from 'lucide-react';
import { ManagedDocument } from '../types/document';

interface DocumentStatsBarProps {
  activeDoc: ManagedDocument;
  totalInputTokens: number;
  totalOutputTokens: number;
}

export const DocumentStatsBar: React.FC<DocumentStatsBarProps> = ({
  activeDoc,
  totalInputTokens,
  totalOutputTokens,
}) => {
  const blocks = activeDoc.pendingProposal?.stagedBlocks?.length
    ? activeDoc.pendingProposal.stagedBlocks
    : activeDoc.currentBlocks;

  const headingCount = blocks.filter((b) => b.type === 'heading').length;
  const paraCount = blocks.filter((b) => b.type === 'paragraph').length;
  const tableCount = blocks.filter((b) => b.type === 'table').length;
  const listCount = blocks.filter((b) => b.type === 'list').length;
  const totalBlocks = Math.max(blocks.length, 1);

  const wordCount = blocks.reduce((acc, b) => {
    if (b.text) return acc + b.text.trim().split(/\s+/).filter(Boolean).length;
    if (b.items) return acc + b.items.join(' ').trim().split(/\s+/).filter(Boolean).length;
    if (b.rows) return acc + b.rows.flat().join(' ').trim().split(/\s+/).filter(Boolean).length;
    return acc;
  }, 0);

  const readMinutes = Math.max(1, Math.ceil(wordCount / 220));
  const pendingCount = activeDoc.pendingProposal?.diffs?.length ?? 0;

  return (
    <div className="shrink-0 bg-white border-b border-slate-200 px-4 py-3 grid grid-cols-2 xl:grid-cols-4 gap-3">
      {/* 1. Structure Breakdown */}
      <div className="rounded-xl border border-slate-200/90 bg-gradient-to-br from-slate-50 to-teal-50/30 p-3 flex flex-col justify-between shadow-sm">
        <div className="flex items-center justify-between">
          <div className="w-7 h-7 rounded-lg bg-[#053E43]/10 flex items-center justify-center">
            <Layers className="w-4 h-4 text-[#053E43]" />
          </div>
          <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
            {headingCount}H · {paraCount}P · {tableCount}T · {listCount}L
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="text-lg font-extrabold text-slate-900 tabular-nums leading-none">
            {blocks.length}
          </span>
          <span className="text-xs font-medium text-slate-500">Blocks Indexed</span>
        </div>
        <div className="mt-2 h-2 w-full rounded-full overflow-hidden bg-slate-200 flex">
          <div style={{ width: `${(headingCount / totalBlocks) * 100}%` }} className="bg-[#053E43]" />
          <div style={{ width: `${(paraCount / totalBlocks) * 100}%` }} className="bg-[#2563EB]" />
          <div style={{ width: `${(tableCount / totalBlocks) * 100}%` }} className="bg-[#0EA5A4]" />
          <div style={{ width: `${(listCount / totalBlocks) * 100}%` }} className="bg-[#F59E0B]" />
        </div>
      </div>

      {/* 2. Word Count & Read Time */}
      <div className="rounded-xl border border-slate-200/90 bg-gradient-to-br from-slate-50 to-blue-50/40 p-3 flex flex-col justify-between shadow-sm">
        <div className="flex items-center justify-between">
          <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
            <Clock className="w-4 h-4 text-[#2563EB]" />
          </div>
          <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full tabular-nums">
            ~{readMinutes} min read
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="text-lg font-extrabold text-slate-900 tabular-nums leading-none">
            {wordCount.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-slate-500">words</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500 tabular-nums">
          {activeDoc.pageCount} {activeDoc.pageCount === 1 ? 'page' : 'pages'} · {activeDoc.format}
        </div>
      </div>

      {/* 3. Pending Review Queue */}
      <div
        className={`rounded-xl border p-3 flex flex-col justify-between shadow-sm ${
          pendingCount > 0
            ? 'border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50/60'
            : 'border-slate-200/90 bg-gradient-to-br from-slate-50 to-emerald-50/35'
        }`}
      >
        <div className="flex items-center justify-between">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              pendingCount > 0 ? 'bg-amber-200/70' : 'bg-emerald-100'
            }`}
          >
            <GitCompare
              className={`w-4 h-4 ${pendingCount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}
            />
          </div>
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              pendingCount > 0
                ? 'bg-amber-200 text-amber-900'
                : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {pendingCount > 0 ? 'Review' : 'Clean'}
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="text-lg font-extrabold text-slate-900 tabular-nums leading-none">
            {pendingCount}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {pendingCount === 1 ? 'Staged Edit' : 'Staged Edits'}
          </span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500">
          {pendingCount > 0 ? 'Accept or reject above page' : 'No unapproved changes'}
        </div>
      </div>

      {/* 4. Session Token Meter */}
      <div className="rounded-xl border border-slate-200/90 bg-gradient-to-br from-slate-50 to-cyan-50/40 p-3 flex flex-col justify-between shadow-sm">
        <div className="flex items-center justify-between">
          <div className="w-7 h-7 rounded-lg bg-cyan-100 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-teal-700" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
            Optimized
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="text-lg font-extrabold text-slate-900 tabular-nums leading-none">
            {(totalInputTokens + totalOutputTokens).toLocaleString()}
          </span>
          <span className="text-xs font-medium text-slate-500">Tokens</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500 tabular-nums">
          {totalInputTokens}↑ input · {totalOutputTokens}↓ output
        </div>
      </div>
    </div>
  );
};
