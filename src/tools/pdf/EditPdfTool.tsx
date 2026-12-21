import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ChangeEvent } from 'react';
import {
  MousePointer2,
  Type,
  Pen,
  Square,
  Circle,
  Highlighter,
  ImagePlus,
  Signature,
  Undo2,
  Redo2,
  Trash2,
  Download,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Info,
  X,
} from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import {
  getPdfPageCount,
  renderPdfPageToCanvas,
  exportAnnotatedPdf,
  type PdfAnnotation,
} from '../../utils/pdfEngine';
import { sanitizeFilename } from '../../utils/format';
import { downloadBlob } from '../../utils/download';

type EditorMode = 'select' | 'text' | 'pen' | 'rect' | 'ellipse' | 'highlight';

export function EditPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageImage, setPageImage] = useState<string | null>(null);
  const [pageAspect, setPageAspect] = useState(0.707);
  const [loadingPage, setLoadingPage] = useState(false);

  const [mode, setMode] = useState<EditorMode>('select');
  const [color, setColor] = useState('#2563EB');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [fontSize, setFontSize] = useState(18);
  const [textDraft, setTextDraft] = useState('Added note');

  const [annotations, setAnnotations] = useState<PdfAnnotation[]>([]);
  const [past, setPast] = useState<PdfAnnotation[][]>([]);
  const [future, setFuture] = useState<PdfAnnotation[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [drawingPoints, setDrawingPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [dragState, setDragState] = useState<{
    id: string;
    kind: 'move' | 'resize';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);
  const [shapeStart, setShapeStart] = useState<{ x: number; y: number } | null>(null);
  const [shapeCurrent, setShapeCurrent] = useState<{ x: number; y: number } | null>(null);

  const [sigOpen, setSigOpen] = useState(false);
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sigDrawing = useRef(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const commit = (next: PdfAnnotation[]) => {
    setPast((p) => [...p.slice(-39), annotations]);
    setFuture([]);
    setAnnotations(next);
  };

  const undo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [annotations, ...f]);
    setAnnotations(prev);
    setSelectedId(null);
  };

  const redo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, annotations]);
    setAnnotations(next);
    setSelectedId(null);
  };

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setAnnotations([]);
    setPast([]);
    setFuture([]);
    setSelectedId(null);
    try {
      const ab = await f.arrayBuffer();
      const count = await getPdfPageCount(ab);
      setFile(f);
      setPdfBytes(ab);
      setPageCount(count);
      setCurrentPage(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open PDF.');
    }
  };

  useEffect(() => {
    if (!pdfBytes || currentPage < 1) return;
    let cancelled = false;
    setLoadingPage(true);
    renderPdfPageToCanvas(pdfBytes, currentPage, 1.35)
      .then((res) => {
        if (cancelled) return;
        setPageImage(res.dataUrl);
        setPageAspect(res.widthPt / res.heightPt);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to render page.');
      })
      .finally(() => {
        if (!cancelled) setLoadingPage(false);
      });
    return () => {
      cancelled = true;
    };
  }, [pdfBytes, currentPage]);

  const getNormPoint = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const pt = getNormPoint(e);

    if (mode === 'select') {
      setSelectedId(null);
      return;
    }

    if (mode === 'text') {
      const newAnn: PdfAnnotation = {
        id: `txt-${Date.now()}`,
        page: currentPage,
        type: 'text',
        x: Math.min(0.75, pt.x),
        y: Math.min(0.92, pt.y),
        width: 0.24,
        height: 0.06,
        text: textDraft.trim() || 'Text annotation',
        fontSize,
        color,
      };
      commit([...annotations, newAnn]);
      setSelectedId(newAnn.id);
      setMode('select');
      return;
    }

    if (mode === 'pen') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrawingPoints([pt]);
      return;
    }

    if (mode === 'rect' || mode === 'ellipse' || mode === 'highlight') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setShapeStart(pt);
      setShapeCurrent(pt);
    }
  };

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const pt = getNormPoint(e);

    if (dragState) {
      const dx = pt.x - dragState.startX;
      const dy = pt.y - dragState.startY;
      setAnnotations((prev) =>
        prev.map((ann) => {
          if (ann.id !== dragState.id || ann.type === 'pen') return ann;
          if (dragState.kind === 'move') {
            return {
              ...ann,
              x: Math.max(0, Math.min(1 - ann.width, dragState.origX + dx)),
              y: Math.max(0, Math.min(1 - ann.height, dragState.origY + dy)),
            };
          }
          return {
            ...ann,
            width: Math.max(0.04, Math.min(1 - ann.x, dragState.origW + dx)),
            height: Math.max(0.03, Math.min(1 - ann.y, dragState.origH + dy)),
          };
        })
      );
      return;
    }

    if (mode === 'pen' && drawingPoints.length > 0) {
      setDrawingPoints((prev) => [...prev, pt]);
      return;
    }

    if (shapeStart) {
      setShapeCurrent(pt);
    }
  };

  const handleStagePointerUp = () => {
    if (dragState) {
      setPast((p) => [...p.slice(-39), annotations]);
      setDragState(null);
      return;
    }

    if (mode === 'pen' && drawingPoints.length >= 2) {
      const newAnn: PdfAnnotation = {
        id: `pen-${Date.now()}`,
        page: currentPage,
        type: 'pen',
        points: drawingPoints,
        color,
        strokeWidth,
      };
      commit([...annotations, newAnn]);
      setDrawingPoints([]);
      return;
    }
    setDrawingPoints([]);

    if (shapeStart && shapeCurrent && (mode === 'rect' || mode === 'ellipse' || mode === 'highlight')) {
      const x = Math.min(shapeStart.x, shapeCurrent.x);
      const y = Math.min(shapeStart.y, shapeCurrent.y);
      const width = Math.abs(shapeCurrent.x - shapeStart.x);
      const height = Math.abs(shapeCurrent.y - shapeStart.y);
      if (width > 0.01 && height > 0.01) {
        const newAnn: PdfAnnotation = {
          id: `${mode}-${Date.now()}`,
          page: currentPage,
          type: mode,
          x,
          y,
          width,
          height,
          color: mode === 'highlight' ? '#FACC15' : color,
          strokeWidth,
          opacity: mode === 'highlight' ? 0.35 : 1,
        };
        commit([...annotations, newAnn]);
        setSelectedId(newAnn.id);
      }
      setShapeStart(null);
      setShapeCurrent(null);
    }
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const newAnn: PdfAnnotation = {
        id: `img-${Date.now()}`,
        page: currentPage,
        type: 'image',
        x: 0.25,
        y: 0.25,
        width: 0.28,
        height: 0.18,
        dataUrl: reader.result,
      };
      commit([...annotations, newAnn]);
      setSelectedId(newAnn.id);
      setMode('select');
    };
    reader.readAsDataURL(f);
    e.target.value = '';
  };

  const clearSignaturePad = () => {
    const c = sigCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx?.clearRect(0, 0, c.width, c.height);
  };

  const addSignatureFromPad = () => {
    const c = sigCanvasRef.current;
    if (!c) return;
    const dataUrl = c.toDataURL('image/png');
    const newAnn: PdfAnnotation = {
      id: `sig-${Date.now()}`,
      page: currentPage,
      type: 'signature',
      x: 0.3,
      y: 0.72,
      width: 0.28,
      height: 0.1,
      dataUrl,
    };
    commit([...annotations, newAnn]);
    setSelectedId(newAnn.id);
    setSigOpen(false);
    setMode('select');
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    commit(annotations.filter((a) => a.id !== selectedId));
    setSelectedId(null);
  };

  const handleExport = async () => {
    if (!pdfBytes || !file) return;
    setSaving(true);
    setError(null);
    try {
      const out = await exportAnnotatedPdf(pdfBytes, annotations);
      downloadBlob(
        new Blob([out.buffer as ArrayBuffer], { type: 'application/pdf' }),
        `${sanitizeFilename(file.name, 'document')}-edited.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? `Export failed: ${err.message}` : 'Failed to save PDF.');
    } finally {
      setSaving(false);
    }
  };

  const pageAnns = annotations.filter((a) => a.page === currentPage);
  const selectedAnn = annotations.find((a) => a.id === selectedId);

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-3 text-xs leading-relaxed text-blue-900 dark:text-blue-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          <strong>Annotation & overlay editor:</strong> Add new text boxes, drawings, shapes, highlights, signatures, and images on top of your PDF. Existing embedded PDF text is preserved as-is and cannot be reflowed in-place.
        </span>
      </div>

      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          allowedMimeTypes={['application/pdf']}
          allowedExtensions={['.pdf']}
          label="Drop a PDF file to annotate & sign"
          hint="Add text, freehand pen strokes, shapes, highlights, signatures, or images."
          onFiles={handleFile}
          error={error}
          onError={setError}
        />
      ) : (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
            {(
              [
                { id: 'select', label: 'Select', icon: MousePointer2 },
                { id: 'text', label: 'Text', icon: Type },
                { id: 'pen', label: 'Pen', icon: Pen },
                { id: 'rect', label: 'Rectangle', icon: Square },
                { id: 'ellipse', label: 'Circle', icon: Circle },
                { id: 'highlight', label: 'Highlight', icon: Highlighter },
              ] as const
            ).map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setMode(tool.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    mode === tool.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tool.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSigOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Signature className="h-3.5 w-3.5" aria-hidden="true" />
              Signature
            </button>

            <button
              type="button"
              onClick={() => imgInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Image
            </button>
            <input ref={imgInputRef} type="file" accept="image/png,image/jpeg" onChange={handleImageUpload} className="sr-only" />

            <div className="h-5 w-px bg-slate-300 dark:bg-slate-700 mx-1 hidden sm:block" />

            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              aria-label="Annotation color"
              className="h-8 w-8 cursor-pointer rounded border border-slate-300 dark:border-slate-600 bg-transparent p-0.5"
            />
            <button
              type="button"
              onClick={undo}
              disabled={past.length === 0}
              aria-label="Undo"
              className="rounded-lg p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={future.length === 0}
              aria-label="Redo"
              className="rounded-lg p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
            >
              <Redo2 className="h-4 w-4" aria-hidden="true" />
            </button>
            {selectedId && (
              <button
                type="button"
                onClick={deleteSelected}
                aria-label="Delete selected annotation"
                className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Download className="h-3.5 w-3.5" aria-hidden="true" />}
                Save & Download PDF
              </button>
            </div>
          </div>

          {/* Contextual Controls */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
            {mode === 'text' && (
              <>
                <label className="flex items-center gap-2">
                  <span>Text:</span>
                  <input
                    type="text"
                    value={textDraft}
                    onChange={(e) => setTextDraft(e.target.value)}
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-slate-900 dark:text-white"
                  />
                </label>
                <label className="flex items-center gap-2">
                  <span>Size:</span>
                  <input
                    type="number"
                    min={8}
                    max={64}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value) || 16)}
                    className="w-16 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-slate-900 dark:text-white"
                  />
                </label>
                <span className="text-slate-500">Click anywhere on the PDF page to place the text box.</span>
              </>
            )}
            {(mode === 'pen' || mode === 'rect' || mode === 'ellipse') && (
              <label className="flex items-center gap-2">
                <span>Stroke width:</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  className="accent-blue-600"
                />
                <span className="font-mono tabular-nums">{strokeWidth}px</span>
              </label>
            )}
            {selectedAnn?.type === 'text' && (
              <label className="flex items-center gap-2">
                <span>Edit selected text:</span>
                <input
                  type="text"
                  value={selectedAnn.text}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAnnotations((prev) =>
                      prev.map((a) => (a.id === selectedAnn.id && a.type === 'text' ? { ...a, text: val } : a))
                    );
                  }}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-slate-900 dark:text-white"
                />
              </label>
            )}
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          {/* Page Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200 disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                Page {currentPage} of {pageCount}
              </span>
              <button
                type="button"
                disabled={currentPage >= pageCount}
                onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}
                aria-label="Next page"
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200 disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setPdfBytes(null);
                setPageImage(null);
                setAnnotations([]);
              }}
              className="text-xs font-medium text-slate-500 hover:text-red-600 cursor-pointer"
            >
              Open different PDF
            </button>
          </div>

          {/* Interactive Stage */}
          <div className="flex justify-center overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-200/70 dark:bg-slate-950 p-4">
            <div
              ref={stageRef}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              style={{ aspectRatio: String(pageAspect), width: '100%', maxWidth: '720px' }}
              className={`relative select-none overflow-hidden rounded bg-white shadow-md ${
                mode === 'select' ? 'cursor-default' : 'cursor-crosshair'
              }`}
            >
              {loadingPage && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/80">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600" aria-hidden="true" />
                </div>
              )}
              {pageImage && (
                <img
                  src={pageImage}
                  alt={`PDF page ${currentPage}`}
                  draggable={false}
                  className="pointer-events-none h-full w-full object-contain"
                />
              )}

              {/* SVG overlay for pen strokes */}
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {pageAnns
                  .filter((a): a is Extract<PdfAnnotation, { type: 'pen' }> => a.type === 'pen')
                  .map((a) => (
                    <polyline
                      key={a.id}
                      fill="none"
                      stroke={a.color}
                      strokeWidth={a.strokeWidth * 0.25}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={a.points.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
                    />
                  ))}
                {drawingPoints.length >= 2 && (
                  <polyline
                    fill="none"
                    stroke={color}
                    strokeWidth={strokeWidth * 0.25}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={drawingPoints.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
                  />
                )}
              </svg>

              {/* Interactive boxes */}
              {pageAnns.map((ann) => {
                if (ann.type === 'pen') return null;
                const isSel = ann.id === selectedId;
                return (
                  <div
                    key={ann.id}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedId(ann.id);
                      if (mode !== 'select') return;
                      const pt = getNormPoint(e as unknown as ReactPointerEvent<HTMLDivElement>);
                      stageRef.current?.setPointerCapture(e.pointerId);
                      setDragState({
                        id: ann.id,
                        kind: 'move',
                        startX: pt.x,
                        startY: pt.y,
                        origX: ann.x,
                        origY: ann.y,
                        origW: ann.width,
                        origH: ann.height,
                      });
                    }}
                    style={{
                      left: `${ann.x * 100}%`,
                      top: `${ann.y * 100}%`,
                      width: `${ann.width * 100}%`,
                      height: ann.type === 'text' ? 'auto' : `${ann.height * 100}%`,
                      minHeight: ann.type === 'text' ? '24px' : undefined,
                      opacity: ann.type === 'highlight' ? ann.opacity : 1,
                    }}
                    className={`absolute ${
                      isSel ? 'ring-2 ring-blue-600' : 'hover:ring-1 hover:ring-blue-400/70'
                    } ${mode === 'select' ? 'cursor-move' : ''}`}
                  >
                    {ann.type === 'text' && (
                      <div
                        style={{ color: ann.color, fontSize: `${Math.max(10, ann.fontSize * 0.85)}px`, lineHeight: 1.2 }}
                        className="whitespace-pre-wrap font-sans"
                      >
                        {ann.text}
                      </div>
                    )}
                    {ann.type === 'rect' && (
                      <div
                        style={{ borderColor: ann.color, borderWidth: `${ann.strokeWidth}px` }}
                        className="h-full w-full"
                      />
                    )}
                    {ann.type === 'ellipse' && (
                      <div
                        style={{ borderColor: ann.color, borderWidth: `${ann.strokeWidth}px` }}
                        className="h-full w-full rounded-full"
                      />
                    )}
                    {ann.type === 'highlight' && (
                      <div style={{ backgroundColor: ann.color }} className="h-full w-full" />
                    )}
                    {(ann.type === 'image' || ann.type === 'signature') && (
                      <img src={ann.dataUrl} alt="Added overlay" draggable={false} className="h-full w-full object-contain pointer-events-none" />
                    )}

                    {isSel && (
                      <div
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          const pt = getNormPoint(e as unknown as ReactPointerEvent<HTMLDivElement>);
                          stageRef.current?.setPointerCapture(e.pointerId);
                          setDragState({
                            id: ann.id,
                            kind: 'resize',
                            startX: pt.x,
                            startY: pt.y,
                            origX: ann.x,
                            origY: ann.y,
                            origW: ann.width,
                            origH: ann.height,
                          });
                        }}
                        className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-sm bg-blue-600 border border-white"
                      />
                    )}
                  </div>
                );
              })}

              {/* Active shape draft */}
              {shapeStart && shapeCurrent && (
                <div
                  style={{
                    left: `${Math.min(shapeStart.x, shapeCurrent.x) * 100}%`,
                    top: `${Math.min(shapeStart.y, shapeCurrent.y) * 100}%`,
                    width: `${Math.abs(shapeCurrent.x - shapeStart.x) * 100}%`,
                    height: `${Math.abs(shapeCurrent.y - shapeStart.y) * 100}%`,
                    borderColor: mode === 'highlight' ? '#FACC15' : color,
                    backgroundColor: mode === 'highlight' ? 'rgba(250,204,21,0.35)' : 'transparent',
                    borderWidth: mode === 'highlight' ? '0px' : `${strokeWidth}px`,
                  }}
                  className={`pointer-events-none absolute ${mode === 'ellipse' ? 'rounded-full' : ''}`}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Signature Modal */}
      {sigOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Draw signature"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-white">Draw your signature</h3>
              <button
                type="button"
                onClick={() => setSigOpen(false)}
                aria-label="Close signature dialog"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <canvas
              ref={sigCanvasRef}
              width={400}
              height={160}
              onPointerDown={(e) => {
                const c = sigCanvasRef.current;
                if (!c) return;
                const rect = c.getBoundingClientRect();
                const ctx = c.getContext('2d');
                if (!ctx) return;
                sigDrawing.current = true;
                ctx.strokeStyle = '#0F172A';
                ctx.lineWidth = 2.8;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(((e.clientX - rect.left) / rect.width) * c.width, ((e.clientY - rect.top) / rect.height) * c.height);
              }}
              onPointerMove={(e) => {
                if (!sigDrawing.current) return;
                const c = sigCanvasRef.current;
                if (!c) return;
                const rect = c.getBoundingClientRect();
                const ctx = c.getContext('2d');
                if (!ctx) return;
                ctx.lineTo(((e.clientX - rect.left) / rect.width) * c.width, ((e.clientY - rect.top) / rect.height) * c.height);
                ctx.stroke();
              }}
              onPointerUp={() => {
                sigDrawing.current = false;
              }}
              onPointerLeave={() => {
                sigDrawing.current = false;
              }}
              className="w-full touch-none rounded-lg border border-slate-300 bg-white cursor-crosshair"
            />
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={clearSignaturePad}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={addSignatureFromPad}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Insert Signature
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
