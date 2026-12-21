import { useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Download, Loader2, FileText, RotateCcw } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { mergePdfFiles } from '../../utils/pdfEngine';
import { formatBytes } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

interface MergeItem {
  id: string;
  file: File;
}

export function PdfMergeTool() {
  const [items, setItems] = useState<MergeItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const addFiles = (files: File[]) => {
    setResultBlob(null);
    setItems((prev) => [
      ...prev,
      ...files.map((file) => ({ id: `${file.name}-${Date.now()}-${Math.random()}`, file })),
    ]);
  };

  const move = (idx: number, delta: number) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    setResultBlob(null);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const remove = (id: string) => {
    setResultBlob(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDropReorder = (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) {
      setDragIndex(null);
      return;
    }
    setResultBlob(null);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(dragIndex, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
    setDragIndex(null);
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Add at least two PDF files to merge.');
      return;
    }
    setError(null);
    setProcessing(true);
    setProgress(0);
    setResultBlob(null);
    try {
      const bytes = await mergePdfFiles(
        items.map((i) => i.file),
        (pct, label) => {
          setProgress(pct);
          setStatusLabel(label);
        }
      );
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      setResultBlob(blob);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not merge PDFs: ${err.message}. Encrypted or corrupted PDFs cannot be merged.`
          : 'Failed to merge PDF files.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const totalInputBytes = items.reduce((sum, i) => sum + i.file.size, 0);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        allowedMimeTypes={['application/pdf']}
        allowedExtensions={['.pdf']}
        multiple
        label="Drop PDF files here to merge"
        hint="Select 2 or more PDF files. Reorder them by dragging or using the arrow buttons."
        onFiles={addFiles}
        error={error}
        onError={setError}
      />

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              {items.length} file{items.length === 1 ? '' : 's'} selected · Total {formatBytes(totalInputBytes)}
            </p>
            <button
              type="button"
              onClick={() => {
                setItems([]);
                setResultBlob(null);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear all
            </button>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
            {items.map((item, idx) => (
              <li
                key={item.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropReorder(idx)}
                className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                  dragIndex === idx ? 'bg-blue-50 dark:bg-blue-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums w-6">
                  {idx + 1}.
                </span>
                <FileText className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{item.file.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{formatBytes(item.file.size)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${item.file.name} up`}
                    className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label={`Move ${item.file.name} down`}
                    className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {processing && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  {statusLabel || 'Merging PDFs...'}
                </span>
                <span className="font-mono tabular-nums">{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full bg-blue-600 transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleMerge}
              disabled={processing || items.length < 2}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {processing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              Merge {items.length} PDFs
            </button>

            {resultBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(resultBlob, 'merged-document.pdf')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Merged PDF ({formatBytes(resultBlob.size)})
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
