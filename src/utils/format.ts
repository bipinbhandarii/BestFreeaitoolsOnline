export function formatBytes(bytes: number, decimals = 2): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const k = 1024;
  const dm = Math.max(0, decimals);
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function calcReductionPct(originalBytes: number, outputBytes: number): number {
  if (originalBytes <= 0) return 0;
  return Number((((originalBytes - outputBytes) / originalBytes) * 100).toFixed(1));
}

export function parsePageRanges(
  input: string,
  totalPages: number
): { pages: number[]; error: string | null } {
  if (totalPages < 1) {
    return { pages: [], error: 'Document has no pages.' };
  }
  const trimmed = input.trim();
  if (!trimmed) {
    return { pages: [], error: 'Enter a page range such as 1-3, 5.' };
  }

  const parts = trimmed.split(',');
  const resultSet = new Set<number>();

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;

    if (part.includes('-')) {
      const rangeParts = part.split('-').map((s) => s.trim());
      if (rangeParts.length !== 2 || !/^\d+$/.test(rangeParts[0]) || !/^\d+$/.test(rangeParts[1])) {
        return { pages: [], error: `Invalid range "${part}". Use format like 1-3.` };
      }
      const start = Number(rangeParts[0]);
      const end = Number(rangeParts[1]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          pages: [],
          error: `Range "${part}" is out of bounds. This PDF has ${totalPages} page${totalPages === 1 ? '' : 's'}.`,
        };
      }
      if (start > end) {
        return { pages: [], error: `Range "${part}" starts higher than it ends.` };
      }
      for (let p = start; p <= end; p++) {
        resultSet.add(p);
      }
    } else {
      if (!/^\d+$/.test(part)) {
        return { pages: [], error: `Invalid page number "${part}".` };
      }
      const pageNum = Number(part);
      if (pageNum < 1 || pageNum > totalPages) {
        return {
          pages: [],
          error: `Page ${pageNum} is out of bounds. This PDF has ${totalPages} page${totalPages === 1 ? '' : 's'}.`,
        };
      }
      resultSet.add(pageNum);
    }
  }

  const pages = Array.from(resultSet).sort((a, b) => a - b);
  if (pages.length === 0) {
    return { pages: [], error: 'No valid pages selected.' };
  }
  return { pages, error: null };
}

export function validateHttpUrl(raw: string): { valid: boolean; normalized: string; error: string | null } {
  const value = raw.trim();
  if (!value) {
    return { valid: false, normalized: '', error: 'Please enter a website URL.' };
  }
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(withScheme);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { valid: false, normalized: '', error: 'Only http:// and https:// URLs are supported.' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, normalized: '', error: 'Enter a valid domain name (for example, example.com).' };
    }
    return { valid: true, normalized: parsed.href, error: null };
  } catch {
    return { valid: false, normalized: '', error: 'Enter a valid URL such as https://example.com.' };
  }
}

export function validateBarcodeInput(
  value: string,
  format: 'CODE128' | 'EAN13' | 'UPC' | 'CODE39' | 'ITF14'
): { valid: boolean; error: string | null } {
  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter text or digits to generate a barcode.' };
  }

  switch (format) {
    case 'EAN13':
      if (!/^\d{12,13}$/.test(trimmed)) {
        return {
          valid: false,
          error: 'EAN-13 requires 12 digits (checksum calculated automatically) or 13 digits with a valid check digit.',
        };
      }
      if (trimmed.length === 13) {
        const expected = calcEanCheckDigit(trimmed.slice(0, 12));
        if (Number(trimmed[12]) !== expected) {
          return {
            valid: false,
            error: `Invalid EAN-13 check digit. For "${trimmed.slice(0, 12)}", the final digit must be ${expected}.`,
          };
        }
      }
      return { valid: true, error: null };
    case 'UPC':
      if (!/^\d{11,12}$/.test(trimmed)) {
        return {
          valid: false,
          error: 'UPC-A requires 11 digits (checksum calculated automatically) or 12 digits with a valid check digit.',
        };
      }
      if (trimmed.length === 12) {
        const expected = calcUpcCheckDigit(trimmed.slice(0, 11));
        if (Number(trimmed[11]) !== expected) {
          return {
            valid: false,
            error: `Invalid UPC-A check digit. For "${trimmed.slice(0, 11)}", the final digit must be ${expected}.`,
          };
        }
      }
      return { valid: true, error: null };
    case 'ITF14':
      if (!/^\d{13,14}$/.test(trimmed)) {
        return {
          valid: false,
          error: 'ITF-14 requires 13 or 14 digits.',
        };
      }
      return { valid: true, error: null };
    case 'CODE39':
      if (!/^[0-9A-Z\-. $/+%]+$/.test(trimmed)) {
        return {
          valid: false,
          error: 'CODE39 only supports uppercase letters A-Z, digits 0-9, spaces, and - . $ / + %.',
        };
      }
      return { valid: true, error: null };
    case 'CODE128':
    default:
      if (/[^\x20-\x7E]/.test(trimmed)) {
        return {
          valid: false,
          error: 'CODE128 supports printable ASCII characters only.',
        };
      }
      return { valid: true, error: null };
  }
}

export function calcEanCheckDigit(digits12: string): number {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(digits12[i]) * (i % 2 === 0 ? 1 : 3);
  }
  return (10 - (sum % 10)) % 10;
}

export function calcUpcCheckDigit(digits11: string): number {
  let sum = 0;
  for (let i = 0; i < 11; i++) {
    sum += Number(digits11[i]) * (i % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

export function sanitizeFilename(name: string, fallback = 'download'): string {
  const cleaned = name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || fallback;
}
