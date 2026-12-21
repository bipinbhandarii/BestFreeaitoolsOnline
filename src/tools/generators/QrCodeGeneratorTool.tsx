import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, AlertCircle } from 'lucide-react';
import { validateHttpUrl } from '../../utils/format';
import { downloadDataUrl, downloadTextFile } from '../../utils/download';

export function QrCodeGeneratorTool() {
  const [urlInput, setUrlInput] = useState('https://bestfreeaitools.online');
  const [fgColor, setFgColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [size, setSize] = useState(320);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const check = validateHttpUrl(urlInput);
    if (!check.valid) {
      setError(check.error);
      setPngUrl(null);
      setSvgMarkup(null);
      return;
    }
    setError(null);
    let cancelled = false;
    Promise.all([
      QRCode.toDataURL(check.normalized, {
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
      }),
      QRCode.toString(check.normalized, {
        type: 'svg',
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
      }),
    ])
      .then(([dataUrl, svg]) => {
        if (cancelled) return;
        setPngUrl(dataUrl);
        setSvgMarkup(svg);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to generate QR code.');
      });
    return () => {
      cancelled = true;
    };
  }, [urlInput, fgColor, bgColor, size]);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-5">
        <div>
          <label htmlFor="qr-url" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Website URL
          </label>
          <input
            id="qr-url"
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />
          {error && (
            <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="qr-fg" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Foreground Color
            </label>
            <div className="flex items-center gap-2">
              <input
                id="qr-fg"
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-transparent p-0.5"
              />
              <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{fgColor.toUpperCase()}</span>
            </div>
          </div>
          <div>
            <label htmlFor="qr-bg" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Background Color
            </label>
            <div className="flex items-center gap-2">
              <input
                id="qr-bg"
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-transparent p-0.5"
              />
              <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{bgColor.toUpperCase()}</span>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="qr-size" className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>Export Size</span>
            <span className="font-mono tabular-nums">{size} × {size} px</span>
          </label>
          <input
            id="qr-size"
            type="range"
            min={160}
            max={1024}
            step={32}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="mt-2 w-full accent-blue-600"
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={!pngUrl}
            onClick={() => pngUrl && downloadDataUrl(pngUrl, 'qr-code.png')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PNG
          </button>
          <button
            type="button"
            disabled={!svgMarkup}
            onClick={() => svgMarkup && downloadTextFile(svgMarkup, 'qr-code.svg', 'image/svg+xml;charset=utf-8')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download SVG
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-8">
        {pngUrl ? (
          <img
            src={pngUrl}
            alt={`QR code for ${urlInput}`}
            className="h-64 w-64 rounded-lg border border-slate-200 dark:border-slate-700 object-contain shadow-sm"
          />
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">Enter a valid website URL to preview your QR code.</p>
        )}
      </div>
    </div>
  );
}
