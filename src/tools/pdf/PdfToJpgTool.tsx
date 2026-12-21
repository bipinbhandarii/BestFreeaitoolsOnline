import { useState } from 'react';
import { Download, Loader2, Archive, CheckSquare, Square } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import {
  renderPdfPagesToImages,
  createZipFromNamedBytes,
  type PdfRenderResult,
} from '../../utils/pdfEngine';
import { formatBytes, sanitizeFilename } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

export function PdfToJpgTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [previews, setPreviews] = useState<PdfRenderResult[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [quality, setQuality] = useState(0.85);
  const [scale, setScale] = useState(1.5);
  const [loadingPreviews, setLoadingPreviews] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setPreviews([]);
    setSelected(new Set());
    setLoadingPreviews(true);
    setProgress(0);
    try {
      const ab = await f.arrayBuffer();
      setFile(f);
      setPdfBytes(ab);
      const rendered = await renderPdfPagesToImages(ab, {
        scale: 0.65,
        quality: 0.72,
        onProgress: setProgress,
      });
      setPreviews(rendered);
      setSelected(new Set(rendered.map((r) => r.pageNumber)));
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not render PDF pages: ${err.message}`
          : 'Unable to process this PDF.'
      );
    } finally {
      setLoadingPreviews(false);
    }
  };

  const togglePage = (num: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(num)) next.delete(num);
      else next.add(num);
      return next;
    });
  };

  const exportSelected = async (asZip: boolean) => {
    if (!pdfBytes || !file || selected.size === 0) return;
    setExporting(true);
    setProgress(0);
    setError(null);
    try {
      const pages = Array.from(selected).sort((a, b) => a - b);
      const rendered = await renderPdfPagesToImages(pdfBytes, {
        pages,
        scale,
        quality,
        onProgress: setProgress,
      });
      const base = sanitizeFilename(file.name, 'page');
      if (asZip || rendered.length > 1) {
        const zip = await createZipFromNamedBytes(
          rendered.map((r) => ({ name: `${base}-page-${r.pageNumber}.jpg`, bytes: r.blob }))
        );
        downloadBlob(zip, `${base}-jpgs.zip`);
      } else {
        const single = rendered[0];
        downloadBlob(single.blob, `${base}-page-${single.pageNumber}.jpg`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExporting(false);
    }
  };

  const downloadSinglePage = async (pageNum: number) => {
    if (!pdfBytes || !file) return;
    setError(null);
    try {
      const [rendered] = await renderPdfPagesToImages(pdfBytes, {
        pages: [pageNum],
        scale,
        quality,
      });
      downloadBlob(rendered.blob, `${sanitizeFilename(file.name, 'page')}-page-${pageNum}.jpg`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export page.');
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        allowedMimeTypes={['application/pdf']}
        allowedExtensions={['.pdf']}
        label="Drop a PDF file to convert to JPG"
        hint="Preview every page, select the pages you want, and export JPG images or a ZIP file."
        onFiles={handleFile}
        error={error}
        onError={setError}
      />

      {loadingPreviews && (
        <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" aria-hidden="true" />
          <span>Rendering page previews ({progress}%)...</span>
        </div>
      )}

      {previews.length > 0 && file && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <label htmlFor="pdf-jpg-quality" className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
                <span>JPG Quality</span>
                <span className="font-mono tabular-nums">{Math.round(quality * 100)}%</span>
              </label>
              <input
                id="pdf-jpg-quality"
                type="range"
                min={0.3}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>
            <div>
              <label htmlFor="pdf-jpg-scale" className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
                <span>Resolution Scale</span>
                <span className="font-mono tabular-nums">{scale}x</span>
              </label>
              <input
                id="pdf-jpg-scale"
                type="range"
                min={1}
                max={3}
                step={0.25}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={() => setSelected(new Set(previews.map((p) => p.pageNumber)))}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Select all
              </button>
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
              {selected.size} of {previews.length} page{previews.length === 1 ? '' : 's'} selected · Source {formatBytes(file.size)}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => exportSelected(true)}
                disabled={exporting || selected.size === 0}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Archive className="h-4 w-4" aria-hidden="true" />}
                {selected.size > 1 ? `Download ${selected.size} Pages (ZIP)` : 'Download Selected JPG'}
              </button>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {previews.map((p) => {
              const isSelected = selected.has(p.pageNumber);
              return (
                <div
                  key={p.pageNumber}
                  className={`rounded-xl border p-2.5 transition-colors ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/25'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => togglePage(p.pageNumber)}
                    className="block w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white cursor-pointer"
                    aria-label={`Toggle page ${p.pageNumber}`}
                  >
                    <img
                      src={p.dataUrl}
                      alt={`Preview of PDF page ${p.pageNumber}`}
                      className="h-40 w-full object-contain bg-white"
                    />
                  </button>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => togglePage(p.pageNumber)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                    >
                      {isSelected ? (
                        <CheckSquare className="h-4 w-4 text-blue-600" aria-hidden="true" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      )}
                      Page {p.pageNumber}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadSinglePage(p.pageNumber)}
                      aria-label={`Download page ${p.pageNumber} as JPG`}
                      className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-blue-600 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
