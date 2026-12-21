import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBytes,
  calcReductionPct,
  parsePageRanges,
  validateHttpUrl,
  validateBarcodeInput,
} from './format';
import {
  calculateExactAge,
  percentageOf,
  whatPercentOf,
  percentageChange,
  applyPercentageChange,
  addOrSubtractTime,
  convertTimeValue,
  calculateTimeDuration,
  calculateInvoiceTotals,
} from './calculators';
import {
  generateSecurePassword,
  generateRandomNumbers,
  analyzeTextStats,
  formatJsonInput,
  minifyJsonInput,
  validateJsonInput,
} from './generators';

test('formatBytes and calcReductionPct return accurate values', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1024), '1 KB');
  assert.equal(formatBytes(1536, 1), '1.5 KB');
  assert.equal(calcReductionPct(1000, 400), 60);
  assert.equal(calcReductionPct(1000, 1200), -20);
});

test('parsePageRanges handles single pages, ranges, duplicates, and bounds', () => {
  assert.deepEqual(parsePageRanges('1-3, 5, 2', 6), { pages: [1, 2, 3, 5], error: null });
  assert.match(parsePageRanges('1-9', 6).error ?? '', /out of bounds/i);
  assert.match(parsePageRanges('5-2', 6).error ?? '', /higher/i);
  assert.match(parsePageRanges('abc', 6).error ?? '', /invalid/i);
});

test('validateHttpUrl accepts valid domains and blocks invalid input', () => {
  const ok = validateHttpUrl('example.com/path');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'https://example.com/path');
  assert.equal(validateHttpUrl('javascript:alert(1)').valid, false);
  assert.equal(validateHttpUrl('').valid, false);
});

test('validateBarcodeInput checks EAN13, UPC, and CODE39 rules', () => {
  assert.equal(validateBarcodeInput('4006381333931', 'EAN13').valid, true);
  assert.equal(validateBarcodeInput('4006381333932', 'EAN13').valid, false);
  assert.equal(validateBarcodeInput('036000291452', 'UPC').valid, true);
  assert.equal(validateBarcodeInput('036000291459', 'UPC').valid, false);
  assert.equal(validateBarcodeInput('HELLO-123', 'CODE39').valid, true);
  assert.equal(validateBarcodeInput('hello', 'CODE39').valid, false);
});

test('calculateExactAge calculates years, months, days, and next birthday', () => {
  const ref = new Date(2026, 5, 15); // June 15, 2026
  const res = calculateExactAge('2000-06-15', ref);
  assert.equal(res.error, null);
  assert.equal(res.result?.years, 26);
  assert.equal(res.result?.months, 0);
  assert.equal(res.result?.days, 0);
  assert.equal(res.result?.daysUntilNextBirthday, 0);
  assert.equal(calculateExactAge('2030-01-01', ref).error !== null, true);
});

test('percentage helpers handle normal and zero-divisor cases', () => {
  assert.equal(percentageOf(25, 200), 50);
  assert.equal(whatPercentOf(50, 200), 25);
  assert.equal(whatPercentOf(50, 0), null);
  assert.equal(percentageChange(100, 125), 25);
  assert.equal(percentageChange(0, 10), null);
  assert.equal(applyPercentageChange(100, 20, 'decrease'), 80);
});

test('time helpers add, subtract, convert, and compute overnight durations', () => {
  const added = addOrSubtractTime({ hours: 1, minutes: 45, seconds: 30 }, { hours: 0, minutes: 30, seconds: 45 }, 'add');
  assert.equal(added.hours, 2);
  assert.equal(added.minutes, 16);
  assert.equal(added.seconds, 15);
  assert.equal(convertTimeValue(2, 'hours').minutes, 120);
  const dur = calculateTimeDuration('22:30', '01:15');
  assert.equal(dur?.crossedMidnight, true);
  assert.equal(dur?.hours, 2);
  assert.equal(dur?.minutes, 45);
});

test('calculateInvoiceTotals computes subtotal, discount, tax, and grand total', () => {
  const totals = calculateInvoiceTotals(
    [
      { id: '1', description: 'Design', quantity: 2, unitPrice: 150 },
      { id: '2', description: 'Audit', quantity: 1, unitPrice: 200 },
    ],
    10,
    10,
    'percent'
  );
  assert.equal(totals.subtotal, 500);
  assert.equal(totals.discountAmount, 50);
  assert.equal(totals.taxableAmount, 450);
  assert.equal(totals.taxAmount, 45);
  assert.equal(totals.grandTotal, 495);
});

test('generateSecurePassword and generateRandomNumbers produce valid constrained output', () => {
  const pw = generateSecurePassword({ length: 20, uppercase: true, lowercase: true, numbers: true, symbols: true });
  assert.equal(pw.error, null);
  assert.equal(pw.password.length, 20);
  assert.ok(/[A-Z]/.test(pw.password));
  assert.ok(/[a-z]/.test(pw.password));
  assert.ok(/[0-9]/.test(pw.password));

  const rand = generateRandomNumbers(1, 10, 5, true);
  assert.equal(rand.error, null);
  assert.equal(new Set(rand.numbers).size, 5);
  assert.ok(rand.numbers.every((n) => n >= 1 && n <= 10));
  assert.equal(generateRandomNumbers(1, 3, 5, true).error !== null, true);
});

test('analyzeTextStats counts words, characters, sentences, and paragraphs accurately', () => {
  const stats = analyzeTextStats('Hello world! This is a test.\n\nSecond paragraph here.');
  assert.equal(stats.words, 9);
  assert.equal(stats.sentences, 3);
  assert.equal(stats.paragraphs, 2);
  assert.equal(analyzeTextStats('   ').words, 0);
});

test('JSON formatter validates, formats, and minifies correctly', () => {
  assert.equal(validateJsonInput('{"a":1}').valid, true);
  assert.equal(formatJsonInput('{"a":1}', 2).output, '{\n  "a": 1\n}');
  assert.equal(minifyJsonInput('{\n  "a": 1\n}').output, '{"a":1}');
  assert.equal(validateJsonInput('{bad}').valid, false);
});
