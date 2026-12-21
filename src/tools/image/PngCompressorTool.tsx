import { useState } from 'react';
import { Download, Loader2, Archive } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { optimizePngFile } from '../../utils/imageEngine';
import { createZipFromNamedBytes } from '../../utils/pdfEngine';
import { calcReductionPct, formatBytes, sanitizeFilename } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

interface PngResult {
  id: string;
  originalFile: File;
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

export function PngCompressorTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [level, setLevel] = useState<'lossless' | 'balanced' | 'strong'>('balanced');
  const [scalePct, setScalePct] = useState(100);
  const [results, setResults] = useState<PngResult[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runOptimize = async (src: File[], lvl: 'lossless' | 'balanced' | 'strong', scale: number) => {
    if (src.length === 0) return;
    setProcessing(true);
    setError(null);
    try {
      const list: PngResult[] = [];
      for (const f of src) {
        const res = await optimizePngFile(f, lvl, scale);
        list.push({ id: `${f.name}-${Date.now()}-${Math.random()}`, originalFile: f, ...res });
      }
      setResults(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to optimize PNG.');
    } finally {
      setProcessing(false);
    }
  };

  const handleFiles = (incoming: File[]) => {
    const merged = [...files, ...incoming];
    setFiles(merged);
    runOptimize(merged, level, scalePct);
  };

  const downloadZip = async () => {
    const zip = await createZipFromNamedBytes(
      results.map((r) => ({
        name: `${sanitizeFilename(r.originalFile.name, 'image')}-optimized.png`,
        bytes: r.blob,
      }))
    );
    downloadBlob(zip, 'optimized-pngs.zip');
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,.png"
        allowedMimeTypes={['image/png']}
        allowedExtensions={['.png']}
        multiple
        label="Drop PNG images to optimize"
        hint="Preserves alpha transparency while reducing color complexity or dimensions."
        onFiles={handleFiles}
        error={error}
        onError={setError}
      />

      <div className="grid gap-4 sm:grid-cols-3 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <label htmlFor="png-level" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Optimization Level
          </label>
          <select
            id="png-level"
            value={level}
            onChange={(e) => setLevel(e.target.value as 'lossless' | 'balanced' | 'strong')}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          >
            <option value="lossless">Lossless re-encode</option>
            <option value="balanced">Balanced color reduction</option>
            <option value="strong">Strong color reduction</option>
          </select>
        </div>
        <div>
          <label htmlFor="png-scale" className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>Scale Dimensions</span>
            <span className="font-mono tabular-nums">{scalePct}%</span>
          </label>
          <input
            id="png-scale"
            type="range"
            min={25}
            max={100}
            step={5}
            value={scalePct}
            onChange={(e) => setScalePct(Number(e.target.value))}
            className="mt-2 w-full accent-blue-600"
          />
        </div>
        <div className="flex items-end gap-2">
          <button
            type="button"
            disabled={files.length === 0 || processing}
            onClick={() => runOptimize(files, level, scalePct)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Optimize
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
          {results.length > 1 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={downloadZip}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                Download All (ZIP)
              </button>
            </div>
          )}

          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
            {results.map((r) => {
              const pct = calcReductionPct(r.originalFile.size, r.blob.size);
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                  <div className="checkerboard h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                    <img src={r.dataUrl} alt={r.originalFile.name} className="h-full w-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{r.originalFile.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {r.width}×{r.height}px · {formatBytes(r.originalFile.size)} → {formatBytes(r.blob.size)}{' '}
                      <span className={pct >= 0 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600 font-semibold'}>
                        ({pct >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`})
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(r.blob, `${sanitizeFilename(r.originalFile.name, 'image')}-optimized.png`)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
