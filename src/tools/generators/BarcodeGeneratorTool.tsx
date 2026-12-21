import { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { Download, AlertCircle } from 'lucide-react';
import { validateBarcodeInput } from '../../utils/format';
import { downloadBlob, downloadTextFile } from '../../utils/download';

type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPC' | 'CODE39' | 'ITF14';

const FORMAT_DEFAULTS: Record<BarcodeFormat, string> = {
  CODE128: 'BESTFREE-2026',
  EAN13: '4006381333931',
  UPC: '036000291452',
  CODE39: 'ITEM-1042',
  ITF14: '10012345678902',
};

export function BarcodeGeneratorTool() {
  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [value, setValue] = useState(FORMAT_DEFAULTS.CODE128);
  const [lineColor, setLineColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [showText, setShowText] = useState(true);
  const [barWidth, setBarWidth] = useState(2);
  const [barHeight, setBarHeight] = useState(80);
  const [error, setError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const check = validateBarcodeInput(value, format);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    if (!svgRef.current) return;
    try {
      JsBarcode(svgRef.current, value.trim(), {
        format,
        lineColor,
        background: bgColor,
        width: barWidth,
        height: barHeight,
        displayValue: showText,
        margin: 12,
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to encode barcode with current format.');
    }
  }, [value, format, lineColor, bgColor, showText, barWidth, barHeight]);

  const handleDownloadSvg = () => {
    if (!svgRef.current || error) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgRef.current);
    downloadTextFile(svgStr, `barcode-${format.toLowerCase()}.svg`, 'image/svg+xml;charset=utf-8');
  };

  const handleDownloadPng = () => {
    if (!svgRef.current || error) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgRef.current);
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(200, img.naturalWidth * 2);
      canvas.height = Math.max(100, img.naturalHeight * 2);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((b) => {
          if (b) downloadBlob(b, `barcode-${format.toLowerCase()}.png`);
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <div>
          <label htmlFor="bc-fmt" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Barcode Format
          </label>
          <select
            id="bc-fmt"
            value={format}
            onChange={(e) => {
              const next = e.target.value as BarcodeFormat;
              setFormat(next);
              setValue(FORMAT_DEFAULTS[next]);
            }}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
          >
            <option value="CODE128">CODE128 (general text & numbers)</option>
            <option value="EAN13">EAN-13 (12 or 13 digits)</option>
            <option value="UPC">UPC-A (11 or 12 digits)</option>
            <option value="CODE39">CODE39 (uppercase A–Z, 0–9)</option>
            <option value="ITF14">ITF-14 (13 or 14 digits)</option>
          </select>
        </div>

        <div>
          <label htmlFor="bc-val" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Barcode Value
          </label>
          <input
            id="bc-val"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
          />
          {error && (
            <p role="alert" className="mt-2 flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bc-w" className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Bar Width</span>
              <span className="font-mono tabular-nums">{barWidth}</span>
            </label>
            <input id="bc-w" type="range" min={1} max={4} step={0.5} value={barWidth} onChange={(e) => setBarWidth(Number(e.target.value))} className="mt-2 w-full accent-blue-600" />
          </div>
          <div>
            <label htmlFor="bc-h" className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Height</span>
              <span className="font-mono tabular-nums">{barHeight}px</span>
            </label>
            <input id="bc-h" type="range" min={40} max={150} step={10} value={barHeight} onChange={(e) => setBarHeight(Number(e.target.value))} className="mt-2 w-full accent-blue-600" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <input type="color" id="bc-fg" value={lineColor} onChange={(e) => setLineColor(e.target.value)} className="h-9 w-11 cursor-pointer rounded border border-slate-300 dark:border-slate-700" />
            <label htmlFor="bc-fg" className="text-xs font-medium text-slate-700 dark:text-slate-300">Bar Color</label>
          </div>
          <div className="flex items-center gap-2">
            <input type="color" id="bc-bg" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-11 cursor-pointer rounded border border-slate-300 dark:border-slate-700" />
            <label htmlFor="bc-bg" className="text-xs font-medium text-slate-700 dark:text-slate-300">Background</label>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
          <input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} className="h-4 w-4 accent-blue-600" />
          <span>Display human-readable text below bars</span>
        </label>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={Boolean(error)}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PNG
          </button>
          <button
            type="button"
            disabled={Boolean(error)}
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download SVG
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 overflow-x-auto">
        <svg ref={svgRef} className={error ? 'opacity-20' : 'max-w-full rounded shadow-xs'} aria-label="Generated barcode preview" />
      </div>
    </div>
  );
}
