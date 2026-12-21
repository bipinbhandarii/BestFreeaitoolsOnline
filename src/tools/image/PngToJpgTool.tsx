import { useState } from 'react';
import { Download, Loader2, Archive } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { convertPngToJpg } from '../../utils/imageEngine';
import { createZipFromNamedBytes } from '../../utils/pdfEngine';
import { formatBytes, sanitizeFilename } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

interface ConvertedItem {
  id: string;
  originalFile: File;
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

export function PngToJpgTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [quality, setQuality] = useState(0.9);
  const [results, setResults] = useState<ConvertedItem[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runConvert = async (src: File[], bg: string, q: number) => {
    if (src.length === 0) return;
    setProcessing(true);
    setError(null);
    try {
      const list: ConvertedItem[] = [];
      for (const f of src) {
        const res = await convertPngToJpg(f, bg, q);
        list.push({ id: `${f.name}-${Date.now()}-${Math.random()}`, originalFile: f, ...res });
      }
      setResults(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleFiles = (incoming: File[]) => {
    const merged = [...files, ...incoming];
    setFiles(merged);
    runConvert(merged, bgColor, quality);
  };

  const downloadZip = async () => {
    const zip = await createZipFromNamedBytes(
      results.map((r) => ({
        name: `${sanitizeFilename(r.originalFile.name, 'image')}.jpg`,
        bytes: r.blob,
      }))
    );
    downloadBlob(zip, 'png-to-jpg.zip');
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,.png"
        allowedMimeTypes={['image/png']}
        allowedExtensions={['.png']}
        multiple
        label="Drop PNG images to convert to JPG"
        hint="Pick a matte background color for transparent PNG areas and adjust output quality."
        onFiles={handleFiles}
        error={error}
        onError={setError}
      />

      <div className="grid gap-4 sm:grid-cols-3 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <label htmlFor="p2j-bg" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Background Color
          </label>
          <div className="flex items-center gap-2">
            <input
              id="p2j-bg"
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-transparent p-0.5"
            />
            <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{bgColor.toUpperCase()}</span>
          </div>
        </div>
        <div>
          <label htmlFor="p2j-q" className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>JPG Quality</span>
            <span className="font-mono tabular-nums">{Math.round(quality * 100)}%</span>
          </label>
          <input
            id="p2j-q"
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="mt-2 w-full accent-blue-600"
          />
        </div>
        <div className="flex items-end gap-2">
          <button
            type="button"
            disabled={files.length === 0 || processing}
            onClick={() => runConvert(files, bgColor, quality)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Convert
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
            {results.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                <img
                  src={r.dataUrl}
                  alt={r.originalFile.name}
                  className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 object-contain bg-white"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{r.originalFile.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {r.width}×{r.height}px · PNG {formatBytes(r.originalFile.size)} → JPG {formatBytes(r.blob.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlob(r.blob, `${sanitizeFilename(r.originalFile.name, 'image')}.jpg`)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download JPG
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
