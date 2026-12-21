import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Download, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { imagesToPdf } from '../../utils/pdfEngine';
import { formatBytes } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

interface ImgItem {
  id: string;
  file: File;
  previewUrl: string;
}

export function JpgToPdfTool() {
  const [items, setItems] = useState<ImgItem[]>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [orientation, setOrientation] = useState<'auto' | 'portrait' | 'landscape'>('auto');
  const [marginPt, setMarginPt] = useState(24);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFiles = (files: File[]) => {
    setResultBlob(null);
    const added = files.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setItems((prev) => [...prev, ...added]);
  };

  const move = (idx: number, delta: number) => {
    const next = idx + delta;
    if (next < 0 || next >= items.length) return;
    setResultBlob(null);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(next, 0, moved);
      return copy;
    });
  };

  const remove = (id: string) => {
    setResultBlob(null);
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleConvert = async () => {
    if (items.length === 0) return;
    setProcessing(true);
    setProgress(0);
    setError(null);
    try {
      const bytes = await imagesToPdf(
        items.map((i) => i.file),
        { pageSize, orientation, marginPt },
        setProgress
      );
      setResultBlob(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }));
    } catch (err) {
      setError(err instanceof Error ? `Conversion failed: ${err.message}` : 'Could not convert images to PDF.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        allowedMimeTypes={['image/jpeg', 'image/png']}
        allowedExtensions={['.jpg', '.jpeg', '.png']}
        multiple
        label="Drop JPG (or PNG) images to build a PDF"
        hint="Upload one or more images, arrange their order, and customize page size and margins."
        onFiles={addFiles}
        error={error}
        onError={setError}
      />

      {items.length > 0 && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <label htmlFor="jpg-pdf-size" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Page Size
              </label>
              <select
                id="jpg-pdf-size"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(e.target.value as 'a4' | 'letter' | 'fit');
                  setResultBlob(null);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
                <option value="fit">Fit to Image</option>
              </select>
            </div>
            <div>
              <label htmlFor="jpg-pdf-orient" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Orientation
              </label>
              <select
                id="jpg-pdf-orient"
                value={orientation}
                disabled={pageSize === 'fit'}
                onChange={(e) => {
                  setOrientation(e.target.value as 'auto' | 'portrait' | 'landscape');
                  setResultBlob(null);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white disabled:opacity-50"
              >
                <option value="auto">Auto (match image)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
            <div>
              <label htmlFor="jpg-pdf-margin" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <span>Margin</span>
                <span className="font-mono tabular-nums">{marginPt} pt</span>
              </label>
              <input
                id="jpg-pdf-margin"
                type="range"
                min={0}
                max={72}
                step={6}
                value={marginPt}
                onChange={(e) => {
                  setMarginPt(Number(e.target.value));
                  setResultBlob(null);
                }}
                className="mt-2 w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              {items.length} image{items.length === 1 ? '' : 's'} queued
            </p>
            <button
              type="button"
              onClick={() => {
                items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
                setItems([]);
                setResultBlob(null);
              }}
              className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear all
            </button>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
            {items.map((item, idx) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
                <img
                  src={item.previewUrl}
                  alt={item.file.name}
                  className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 object-cover bg-white"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{item.file.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Page {idx + 1} · {formatBytes(item.file.size)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${item.file.name} up`}
                    className="rounded p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label={`Move ${item.file.name} down`}
                    className="rounded p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="rounded p-1.5 text-slate-500 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleConvert}
              disabled={processing}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Convert to PDF {processing ? `(${progress}%)` : ''}
            </button>

            {resultBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(resultBlob, 'images-to-pdf.pdf')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PDF ({formatBytes(resultBlob.size)})
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
