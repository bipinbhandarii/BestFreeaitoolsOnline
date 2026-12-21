import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { cropImageToBlob, loadImageFromFile } from '../../utils/imageEngine';
import { sanitizeFilename } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

type AspectKey = 'free' | '1:1' | '4:3' | '16:9' | '9:16';

const ASPECT_RATIOS: Record<AspectKey, number | null> = {
  free: null,
  '1:1': 1,
  '4:3': 4 / 3,
  '16:9': 16 / 9,
  '9:16': 9 / 16,
};

interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function ImageCropTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [aspect, setAspect] = useState<AspectKey>('free');
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [crop, setCrop] = useState<CropRect>({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
  const [error, setError] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    kind: 'move' | 'nw' | 'ne' | 'sw' | 'se';
    startX: number;
    startY: number;
    orig: CropRect;
  } | null>(null);

  const applyAspect = (key: AspectKey, el: HTMLImageElement | null) => {
    setAspect(key);
    const ratio = ASPECT_RATIOS[key];
    if (!ratio || !el) return;
    const imgRatio = el.naturalWidth / el.naturalHeight;
    let w = 0.8;
    let h = (w * imgRatio) / ratio;
    if (h > 0.85) {
      h = 0.85;
      w = (h * ratio) / imgRatio;
    }
    setCrop({ x: (1 - w) / 2, y: (1 - h) / 2, width: w, height: h });
  };

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    if (imgUrl) URL.revokeObjectURL(imgUrl);
    try {
      const { img, url } = await loadImageFromFile(f);
      setFile(f);
      setImgEl(img);
      setImgUrl(url);
      setFormat(f.type === 'image/jpeg' ? 'image/jpeg' : 'image/png');
      setCrop({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 });
      setAspect('free');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const getNorm = (e: ReactPointerEvent<HTMLElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const startDrag = (kind: 'move' | 'nw' | 'ne' | 'sw' | 'se') => (e: ReactPointerEvent<HTMLElement>) => {
    e.stopPropagation();
    const pt = getNorm(e);
    stageRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = { kind, startX: pt.x, startY: pt.y, orig: { ...crop } };
  };

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const pt = getNorm(e);
    const dx = pt.x - d.startX;
    const dy = pt.y - d.startY;
    const ratio = ASPECT_RATIOS[aspect];
    const imgRatio = imgEl ? imgEl.naturalWidth / imgEl.naturalHeight : 1;

    if (d.kind === 'move') {
      setCrop({
        ...d.orig,
        x: Math.max(0, Math.min(1 - d.orig.width, d.orig.x + dx)),
        y: Math.max(0, Math.min(1 - d.orig.height, d.orig.y + dy)),
      });
      return;
    }

    let x = d.orig.x;
    let y = d.orig.y;
    let width = d.orig.width;
    let height = d.orig.height;

    if (d.kind === 'se') {
      width = Math.max(0.08, Math.min(1 - x, d.orig.width + dx));
      height = ratio ? (width * imgRatio) / ratio : Math.max(0.08, Math.min(1 - y, d.orig.height + dy));
      if (y + height > 1) {
        height = 1 - y;
        if (ratio) width = (height * ratio) / imgRatio;
      }
    } else if (d.kind === 'sw') {
      const right = d.orig.x + d.orig.width;
      width = Math.max(0.08, Math.min(right, d.orig.width - dx));
      height = ratio ? (width * imgRatio) / ratio : Math.max(0.08, Math.min(1 - y, d.orig.height + dy));
      if (y + height > 1) {
        height = 1 - y;
        if (ratio) width = (height * ratio) / imgRatio;
      }
      x = right - width;
    } else if (d.kind === 'ne') {
      const bottom = d.orig.y + d.orig.height;
      width = Math.max(0.08, Math.min(1 - x, d.orig.width + dx));
      height = ratio ? (width * imgRatio) / ratio : Math.max(0.08, Math.min(bottom, d.orig.height - dy));
      if (height > bottom) {
        height = bottom;
        if (ratio) width = (height * ratio) / imgRatio;
      }
      y = bottom - height;
    } else if (d.kind === 'nw') {
      const right = d.orig.x + d.orig.width;
      const bottom = d.orig.y + d.orig.height;
      width = Math.max(0.08, Math.min(right, d.orig.width - dx));
      height = ratio ? (width * imgRatio) / ratio : Math.max(0.08, Math.min(bottom, d.orig.height - dy));
      if (height > bottom) {
        height = bottom;
        if (ratio) width = (height * ratio) / imgRatio;
      }
      x = right - width;
      y = bottom - height;
    }

    setCrop({
      x: Math.max(0, x),
      y: Math.max(0, y),
      width: Math.min(1 - Math.max(0, x), width),
      height: Math.min(1 - Math.max(0, y), height),
    });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const handleDownload = async () => {
    if (!imgEl || !file) return;
    try {
      const { blob } = await cropImageToBlob(imgEl, crop, format, 0.92);
      const ext = format === 'image/jpeg' ? 'jpg' : 'png';
      downloadBlob(blob, `${sanitizeFilename(file.name, 'image')}-cropped.${ext}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Crop export failed.');
    }
  };

  const outW = imgEl ? Math.round(crop.width * imgEl.naturalWidth) : 0;
  const outH = imgEl ? Math.round(crop.height * imgEl.naturalHeight) : 0;

  return (
    <div className="space-y-6">
      {!imgUrl ? (
        <FileDropzone
          accept="image/jpeg,image/png,.jpg,.jpeg,.png"
          allowedMimeTypes={['image/jpeg', 'image/png']}
          allowedExtensions={['.jpg', '.jpeg', '.png']}
          label="Drop a JPG or PNG image to crop"
          hint="Interactive drag & resize handles with 1:1, 4:3, 16:9, 9:16, and Free aspect presets."
          onFiles={handleFile}
          error={error}
          onError={setError}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
              {(['free', '1:1', '4:3', '16:9', '9:16'] as AspectKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => applyAspect(key, imgEl)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    aspect === key
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {key === 'free' ? 'Free' : key}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}
                aria-label="Output format"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
              >
                <option value="image/png">Export PNG</option>
                <option value="image/jpeg">Export JPG</option>
              </select>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download ({outW}×{outH}px)
              </button>
              <button
                type="button"
                onClick={() => {
                  if (imgUrl) URL.revokeObjectURL(imgUrl);
                  setImgUrl(null);
                  setImgEl(null);
                  setFile(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                New image
              </button>
            </div>
          </div>

          <div className="flex justify-center overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900/90 p-4">
            <div
              ref={stageRef}
              onPointerMove={onMove}
              onPointerUp={endDrag}
              className="relative inline-block max-w-full select-none touch-none"
            >
              <img
                src={imgUrl}
                alt="Image crop workspace"
                draggable={false}
                className="block max-h-[520px] max-w-full object-contain opacity-45"
              />

              {/* Highlighted crop box */}
              <div
                onPointerDown={startDrag('move')}
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.width * 100}%`,
                  height: `${crop.height * 100}%`,
                }}
                className="absolute cursor-move border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]"
              >
                {/* Rule-of-thirds guides */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border border-white/25" />
                  ))}
                </div>
                {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
                  <button
                    key={corner}
                    type="button"
                    aria-label={`Resize crop ${corner}`}
                    onPointerDown={startDrag(corner)}
                    className={`absolute h-4 w-4 rounded-sm border-2 border-white bg-blue-600 cursor-nwse-resize ${
                      corner === 'nw' ? '-left-2 -top-2' : ''
                    } ${corner === 'ne' ? '-right-2 -top-2 cursor-nesw-resize' : ''} ${
                      corner === 'sw' ? '-bottom-2 -left-2 cursor-nesw-resize' : ''
                    } ${corner === 'se' ? '-bottom-2 -right-2' : ''}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
}
