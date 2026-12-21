import { useState } from 'react';
import { Download, Loader2, FileText } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { addWatermarkToPdf, getPdfPageCount, type WatermarkOptions } from '../../utils/pdfEngine';
import { formatBytes, parsePageRanges, sanitizeFilename } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

export function PdfWatermarkTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [text, setText] = useState('CONFIDENTIAL');
  const [fontSize, setFontSize] = useState(42);
  const [color, setColor] = useState('#2563EB');
  const [opacity, setOpacity] = useState(0.28);
  const [rotation, setRotation] = useState(45);
  const [position, setPosition] = useState<WatermarkOptions['position']>('center');
  const [pageScope, setPageScope] = useState<'all' | 'custom'>('all');
  const [rangeText, setRangeText] = useState('1');
  const [processing, setProcessing] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setResultBlob(null);
    try {
      const ab = await f.arrayBuffer();
      const count = await getPdfPageCount(ab);
      setFile(f);
      setPdfBytes(ab);
      setPageCount(count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read PDF.');
    }
  };

  const handleApply = async () => {
    if (!pdfBytes || !file) return;
    if (!text.trim()) {
      setError('Enter watermark text before applying.');
      return;
    }
    let pages: number[] | undefined;
    if (pageScope === 'custom') {
      const parsed = parsePageRanges(rangeText, pageCount);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      pages = parsed.pages;
    }
    setError(null);
    setProcessing(true);
    try {
      const out = await addWatermarkToPdf(pdfBytes, {
        text: text.trim(),
        fontSize,
        color,
        opacity,
        rotation,
        position,
        pages,
      });
      setResultBlob(new Blob([out.buffer as ArrayBuffer], { type: 'application/pdf' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply watermark.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        allowedMimeTypes={['application/pdf']}
        allowedExtensions={['.pdf']}
        label="Drop a PDF file to watermark"
        hint="Stamp custom text across all or selected pages with opacity and angle controls."
        onFiles={handleFile}
        error={error}
        onError={setError}
      />

      {file && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 pb-3">
              <FileText className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{file.name}</p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {pageCount} pages · {formatBytes(file.size)}
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="wm-text" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Watermark Text
              </label>
              <input
                id="wm-text"
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="wm-pos" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Position
                </label>
                <select
                  id="wm-pos"
                  value={position}
                  onChange={(e) => setPosition(e.target.value as WatermarkOptions['position'])}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  <option value="center">Center</option>
                  <option value="tile">Tiled Grid</option>
                  <option value="top-left">Top Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="bottom-right">Bottom Right</option>
                </select>
              </div>
              <div>
                <label htmlFor="wm-color" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="wm-color"
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-transparent p-0.5"
                  />
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{color.toUpperCase()}</span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="wm-size" className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Size</span>
                  <span className="font-mono tabular-nums">{fontSize}px</span>
                </label>
                <input id="wm-size" type="range" min={12} max={96} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="mt-2 w-full accent-blue-600" />
              </div>
              <div>
                <label htmlFor="wm-opacity" className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Opacity</span>
                  <span className="font-mono tabular-nums">{Math.round(opacity * 100)}%</span>
                </label>
                <input id="wm-opacity" type="range" min={0.05} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="mt-2 w-full accent-blue-600" />
              </div>
              <div>
                <label htmlFor="wm-rot" className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Rotation</span>
                  <span className="font-mono tabular-nums">{rotation}°</span>
                </label>
                <input id="wm-rot" type="range" min={-90} max={90} step={5} value={rotation} onChange={(e) => setRotation(Number(e.target.value))} className="mt-2 w-full accent-blue-600" />
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">Pages</span>
              <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => setPageScope('all')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    pageScope === 'all' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  All pages ({pageCount})
                </button>
                <button
                  type="button"
                  onClick={() => setPageScope('custom')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    pageScope === 'custom' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Selected pages
                </button>
              </div>
              {pageScope === 'custom' && (
                <input
                  type="text"
                  value={rangeText}
                  onChange={(e) => setRangeText(e.target.value)}
                  placeholder="e.g., 1, 3-5"
                  aria-label="Selected page ranges"
                  className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleApply}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Apply Watermark
              </button>
              {resultBlob && (
                <button
                  type="button"
                  onClick={() => downloadBlob(resultBlob, `${sanitizeFilename(file.name, 'document')}-watermarked.pdf`)}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download PDF ({formatBytes(resultBlob.size)})
                </button>
              )}
            </div>
          </div>

          {/* Live visual placement preview */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-6">
            <p className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">Placement preview (approximate)</p>
            <div className="relative h-80 w-60 overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm select-none">
              <div className="space-y-3 p-5 opacity-25">
                <div className="h-3 w-3/4 rounded bg-slate-400" />
                <div className="h-2 w-full rounded bg-slate-300" />
                <div className="h-2 w-11/12 rounded bg-slate-300" />
                <div className="h-2 w-5/6 rounded bg-slate-300" />
                <div className="mt-6 h-2 w-full rounded bg-slate-300" />
                <div className="h-2 w-10/12 rounded bg-slate-300" />
                <div className="h-2 w-3/4 rounded bg-slate-300" />
              </div>
              <div
                className={`pointer-events-none absolute inset-0 flex p-4 ${
                  position === 'top-left'
                    ? 'items-start justify-start'
                    : position === 'top-right'
                    ? 'items-start justify-end'
                    : position === 'bottom-left'
                    ? 'items-end justify-start'
                    : position === 'bottom-right'
                    ? 'items-end justify-end'
                    : 'items-center justify-center'
                }`}
              >
                {position === 'tile' ? (
                  <div className="grid grid-cols-2 gap-8">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <span
                        key={i}
                        className="font-bold whitespace-nowrap"
                        style={{
                          color,
                          opacity,
                          fontSize: `${Math.max(10, fontSize * 0.3)}px`,
                          transform: `rotate(${-rotation}deg)`,
                        }}
                      >
                        {text || 'WATERMARK'}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span
                    className="font-bold whitespace-nowrap"
                    style={{
                      color,
                      opacity,
                      fontSize: `${Math.max(10, fontSize * 0.4)}px`,
                      transform: `rotate(${-rotation}deg)`,
                    }}
                  >
                    {text || 'WATERMARK'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
