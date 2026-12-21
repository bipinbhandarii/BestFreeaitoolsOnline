import { useState } from 'react';
import { Download, Loader2, Archive, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { compressJpgFile } from '../../utils/imageEngine';
import { createZipFromNamedBytes } from '../../utils/pdfEngine';
import { calcReductionPct, formatBytes, sanitizeFilename } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

interface CompressedItem {
  id: string;
  originalFile: File;
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

export function JpgCompressorTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(0.75);
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [results, setResults] = useState<CompressedItem[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runCompression = async (sourceFiles: File[], q: number, mw: number) => {
    if (sourceFiles.length === 0) return;
    setProcessing(true);
    setError(null);
    try {
      const out: CompressedItem[] = [];
      for (const f of sourceFiles) {
        const res = await compressJpgFile(f, q, mw > 0 ? mw : undefined);
        out.push({
          id: `${f.name}-${Date.now()}-${Math.random()}`,
          originalFile: f,
          ...res,
        });
      }
      setResults(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress JPG.');
    } finally {
      setProcessing(false);
    }
  };

  const handleFiles = (incoming: File[]) => {
    const merged = [...files, ...incoming];
    setFiles(merged);
    runCompression(merged, quality, maxWidth);
  };

  const handleDownloadAll = async () => {
    const zip = await createZipFromNamedBytes(
      results.map((r) => ({
        name: `${sanitizeFilename(r.originalFile.name, 'image')}-compressed.jpg`,
        bytes: r.blob,
      }))
    );
    downloadBlob(zip, 'compressed-jpgs.zip');
  };

  const totalOrig = results.reduce((s, r) => s + r.originalFile.size, 0);
  const totalOut = results.reduce((s, r) => s + r.blob.size, 0);
  const totalSaved = calcReductionPct(totalOrig, totalOut);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,.jpg,.jpeg"
        allowedMimeTypes={['image/jpeg']}
        allowedExtensions={['.jpg', '.jpeg']}
        multiple
        label="Drop JPG images to compress"
        hint="Supports single or batch uploads. Adjust quality and optional max width below."
        onFiles={handleFiles}
        error={error}
        onError={setError}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <label htmlFor="jpg-q" className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>JPEG Quality</span>
            <span className="font-mono tabular-nums">{Math.round(quality * 100)}%</span>
          </label>
          <input
            id="jpg-q"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="mt-2 w-full accent-blue-600"
          />
        </div>
        <div>
          <label htmlFor="jpg-mw" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Max Width (optional)
          </label>
          <select
            id="jpg-mw"
            value={maxWidth}
            onChange={(e) => setMaxWidth(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          >
            <option value={0}>Keep original dimensions</option>
            <option value={1920}>Max 1920px wide</option>
            <option value={1280}>Max 1280px wide</option>
            <option value={800}>Max 800px wide</option>
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button
            type="button"
            disabled={files.length === 0 || processing}
            onClick={() => runCompression(files, quality, maxWidth)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Re-compress
          </button>
          {files.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setResults([]);
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
              Total: <strong>{formatBytes(totalOrig)}</strong> → <strong>{formatBytes(totalOut)}</strong>{' '}
              <span className={totalSaved >= 0 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600 font-semibold'}>
                ({totalSaved >= 0 ? `-${totalSaved}%` : `+${Math.abs(totalSaved)}%`})
              </span>
            </div>
            {results.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadAll}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                Download All (ZIP)
              </button>
            )}
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
            {results.map((item, idx) => {
              const pct = calcReductionPct(item.originalFile.size, item.blob.size);
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                  <img
                    src={item.dataUrl}
                    alt={item.originalFile.name}
                    className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 object-cover bg-white"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{item.originalFile.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.width}×{item.height}px · {formatBytes(item.originalFile.size)} → {formatBytes(item.blob.size)}{' '}
                      <span className={pct >= 0 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600 font-semibold'}>
                        ({pct >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`})
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => downloadBlob(item.blob, `${sanitizeFilename(item.originalFile.name, 'image')}-compressed.jpg`)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.originalFile.name}`}
                      onClick={() => {
                        const nextFiles = files.filter((_, i) => i !== idx);
                        setFiles(nextFiles);
                        setResults((prev) => prev.filter((r) => r.id !== item.id));
                      }}
                      className="rounded p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
