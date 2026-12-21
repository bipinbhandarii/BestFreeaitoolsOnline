export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMS = '0123456789';
const SYMS = '!@#$%^&*()-_=+[]{};:,.?/';

function secureRandomIndex(max: number): number {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Cryptographically secure randomness is unavailable in this environment.');
  }
  const range = 0x100000000;
  const limit = range - (range % max);
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    cryptoObj.getRandomValues(buf);
    val = buf[0];
  } while (val >= limit);
  return val % max;
}

export function generateSecurePassword(options: PasswordOptions): { password: string; entropyBits: number; error: string | null } {
  const pools: string[] = [];
  if (options.uppercase) pools.push(UPPER);
  if (options.lowercase) pools.push(LOWER);
  if (options.numbers) pools.push(NUMS);
  if (options.symbols) pools.push(SYMS);

  if (pools.length === 0) {
    return { password: '', entropyBits: 0, error: 'Select at least one character type.' };
  }

  const length = Math.max(4, Math.min(128, Math.round(options.length)));
  const combined = pools.join('');
  const chars: string[] = [];

  // Ensure at least one char from each selected pool when length allows
  for (let i = 0; i < pools.length && chars.length < length; i++) {
    const pool = pools[i];
    chars.push(pool[secureRandomIndex(pool.length)]);
  }
  while (chars.length < length) {
    chars.push(combined[secureRandomIndex(combined.length)]);
  }

  // Fisher-Yates shuffle using crypto RNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const entropyBits = Number((length * Math.log2(combined.length)).toFixed(1));
  return { password: chars.join(''), entropyBits, error: null };
}

export function getPasswordStrengthLabel(entropyBits: number): 'Weak' | 'Fair' | 'Strong' | 'Very strong' {
  if (entropyBits < 45) return 'Weak';
  if (entropyBits < 65) return 'Fair';
  if (entropyBits < 90) return 'Strong';
  return 'Very strong';
}

export function generateRandomNumbers(
  minVal: number,
  maxVal: number,
  count: number,
  unique: boolean
): { numbers: number[]; error: string | null } {
  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal)) {
    return { numbers: [], error: 'Enter valid numeric minimum and maximum bounds.' };
  }
  const min = Math.ceil(minVal);
  const max = Math.floor(maxVal);
  if (min > max) {
    return { numbers: [], error: 'Minimum value must be less than or equal to maximum value.' };
  }
  const safeCount = Math.floor(count);
  if (safeCount < 1 || safeCount > 1000) {
    return { numbers: [], error: 'Count must be between 1 and 1,000.' };
  }

  const span = max - min + 1;
  if (unique && safeCount > span) {
    return {
      numbers: [],
      error: `Cannot pick ${safeCount} unique integers from a range of ${span} (${min} to ${max}).`,
    };
  }

  const numbers: number[] = [];
  if (unique) {
    if (span <= 20000) {
      const pool: number[] = [];
      for (let n = min; n <= max; n++) pool.push(n);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = secureRandomIndex(i + 1);
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      return { numbers: pool.slice(0, safeCount), error: null };
    }
    const seen = new Set<number>();
    while (seen.size < safeCount) {
      seen.add(min + secureRandomIndex(span));
    }
    return { numbers: Array.from(seen), error: null };
  }

  for (let i = 0; i < safeCount; i++) {
    numbers.push(min + secureRandomIndex(span));
  }
  return { numbers, error: null };
}

export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
  readingTimeLabel: string;
}

export function analyzeTextStats(text: string): TextStats {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s+/g, '').length;
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
      readingTimeLabel: '0 min',
    };
  }

  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const sentences = trimmed
    .split(/[.!?]+(?:\s|$)/)
    .map((s) => s.trim())
    .filter(Boolean).length;
  const paragraphs = trimmed
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  const readingTimeMinutes = words / 225;
  let readingTimeLabel = '< 1 min';
  if (words >= 225) {
    const mins = Math.ceil(readingTimeMinutes);
    readingTimeLabel = `${mins} min`;
  } else if (words > 0) {
    const secs = Math.max(1, Math.round(readingTimeMinutes * 60));
    readingTimeLabel = secs < 60 ? `${secs} sec` : '1 min';
  }

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTimeMinutes,
    readingTimeLabel,
  };
}

export interface JsonResult {
  valid: boolean;
  output: string;
  error: string | null;
}

export function validateJsonInput(raw: string): JsonResult {
  if (!raw.trim()) {
    return { valid: false, output: '', error: 'Paste JSON text to validate.' };
  }
  try {
    const parsed = JSON.parse(raw);
    return { valid: true, output: JSON.stringify(parsed, null, 2), error: null };
  } catch (err) {
    return {
      valid: false,
      output: '',
      error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
    };
  }
}

export function formatJsonInput(raw: string, indent = 2): JsonResult {
  if (!raw.trim()) {
    return { valid: false, output: '', error: 'Paste JSON text to format.' };
  }
  try {
    const parsed = JSON.parse(raw);
    return { valid: true, output: JSON.stringify(parsed, null, indent), error: null };
  } catch (err) {
    return {
      valid: false,
      output: '',
      error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
    };
  }
}

export function minifyJsonInput(raw: string): JsonResult {
  if (!raw.trim()) {
    return { valid: false, output: '', error: 'Paste JSON text to minify.' };
  }
  try {
    const parsed = JSON.parse(raw);
    return { valid: true, output: JSON.stringify(parsed), error: null };
  } catch (err) {
    return {
      valid: false,
      output: '',
      error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
    };
  }
}
