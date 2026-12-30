import React from 'react';
import { DocumentBlock, EditOperation } from '../types/document';

interface ChangeComparisonProps {
  originalBlocks: DocumentBlock[];
  modifiedBlocks: DocumentBlock[];
  operations: EditOperation[];
}

/**
 * Side-by-side structured comparison for reviewing proposed/applied edits
 * clearly distinguishing deleted text (red strikethrough) from added text (green).
 */
export const ChangeComparison: React.FC<ChangeComparisonProps> = ({
  originalBlocks,
  modifiedBlocks,
  operations,
}) => {
  const affectedIds = new Set(operations.map((op) => op.target_id));

  const renderBlockText = (block: DocumentBlock | undefined, side: 'original' | 'modified') => {
    if (!block) {
      return <span className="italic text-xs text-slate-400">—</span>;
    }

    if (block.type === 'table') {
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] border-collapse border border-ac-border">
            <thead>
              <tr className="bg-slate-100">
                {block.headers?.map((h, i) => (
                  <th key={i} className="border border-ac-border px-2 py-1 text-left font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows?.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="border border-ac-border px-2 py-1">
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

    if (block.type === 'list') {
      return (
        <ul className="list-disc pl-4 space-y-1 text-xs">
          {block.items?.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    }

    const isChanged = affectedIds.has(block.id);
    if (isChanged && side === 'original') {
      return (
        <p className="text-xs leading-relaxed text-red-700 bg-red-50/80 px-2 py-1 rounded line-through decoration-red-500">
          {block.text}
        </p>
      );
    }
    if (isChanged && side === 'modified') {
      return (
        <p className="text-xs leading-relaxed text-emerald-800 bg-emerald-50/80 px-2 py-1 rounded">
          {block.text}
        </p>
      );
    }

    return <p className="text-xs leading-relaxed text-slate-700">{block.text}</p>;
  };

  // Preserve order across both original and newly inserted blocks
  const allIds: string[] = [];
  originalBlocks.forEach((b) => allIds.push(b.id));
  modifiedBlocks.forEach((b) => {
    if (!allIds.includes(b.id)) allIds.push(b.id);
  });

  const origMap = new Map(originalBlocks.map((b) => [b.id, b]));
  const modMap = new Map(modifiedBlocks.map((b) => [b.id, b]));

  return (
    <div className="bg-white border border-ac-border rounded-md overflow-hidden">
      <div className="grid grid-cols-2 border-b border-ac-border bg-slate-50 text-[11px] font-semibold uppercase tracking-wider">
        <div className="px-3 py-2 text-ac-muted border-r border-ac-border">
          Original Document
        </div>
        <div className="px-3 py-2 text-ac-teal">Proposed / Modified</div>
      </div>

      <div className="divide-y divide-ac-border">
        {allIds.map((id) => {
          const orig = origMap.get(id);
          const mod = modMap.get(id);
          const changed = affectedIds.has(id) || !orig || !mod;
          return (
            <div
              key={id}
              className={`grid grid-cols-2 ${changed ? 'bg-amber-50/30' : 'bg-white'}`}
            >
              <div className="p-3 border-r border-ac-border space-y-1">
                <span className="text-[10px] font-mono text-slate-400">{id}</span>
                {renderBlockText(orig, 'original')}
              </div>
              <div className="p-3 space-y-1">
                <span className="text-[10px] font-mono text-slate-400">{id}</span>
                {renderBlockText(mod, 'modified')}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
