import React, { useRef, useState } from 'react';
import { UploadCloud, AlertTriangle } from 'lucide-react';

interface DocumentUploadProps {
  onFileSelected: (file: File) => void;
  compact?: boolean;
}

const MAX_SIZE_MB = 20;

export const DocumentUpload: React.FC<DocumentUploadProps> = ({ onFileSelected, compact = false }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndEmit = (file: File | undefined) => {
    if (!file) return;
    setError(null);

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.docx')) {
      setError('MVP supports .docx files only. PDF, TXT, and XLSX adapters are planned.');
      return;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File exceeds ${MAX_SIZE_MB} MB limit.`);
      return;
    }

    onFileSelected(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndEmit(e.dataTransfer.files?.[0]);
  };

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`rounded-md border border-dashed cursor-pointer transition-colors text-center ${
          compact ? 'px-3 py-3' : 'px-3 py-4'
        } ${
          isDragging
            ? 'border-ac-cyan bg-ac-teal-soft'
            : 'border-ac-border-strong bg-ac-canvas hover:border-ac-teal hover:bg-ac-teal-soft/50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => {
            validateAndEmit(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <UploadCloud className="w-5 h-5 mx-auto text-ac-teal mb-1.5" />
        <p className="text-xs font-medium text-ac-ink">Drop .DOCX or click to browse</p>
        <p className="text-[11px] text-ac-muted mt-0.5">Original kept safe · Max {MAX_SIZE_MB} MB</p>
      </div>

      {error && (
        <div className="mt-2 flex items-start gap-1.5 text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-md px-2.5 py-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
