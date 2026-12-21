import { useState } from 'react';
import { Download, Loader2, Info, FileText } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { compressPdf } from '../../utils/pdfEngine';
import { calcReductionPct, formatBytes, sanitizeFilename } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

type CompressionMode = 'lossless' | 'balanced' | 'strong';

export function PdfCompressTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [mode, setMode] = useState<CompressionMode>('lossless');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [result, setResult] = useState<{ blob: Blob; note: string } | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setResult(null);
    try {
      const ab = await f.arrayBuffer();
      setFile(f);
      setPdfBytes(ab);
    } catch {
      setError('Could not read the selected PDF file.');
    }
  };

  const handleCompress = async () => {
    if (!pdfBytes) return;
    setError(null);
    setResult(null);
    setProcessing(true);
    setProgress(0);
    try {
      const { outputBytes, note } = await compressPdf(pdfBytes, mode, (pct, label) => {
        setProgress(pct);
        setStatusLabel(label);
      });
      setResult({
        blob: new Blob([outputBytes.buffer as ArrayBuffer], { type: 'application/pdf' }),
        note,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? `Compression failed: ${err.message}`
          : 'Could not compress this PDF.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const reduction = file && result ? calcReductionPct(file.size, result.blob.size) : 0;

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        allowedMimeTypes={['application/pdf']}
        allowedExtensions={['.pdf']}
        label="Drop a PDF file to analyze & compress"
        hint="Compare true original and output file sizes before downloading."
        onFiles={handleFile}
        error={error}
        onError={setError}
      />

      {file && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <FileText className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-900 dark:text-white">{file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Original size: {formatBytes(file.size)}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                {
                  id: 'lossless',
                  title: 'Lossless Cleanup',
                  desc: 'Rebuilds PDF object streams. Preserves crisp selectable text and vector sharpness.',
                },
                {
                  id: 'balanced',
                  title: 'Balanced Raster',
                  desc: 'Re-encodes pages as 1.3x JPEG (68% quality). Best for heavy scanned PDFs. Text becomes images.',
                },
                {
                  id: 'strong',
                  title: 'Strong Raster',
                  desc: 'Smallest size at 1.0x JPEG (45% quality). Noticeable softness on small text; text becomes images.',
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id);
                  setResult(null);
                }}
                className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  mode === opt.id
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{opt.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{opt.desc}</p>
              </button>
            ))}
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Browser compression honesty note: Already-optimized or text-only PDFs may shrink very little or even grow if rasterized. Always check the actual byte comparison below before keeping the result.
            </span>
          </div>

          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>{statusLabel || 'Compressing...'}</span>
                <span className="font-mono tabular-nums">{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full bg-blue-600 transition-all duration-150" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleCompress}
            disabled={processing}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Compress PDF
          </button>

          {result && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Original Size</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                    {formatBytes(file.size)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Output Size</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                    {formatBytes(result.blob.size)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Actual Change</p>
                  <p
                    className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                      reduction > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {reduction > 0 ? `-${reduction}% smaller` : reduction === 0 ? '0% change' : `+${Math.abs(reduction)}% larger`}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{result.note}</p>
              {reduction <= 0 && (
                <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                  This file did not shrink in the selected mode. Keep your original PDF or try a stronger raster option for scanned documents.
                </p>
              )}
              <button
                type="button"
                onClick={() => downloadBlob(result.blob, `${sanitizeFilename(file.name, 'document')}-compressed.pdf`)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Output PDF
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
