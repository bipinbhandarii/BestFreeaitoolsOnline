import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface PdfRenderResult {
  pageNumber: number;
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

export async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return file.arrayBuffer();
}

export async function getPdfPageCount(bytes: ArrayBuffer): Promise<number> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

export async function mergePdfFiles(
  files: File[],
  onProgress?: (pct: number, label: string) => void
): Promise<Uint8Array> {
  const merged = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    onProgress?.(Math.round((i / files.length) * 85), `Adding ${files[i].name} (${i + 1}/${files.length})`);
    const ab = await files[i].arrayBuffer();
    const src = await PDFDocument.load(ab, { ignoreEncryption: false });
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    copied.forEach((p) => merged.addPage(p));
  }
  onProgress?.(95, 'Finalizing merged PDF');
  const bytes = await merged.save({ useObjectStreams: true });
  onProgress?.(100, 'Done');
  return bytes;
}

export async function extractPdfPagesAsSingle(bytes: ArrayBuffer, pageNumbers1Based: number[]): Promise<Uint8Array> {
  const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
  const out = await PDFDocument.create();
  const indices = pageNumbers1Based.map((n) => n - 1);
  const copied = await out.copyPages(src, indices);
  copied.forEach((p) => out.addPage(p));
  return out.save({ useObjectStreams: true });
}

export async function splitPdfIntoIndividualFiles(
  bytes: ArrayBuffer,
  pageNumbers1Based: number[],
  baseName: string,
  onProgress?: (pct: number) => void
): Promise<Array<{ name: string; bytes: Uint8Array }>> {
  const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
  const results: Array<{ name: string; bytes: Uint8Array }> = [];
  for (let i = 0; i < pageNumbers1Based.length; i++) {
    const pNum = pageNumbers1Based[i];
    const single = await PDFDocument.create();
    const [copied] = await single.copyPages(src, [pNum - 1]);
    single.addPage(copied);
    const outBytes = await single.save({ useObjectStreams: true });
    results.push({ name: `${baseName}-page-${pNum}.pdf`, bytes: outBytes });
    onProgress?.(Math.round(((i + 1) / pageNumbers1Based.length) * 100));
  }
  return results;
}

export async function createZipFromNamedBytes(entries: Array<{ name: string; bytes: Uint8Array | Blob }>): Promise<Blob> {
  const zip = new JSZip();
  entries.forEach((entry) => {
    zip.file(entry.name, entry.bytes);
  });
  return zip.generateAsync({ type: 'blob' });
}

export async function renderPdfPagesToImages(
  bytes: ArrayBuffer,
  options: {
    pages?: number[];
    scale: number;
    quality: number;
    onProgress?: (pct: number) => void;
  }
): Promise<PdfRenderResult[]> {
  // Clone bytes because PDF.js may transfer/detach the underlying buffer in its worker
  const copy = bytes.slice(0);
  const loadingTask = pdfjsLib.getDocument({ data: copy });
  const pdf = await loadingTask.promise;
  const targetPages =
    options.pages && options.pages.length > 0
      ? options.pages
      : Array.from({ length: pdf.numPages }, (_, i) => i + 1);

  const outputs: PdfRenderResult[] = [];
  for (let i = 0; i < targetPages.length; i++) {
    const pageNumber = targetPages[i];
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: options.scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to initialize canvas rendering context.');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode JPG image.'))),
        'image/jpeg',
        options.quality
      );
    });
    const dataUrl = canvas.toDataURL('image/jpeg', options.quality);
    outputs.push({ pageNumber, blob, dataUrl, width: canvas.width, height: canvas.height });
    options.onProgress?.(Math.round(((i + 1) / targetPages.length) * 100));
  }
  await loadingTask.destroy();
  return outputs;
}

export async function renderPdfPageToCanvas(
  bytes: ArrayBuffer,
  pageNumber: number,
  scale = 1.35
): Promise<{ dataUrl: string; widthPt: number; heightPt: number; pixelWidth: number; pixelHeight: number }> {
  const copy = bytes.slice(0);
  const loadingTask = pdfjsLib.getDocument({ data: copy });
  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(pageNumber);
  const baseViewport = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to initialize canvas context.');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  const dataUrl = canvas.toDataURL('image/png');
  await loadingTask.destroy();
  return {
    dataUrl,
    widthPt: baseViewport.width,
    heightPt: baseViewport.height,
    pixelWidth: canvas.width,
    pixelHeight: canvas.height,
  };
}

export async function compressPdf(
  bytes: ArrayBuffer,
  mode: 'lossless' | 'balanced' | 'strong',
  onProgress?: (pct: number, label: string) => void
): Promise<{ outputBytes: Uint8Array; note: string }> {
  if (mode === 'lossless') {
    onProgress?.(35, 'Rebuilding object streams');
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    // Clear optional redundant metadata while keeping content intact
    doc.setProducer('BestFree AI Tools');
    const saved = await doc.save({ useObjectStreams: true, addDefaultPage: false });
    onProgress?.(100, 'Complete');
    return {
      outputBytes: saved,
      note: 'Lossless object-stream optimization applied. Text, fonts, and vectors remain fully selectable.',
    };
  }

  // Raster re-compression for heavy scanned/image PDFs
  const scale = mode === 'balanced' ? 1.3 : 1.0;
  const quality = mode === 'balanced' ? 0.68 : 0.45;
  const copy = bytes.slice(0);
  const loadingTask = pdfjsLib.getDocument({ data: copy });
  const pdf = await loadingTask.promise;
  const outDoc = await PDFDocument.create();

  for (let p = 1; p <= pdf.numPages; p++) {
    onProgress?.(Math.round(((p - 1) / pdf.numPages) * 90), `Compressing page ${p} of ${pdf.numPages}`);
    const page = await pdf.getPage(p);
    const baseVp = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(vp.width));
    canvas.height = Math.max(1, Math.floor(vp.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable.');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;

    const jpgBlob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode compressed page.'))), 'image/jpeg', quality)
    );
    const jpgBytes = await jpgBlob.arrayBuffer();
    const embedded = await outDoc.embedJpg(jpgBytes);
    const newPage = outDoc.addPage([baseVp.width, baseVp.height]);
    newPage.drawImage(embedded, {
      x: 0,
      y: 0,
      width: baseVp.width,
      height: baseVp.height,
    });
  }
  await loadingTask.destroy();
  onProgress?.(96, 'Saving compressed PDF');
  const saved = await outDoc.save({ useObjectStreams: true });
  onProgress?.(100, 'Complete');
  return {
    outputBytes: saved,
    note: `Pages were rasterized at ${scale}x scale and JPEG quality ${Math.round(quality * 100)}%. Selectable text is converted to page images in this mode.`,
  };
}

export async function imagesToPdf(
  files: File[],
  options: {
    pageSize: 'a4' | 'letter' | 'fit';
    orientation: 'auto' | 'portrait' | 'landscape';
    marginPt: number;
  },
  onProgress?: (pct: number) => void
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const ab = await file.arrayBuffer();
    const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
    const embedded = isPng ? await doc.embedPng(ab) : await doc.embedJpg(ab);
    const imgW = embedded.width;
    const imgH = embedded.height;

    let pageW = imgW + options.marginPt * 2;
    let pageH = imgH + options.marginPt * 2;

    if (options.pageSize !== 'fit') {
      const base = options.pageSize === 'a4' ? [595.28, 841.89] : [612, 792];
      const useLandscape =
        options.orientation === 'landscape' ||
        (options.orientation === 'auto' && imgW > imgH);
      pageW = useLandscape ? base[1] : base[0];
      pageH = useLandscape ? base[0] : base[1];
    }

    const page = doc.addPage([pageW, pageH]);
    const availW = Math.max(10, pageW - options.marginPt * 2);
    const availH = Math.max(10, pageH - options.marginPt * 2);
    const scale = Math.min(availW / imgW, availH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    page.drawImage(embedded, { x, y, width: drawW, height: drawH });
    onProgress?.(Math.round(((i + 1) / files.length) * 100));
  }
  return doc.save({ useObjectStreams: true });
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  return rgb(Number.isFinite(r) ? r : 0.2, Number.isFinite(g) ? g : 0.2, Number.isFinite(b) ? b : 0.2);
}

export interface WatermarkOptions {
  text: string;
  fontSize: number;
  color: string;
  opacity: number;
  rotation: number;
  position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'tile';
  pages?: number[];
}

export async function addWatermarkToPdf(bytes: ArrayBuffer, options: WatermarkOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const color = hexToRgb(options.color);
  const pages = doc.getPages();
  const targetSet =
    options.pages && options.pages.length > 0
      ? new Set(options.pages.map((n) => n - 1))
      : null;

  pages.forEach((page, idx) => {
    if (targetSet && !targetSet.has(idx)) return;
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, options.fontSize);
    const textHeight = options.fontSize;

    const drawAt = (x: number, y: number) => {
      page.drawText(options.text, {
        x,
        y,
        size: options.fontSize,
        font,
        color,
        opacity: Math.max(0.05, Math.min(1, options.opacity)),
        rotate: degrees(options.rotation),
      });
    };

    if (options.position === 'tile') {
      const stepX = Math.max(180, textWidth + 90);
      const stepY = Math.max(140, textHeight + 110);
      for (let y = 40; y < height; y += stepY) {
        for (let x = 20; x < width; x += stepX) {
          drawAt(x, y);
        }
      }
      return;
    }

    const rad = (options.rotation * Math.PI) / 180;
    const offsetX = (textWidth / 2) * Math.cos(rad);
    const offsetY = (textWidth / 2) * Math.sin(rad);

    switch (options.position) {
      case 'top-left':
        drawAt(36, height - 36 - textHeight);
        break;
      case 'top-right':
        drawAt(Math.max(20, width - textWidth - 36), height - 36 - textHeight);
        break;
      case 'bottom-left':
        drawAt(36, 36);
        break;
      case 'bottom-right':
        drawAt(Math.max(20, width - textWidth - 36), 36);
        break;
      case 'center':
      default:
        drawAt(width / 2 - offsetX, height / 2 - offsetY - textHeight * 0.25);
        break;
    }
  });

  return doc.save({ useObjectStreams: true });
}

export type PdfAnnotation =
  | {
      id: string;
      page: number;
      type: 'text';
      x: number;
      y: number;
      width: number;
      height: number;
      text: string;
      fontSize: number;
      color: string;
    }
  | {
      id: string;
      page: number;
      type: 'rect' | 'ellipse' | 'highlight';
      x: number;
      y: number;
      width: number;
      height: number;
      color: string;
      strokeWidth: number;
      opacity: number;
    }
  | {
      id: string;
      page: number;
      type: 'pen';
      points: Array<{ x: number; y: number }>;
      color: string;
      strokeWidth: number;
    }
  | {
      id: string;
      page: number;
      type: 'image' | 'signature';
      x: number;
      y: number;
      width: number;
      height: number;
      dataUrl: string;
    };

export async function exportAnnotatedPdf(
  bytes: ArrayBuffer,
  annotations: PdfAnnotation[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();

  for (const ann of annotations) {
    const page = pages[ann.page - 1];
    if (!page) continue;
    const { width, height } = page.getSize();
    // Annotation coords are normalized [0..1] relative to top-left corner of page
    if (ann.type === 'text') {
      const px = ann.x * width;
      const py = height - ann.y * height - ann.fontSize;
      const lines = ann.text.split('\n');
      lines.forEach((line, idx) => {
        page.drawText(line, {
          x: px,
          y: py - idx * (ann.fontSize * 1.25),
          size: ann.fontSize,
          font,
          color: hexToRgb(ann.color),
        });
      });
    } else if (ann.type === 'rect' || ann.type === 'highlight') {
      const rw = ann.width * width;
      const rh = ann.height * height;
      const px = ann.x * width;
      const py = height - ann.y * height - rh;
      if (ann.type === 'highlight') {
        page.drawRectangle({
          x: px,
          y: py,
          width: rw,
          height: rh,
          color: hexToRgb(ann.color),
          opacity: ann.opacity,
        });
      } else {
        page.drawRectangle({
          x: px,
          y: py,
          width: rw,
          height: rh,
          borderColor: hexToRgb(ann.color),
          borderWidth: ann.strokeWidth,
          opacity: ann.opacity,
        });
      }
    } else if (ann.type === 'ellipse') {
      const rw = ann.width * width;
      const rh = ann.height * height;
      const cx = (ann.x + ann.width / 2) * width;
      const cy = height - (ann.y + ann.height / 2) * height;
      page.drawEllipse({
        x: cx,
        y: cy,
        xScale: Math.max(1, rw / 2),
        yScale: Math.max(1, rh / 2),
        borderColor: hexToRgb(ann.color),
        borderWidth: ann.strokeWidth,
        opacity: ann.opacity,
      });
    } else if (ann.type === 'pen' && ann.points.length >= 2) {
      const color = hexToRgb(ann.color);
      for (let i = 1; i < ann.points.length; i++) {
        const p0 = ann.points[i - 1];
        const p1 = ann.points[i];
        page.drawLine({
          start: { x: p0.x * width, y: height - p0.y * height },
          end: { x: p1.x * width, y: height - p1.y * height },
          thickness: ann.strokeWidth,
          color,
        });
      }
    } else if (ann.type === 'image' || ann.type === 'signature') {
      const res = await fetch(ann.dataUrl);
      const ab = await res.arrayBuffer();
      const isJpg = ann.dataUrl.startsWith('data:image/jpeg') || ann.dataUrl.startsWith('data:image/jpg');
      const img = isJpg ? await doc.embedJpg(ab) : await doc.embedPng(ab);
      const rw = ann.width * width;
      const rh = ann.height * height;
      page.drawImage(img, {
        x: ann.x * width,
        y: height - ann.y * height - rh,
        width: rw,
        height: rh,
      });
    }
  }

  return doc.save({ useObjectStreams: true });
}
