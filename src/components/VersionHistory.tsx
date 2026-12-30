import React from 'react';
import { History, RotateCcw } from 'lucide-react';
import { DocumentVersion } from '../types/document';

interface VersionHistoryProps {
  versions: DocumentVersion[];
  activeVersionIndex: number;
  onRestoreVersion: (index: number) => void;
}

export const VersionHistory: React.FC<VersionHistoryProps> = ({
  versions,
  activeVersionIndex,
  onRestoreVersion,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ac-muted flex items-center gap-1.5">
          <History className="w-3.5 h-3.5" /> Version History
        </span>
        <span className="text-[11px] text-ac-muted tabular-nums">{versions.length} saved</span>
      </div>

      <div className="space-y-1.5">
        {[...versions].reverse().map((ver) => {
          const idx = versions.findIndex((v) => v.id === ver.id);
          const isActive = idx === activeVersionIndex;
          return (
            <div
              key={ver.id}
              className={`rounded-md border px-2.5 py-2 text-xs transition-colors ${
                isActive
                  ? 'border-ac-teal bg-ac-teal-soft/60'
                  : 'border-ac-border bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ac-ink tabular-nums">{ver.label}</span>
                {isActive ? (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-ac-teal text-white">
                    Active
                  </span>
                ) : (
                  <button
                    onClick={() => onRestoreVersion(idx)}
                    className="inline-flex items-center gap-1 text-[10px] font-medium text-ac-blue hover:text-ac-blue-hover"
                    title={`Restore ${ver.label}`}
                  >
                    <RotateCcw className="w-3 h-3" /> Restore
                  </button>
                )}
              </div>
              <p className="text-[11px] text-ac-muted mt-0.5 line-clamp-2">{ver.summary}</p>
              <div className="text-[10px] text-slate-400 mt-1 tabular-nums">{ver.timestamp}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
