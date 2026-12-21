import { useState } from 'react';
import { Download, Loader2, Archive, FileText } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import {
  getPdfPageCount,
  extractPdfPagesAsSingle,
  splitPdfIntoIndividualFiles,
  createZipFromNamedBytes,
} from '../../utils/pdfEngine';
import { formatBytes, parsePageRanges, sanitizeFilename } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

type SplitMode = 'range-single' | 'range-individual' | 'all-individual';

export function PdfSplitTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<SplitMode>('range-single');
  const [rangeInput, setRangeInput] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [outputs, setOutputs] = useState<Array<{ name: string; blob: Blob }>>([]);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setOutputs([]);
    try {
      const ab = await f.arrayBuffer();
      const count = await getPdfPageCount(ab);
      setFile(f);
      setPdfBytes(ab);
      setPageCount(count);
      setRangeInput(count > 1 ? `1-${Math.min(count, 2)}` : '1');
    } catch (err) {
      setFile(null);
      setPdfBytes(null);
      setPageCount(0);
      setError(
        err instanceof Error
          ? `Could not read PDF: ${err.message}. Encrypted PDFs are not supported.`
          : 'Unable to load PDF.'
      );
    }
  };

  const handleSplit = async () => {
    if (!pdfBytes || !file) return;
    setError(null);
    setOutputs([]);

    const baseName = sanitizeFilename(file.name, 'split');
    let selectedPages: number[] = [];

    if (mode === 'all-individual') {
      selectedPages = Array.from({ length: pageCount }, (_, i) => i + 1);
    } else {
      const parsed = parsePageRanges(rangeInput, pageCount);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      selectedPages = parsed.pages;
    }

    setProcessing(true);
    setProgress(10);
    try {
      if (mode === 'range-single') {
        const bytes = await extractPdfPagesAsSingle(pdfBytes, selectedPages);
        setOutputs([
          {
            name: `${baseName}-extracted.pdf`,
            blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }),
          },
        ]);
        setProgress(100);
      } else {
        const list = await splitPdfIntoIndividualFiles(pdfBytes, selectedPages, baseName, setProgress);
        setOutputs(
          list.map((item) => ({
            name: item.name,
            blob: new Blob([item.bytes.buffer as ArrayBuffer], { type: 'application/pdf' }),
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    if (outputs.length === 0 || !file) return;
    const zipBlob = await createZipFromNamedBytes(outputs.map((o) => ({ name: o.name, bytes: o.blob })));
    downloadBlob(zipBlob, `${sanitizeFilename(file.name, 'split')}-pages.zip`);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        allowedMimeTypes={['application/pdf']}
        allowedExtensions={['.pdf']}
        label="Drop a PDF file to split"
        hint="Extract page ranges or split every page into its own PDF file."
        onFiles={handleFile}
        error={error}
        onError={setError}
      />

      {file && pageCount > 0 && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <FileText className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900 dark:text-white">{file.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {pageCount} page{pageCount === 1 ? '' : 's'} · {formatBytes(file.size)}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-900 dark:text-white">Split mode</label>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
              {(
                [
                  { id: 'range-single', label: 'Extract range to 1 PDF' },
                  { id: 'range-individual', label: 'Extract selected individually' },
                  { id: 'all-individual', label: 'Split every page' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setOutputs([]);
                    setError(null);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    mode === tab.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {mode !== 'all-individual' && (
            <div className="max-w-md space-y-1.5">
              <label htmlFor="split-range" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Page range (1 to {pageCount})
              </label>
              <input
                id="split-range"
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder="e.g., 1-3, 5"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Separate pages or ranges with commas, such as 1-3, 5.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSplit}
              disabled={processing}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Split PDF {processing ? `(${progress}%)` : ''}
            </button>

            {outputs.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadZip}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                Download All as ZIP ({outputs.length})
              </button>
            )}
          </div>

          {outputs.length > 0 && (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
              {outputs.map((out) => (
                <li key={out.name} className="flex items-center justify-between gap-4 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{out.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{formatBytes(out.blob.size)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(out.blob, out.name)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
