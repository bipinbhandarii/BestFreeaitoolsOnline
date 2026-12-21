export function loadImageFromFile(file: File): Promise<{ img: HTMLImageElement; url: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode "${file.name}". Ensure the file is a valid image.`));
    };
    img.src = url;
  });
}

export async function compressJpgFile(
  file: File,
  quality: number,
  maxWidth?: number
): Promise<{ blob: Blob; dataUrl: string; width: number; height: number }> {
  const { img, url } = await loadImageFromFile(file);
  try {
    let targetW = img.naturalWidth;
    let targetH = img.naturalHeight;
    if (maxWidth && maxWidth > 0 && targetW > maxWidth) {
      const ratio = maxWidth / targetW;
      targetW = Math.round(targetW * ratio);
      targetH = Math.round(targetH * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, targetW);
    canvas.height = Math.max(1, targetH);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode JPG.'))), 'image/jpeg', quality)
    );
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    return { blob, dataUrl, width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function optimizePngFile(
  file: File,
  level: 'lossless' | 'balanced' | 'strong',
  scalePercent = 100
): Promise<{ blob: Blob; dataUrl: string; width: number; height: number }> {
  const { img, url } = await loadImageFromFile(file);
  try {
    const scale = Math.max(0.1, Math.min(1, scalePercent / 100));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    // Light/aggressive color-depth quantization while preserving alpha transparency
    if (level !== 'lossless') {
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      const step = level === 'balanced' ? 16 : 32;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue; // keep pure transparency crisp
        data[i] = Math.min(255, Math.round(data[i] / step) * step);
        data[i + 1] = Math.min(255, Math.round(data[i + 1] / step) * step);
        data[i + 2] = Math.min(255, Math.round(data[i + 2] / step) * step);
      }
      ctx.putImageData(imageData, 0, 0);
    }

    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode PNG.'))), 'image/png')
    );
    const dataUrl = canvas.toDataURL('image/png');
    return { blob, dataUrl, width, height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function convertPngToJpg(
  file: File,
  backgroundHex: string,
  quality: number
): Promise<{ blob: Blob; dataUrl: string; width: number; height: number }> {
  const { img, url } = await loadImageFromFile(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.fillStyle = backgroundHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode JPG.'))), 'image/jpeg', quality)
    );
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    return { blob, dataUrl, width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function cropImageToBlob(
  img: HTMLImageElement,
  cropNorm: { x: number; y: number; width: number; height: number },
  format: 'image/png' | 'image/jpeg',
  quality: number
): Promise<{ blob: Blob; dataUrl: string; width: number; height: number }> {
  const sx = Math.max(0, Math.round(cropNorm.x * img.naturalWidth));
  const sy = Math.max(0, Math.round(cropNorm.y * img.naturalHeight));
  const sw = Math.max(1, Math.min(img.naturalWidth - sx, Math.round(cropNorm.width * img.naturalWidth)));
  const sh = Math.max(1, Math.min(img.naturalHeight - sy, Math.round(cropNorm.height * img.naturalHeight)));

  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, sw, sh);
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to export cropped image.'))), format, quality)
  );
  const dataUrl = canvas.toDataURL(format, quality);
  return { blob, dataUrl, width: sw, height: sh };
}
