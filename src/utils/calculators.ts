export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDaysLived: number;
  totalWeeksLived: number;
  totalMonthsLived: number;
  nextBirthdayDate: string;
  daysUntilNextBirthday: number;
  bornWeekday: string;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parseIsoDateLocal(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(year, month, day);
  if (d.getFullYear() !== year || d.getMonth() !== month || d.getDate() !== day) {
    return null;
  }
  return d;
}

export function calculateExactAge(dobIso: string, referenceDate?: Date): { result: AgeResult | null; error: string | null } {
  const birth = parseIsoDateLocal(dobIso);
  if (!birth) {
    return { result: null, error: 'Please select a valid date of birth.' };
  }
  const now = referenceDate ? new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate()) : (() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  })();

  if (birth.getTime() > now.getTime()) {
    return { result: null, error: 'Date of birth cannot be in the future.' };
  }

  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const msPerDay = 86_400_000;
  // Use UTC midnights to avoid DST 23/25-hour day drift
  const birthUtc = Date.UTC(birth.getFullYear(), birth.getMonth(), birth.getDate());
  const nowUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const totalDaysLived = Math.round((nowUtc - birthUtc) / msPerDay);
  const totalWeeksLived = Math.floor(totalDaysLived / 7);
  const totalMonthsLived = years * 12 + months;

  let nextBdayYear = now.getFullYear();
  let nextBday = new Date(nextBdayYear, birth.getMonth(), birth.getDate());
  // Handle Feb 29 on non-leap years -> Feb 28
  if (birth.getMonth() === 1 && birth.getDate() === 29 && nextBday.getMonth() !== 1) {
    nextBday = new Date(nextBdayYear, 1, 28);
  }
  if (nextBday.getTime() < now.getTime()) {
    nextBdayYear += 1;
    nextBday = new Date(nextBdayYear, birth.getMonth(), birth.getDate());
    if (birth.getMonth() === 1 && birth.getDate() === 29 && nextBday.getMonth() !== 1) {
      nextBday = new Date(nextBdayYear, 1, 28);
    }
  }
  const nextBdayUtc = Date.UTC(nextBday.getFullYear(), nextBday.getMonth(), nextBday.getDate());
  const daysUntilNextBirthday = Math.round((nextBdayUtc - nowUtc) / msPerDay);

  const nextBirthdayDate = `${nextBday.getFullYear()}-${String(nextBday.getMonth() + 1).padStart(2, '0')}-${String(nextBday.getDate()).padStart(2, '0')}`;

  return {
    result: {
      years,
      months,
      days,
      totalDaysLived,
      totalWeeksLived,
      totalMonthsLived,
      nextBirthdayDate,
      daysUntilNextBirthday,
      bornWeekday: WEEKDAYS[birth.getDay()],
    },
    error: null,
  };
}

export function percentageOf(pct: number, base: number): number {
  return (pct / 100) * base;
}

export function whatPercentOf(part: number, total: number): number | null {
  if (total === 0) return null;
  return (part / total) * 100;
}

export function percentageChange(from: number, to: number): number | null {
  if (from === 0) return null;
  return ((to - from) / Math.abs(from)) * 100;
}

export function applyPercentageChange(base: number, pct: number, mode: 'increase' | 'decrease'): number {
  const factor = mode === 'increase' ? 1 + pct / 100 : 1 - pct / 100;
  return base * factor;
}

export interface TimeParts {
  hours: number;
  minutes: number;
  seconds: number;
}

export function timePartsToSeconds(t: TimeParts): number {
  return t.hours * 3600 + t.minutes * 60 + t.seconds;
}

export function secondsToTimeParts(totalSeconds: number): { negative: boolean; hours: number; minutes: number; seconds: number } {
  const negative = totalSeconds < 0;
  const abs = Math.round(Math.abs(totalSeconds));
  const hours = Math.floor(abs / 3600);
  const minutes = Math.floor((abs % 3600) / 60);
  const seconds = abs % 60;
  return { negative, hours, minutes, seconds };
}

export function addOrSubtractTime(a: TimeParts, b: TimeParts, op: 'add' | 'subtract') {
  const totalA = timePartsToSeconds(a);
  const totalB = timePartsToSeconds(b);
  const total = op === 'add' ? totalA + totalB : totalA - totalB;
  return {
    totalSeconds: total,
    ...secondsToTimeParts(total),
  };
}

export function convertTimeValue(value: number, fromUnit: 'seconds' | 'minutes' | 'hours' | 'days') {
  const multipliers = {
    seconds: 1,
    minutes: 60,
    hours: 3600,
    days: 86400,
  };
  const seconds = value * multipliers[fromUnit];
  return {
    seconds,
    minutes: seconds / 60,
    hours: seconds / 3600,
    days: seconds / 86400,
  };
}

export function calculateTimeDuration(startHHMM: string, endHHMM: string): {
  hours: number;
  minutes: number;
  totalMinutes: number;
  totalSeconds: number;
  crossedMidnight: boolean;
} | null {
  const parse = (s: string) => {
    const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s.trim());
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    const sec = m[3] ? Number(m[3]) : 0;
    if (h < 0 || h > 23 || min < 0 || min > 59 || sec < 0 || sec > 59) return null;
    return h * 3600 + min * 60 + sec;
  };
  const start = parse(startHHMM);
  const end = parse(endHHMM);
  if (start === null || end === null) return null;
  let diff = end - start;
  let crossedMidnight = false;
  if (diff < 0) {
    diff += 86400;
    crossedMidnight = true;
  }
  const parts = secondsToTimeParts(diff);
  return {
    hours: parts.hours,
    minutes: parts.minutes,
    totalMinutes: diff / 60,
    totalSeconds: diff,
    crossedMidnight,
  };
}

export interface InvoiceItemInput {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  grandTotal: number;
}

export function calculateInvoiceTotals(
  items: InvoiceItemInput[],
  taxPercent: number,
  discountValue: number,
  discountType: 'percent' | 'fixed'
): InvoiceTotals {
  const subtotal = items.reduce((acc, item) => {
    const qty = Number.isFinite(item.quantity) ? Math.max(0, item.quantity) : 0;
    const price = Number.isFinite(item.unitPrice) ? Math.max(0, item.unitPrice) : 0;
    return acc + qty * price;
  }, 0);

  const rawDiscount = Number.isFinite(discountValue) ? Math.max(0, discountValue) : 0;
  const discountAmount =
    discountType === 'percent'
      ? Math.min(subtotal, subtotal * (Math.min(rawDiscount, 100) / 100))
      : Math.min(subtotal, rawDiscount);

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const cleanTax = Number.isFinite(taxPercent) ? Math.max(0, Math.min(taxPercent, 100)) : 0;
  const taxAmount = taxableAmount * (cleanTax / 100);
  const grandTotal = taxableAmount + taxAmount;

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discountAmount: Number(discountAmount.toFixed(2)),
    taxableAmount: Number(taxableAmount.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
  };
}

export function formatCurrencyAmount(amount: number, currencyCode: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
}
