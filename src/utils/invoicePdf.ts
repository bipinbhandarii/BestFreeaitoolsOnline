import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { calculateInvoiceTotals, formatCurrencyAmount, type InvoiceItemInput } from './calculators';

export interface InvoicePdfPayload {
  businessName: string;
  businessAddress: string;
  businessEmail: string;
  logoDataUrl: string | null;
  customerName: string;
  customerAddress: string;
  customerEmail: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  taxPercent: number;
  discountValue: number;
  discountType: 'percent' | 'fixed';
  notes: string;
  items: InvoiceItemInput[];
}

function wrapText(text: string, maxChars: number): string[] {
  if (!text) return [];
  const words = text.replace(/\r/g, '').split(/\n/);
  const lines: string[] = [];
  for (const para of words) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const tokens = para.split(/\s+/);
    let current = '';
    for (const token of tokens) {
      if ((current + ' ' + token).trim().length <= maxChars) {
        current = (current + ' ' + token).trim();
      } else {
        if (current) lines.push(current);
        current = token;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export async function generateInvoicePdfBytes(payload: InvoicePdfPayload): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  let page = doc.addPage([595.28, 841.89]); // A4
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const width = 595.28;
  const height = 841.89;
  const margin = 48;
  const navy = rgb(0.06, 0.09, 0.16);
  const slate = rgb(0.39, 0.45, 0.55);
  const royal = rgb(0.145, 0.388, 0.922);
  const lineGray = rgb(0.88, 0.91, 0.94);
  const softBg = rgb(0.97, 0.98, 0.99);

  let y = height - margin;

  // Optional logo
  let logoRightX = margin;
  if (payload.logoDataUrl) {
    try {
      const res = await fetch(payload.logoDataUrl);
      const ab = await res.arrayBuffer();
      const isJpg = payload.logoDataUrl.startsWith('data:image/jpeg') || payload.logoDataUrl.startsWith('data:image/jpg');
      const img = isJpg ? await doc.embedJpg(ab) : await doc.embedPng(ab);
      const scale = Math.min(96 / img.width, 48 / img.height, 1);
      const lw = img.width * scale;
      const lh = img.height * scale;
      page.drawImage(img, { x: margin, y: y - lh + 4, width: lw, height: lh });
      logoRightX = margin + lw + 14;
    } catch {
      // Ignore unreadable logos safely
    }
  }

  page.drawText(payload.businessName || 'Your Business', {
    x: logoRightX,
    y: y - 14,
    size: 16,
    font: fontBold,
    color: navy,
  });

  const bizLines = [
    ...wrapText(payload.businessAddress, 44),
    ...(payload.businessEmail ? [payload.businessEmail] : []),
  ];
  bizLines.slice(0, 4).forEach((ln, idx) => {
    page.drawText(ln, {
      x: logoRightX,
      y: y - 30 - idx * 12,
      size: 9,
      font: fontRegular,
      color: slate,
    });
  });

  // Right title
  const invLabel = 'INVOICE';
  const invW = fontBold.widthOfTextAtSize(invLabel, 24);
  page.drawText(invLabel, {
    x: width - margin - invW,
    y: y - 14,
    size: 24,
    font: fontBold,
    color: royal,
  });

  const metaRows = [
    `Invoice #: ${payload.invoiceNumber || '—'}`,
    `Date: ${payload.invoiceDate || '—'}`,
    `Due: ${payload.dueDate || '—'}`,
  ];
  metaRows.forEach((txt, idx) => {
    const tw = fontRegular.widthOfTextAtSize(txt, 9.5);
    page.drawText(txt, {
      x: width - margin - tw,
      y: y - 34 - idx * 13,
      size: 9.5,
      font: fontRegular,
      color: slate,
    });
  });

  y -= 105;
  page.drawLine({ start: { x: margin, y }, end: { x: width - margin, y }, thickness: 1, color: lineGray });
  y -= 24;

  // Bill To
  page.drawText('BILL TO', { x: margin, y, size: 8.5, font: fontBold, color: slate });
  y -= 15;
  page.drawText(payload.customerName || 'Client Name', { x: margin, y, size: 12, font: fontBold, color: navy });
  y -= 14;
  const custLines = [
    ...wrapText(payload.customerAddress, 55),
    ...(payload.customerEmail ? [payload.customerEmail] : []),
  ];
  custLines.slice(0, 5).forEach((ln) => {
    page.drawText(ln, { x: margin, y, size: 9.5, font: fontRegular, color: slate });
    y -= 13;
  });

  y -= 18;

  // Table Header
  const colDesc = margin + 10;
  const colQty = 355;
  const colPrice = 435;
  const colTotal = width - margin - 10;

  page.drawRectangle({
    x: margin,
    y: y - 6,
    width: width - margin * 2,
    height: 24,
    color: softBg,
    borderColor: lineGray,
    borderWidth: 0.8,
  });

  page.drawText('DESCRIPTION', { x: colDesc, y: y + 2, size: 8.5, font: fontBold, color: slate });
  page.drawText('QTY', { x: colQty - 10, y: y + 2, size: 8.5, font: fontBold, color: slate });
  page.drawText('UNIT PRICE', { x: colPrice - 30, y: y + 2, size: 8.5, font: fontBold, color: slate });
  const amtHeaderW = fontBold.widthOfTextAtSize('AMOUNT', 8.5);
  page.drawText('AMOUNT', { x: colTotal - amtHeaderW, y: y + 2, size: 8.5, font: fontBold, color: slate });

  y -= 26;

  // Line items
  for (const item of payload.items) {
    if (y < 140) {
      page = doc.addPage([595.28, 841.89]);
      y = height - margin;
    }
    const lineAmount = Math.max(0, item.quantity) * Math.max(0, item.unitPrice);
    const descLines = wrapText(item.description || 'Item', 46);
    const rowH = Math.max(18, descLines.length * 13 + 6);

    descLines.forEach((ln, idx) => {
      page.drawText(ln, { x: colDesc, y: y - idx * 12, size: 9.5, font: fontRegular, color: navy });
    });

    const qtyTxt = String(item.quantity);
    page.drawText(qtyTxt, { x: colQty - 4, y, size: 9.5, font: fontRegular, color: navy });

    const priceTxt = formatCurrencyAmount(item.unitPrice, payload.currency);
    page.drawText(priceTxt, { x: colPrice - 30, y, size: 9.5, font: fontRegular, color: navy });

    const totTxt = formatCurrencyAmount(lineAmount, payload.currency);
    const totW = fontBold.widthOfTextAtSize(totTxt, 9.5);
    page.drawText(totTxt, { x: colTotal - totW, y, size: 9.5, font: fontBold, color: navy });

    y -= rowH;
    page.drawLine({ start: { x: margin, y: y + 6 }, end: { x: width - margin, y: y + 6 }, thickness: 0.6, color: lineGray });
    y -= 6;
  }

  // Totals
  const totals = calculateInvoiceTotals(
    payload.items,
    payload.taxPercent,
    payload.discountValue,
    payload.discountType
  );

  y -= 10;
  const drawTotalRow = (label: string, value: string, bold = false, highlight = false) => {
    const f = bold ? fontBold : fontRegular;
    const size = bold ? 12 : 9.5;
    const labelX = 360;
    page.drawText(label, { x: labelX, y, size, font: f, color: highlight ? royal : slate });
    const vw = f.widthOfTextAtSize(value, size);
    page.drawText(value, { x: colTotal - vw, y, size, font: f, color: highlight ? royal : navy });
    y -= bold ? 22 : 16;
  };

  drawTotalRow('Subtotal', formatCurrencyAmount(totals.subtotal, payload.currency));
  if (totals.discountAmount > 0) {
    drawTotalRow(
      payload.discountType === 'percent' ? `Discount (${payload.discountValue}%)` : 'Discount',
      `-${formatCurrencyAmount(totals.discountAmount, payload.currency)}`
    );
  }
  drawTotalRow(`Tax (${payload.taxPercent}%)`, formatCurrencyAmount(totals.taxAmount, payload.currency));
  page.drawLine({ start: { x: 355, y: y + 8 }, end: { x: width - margin, y: y + 8 }, thickness: 1, color: lineGray });
  y -= 4;
  drawTotalRow('Grand Total', formatCurrencyAmount(totals.grandTotal, payload.currency), true, true);

  if (payload.notes.trim()) {
    y -= 18;
    page.drawText('NOTES', { x: margin, y, size: 8.5, font: fontBold, color: slate });
    y -= 14;
    wrapText(payload.notes, 85).slice(0, 6).forEach((ln) => {
      page.drawText(ln, { x: margin, y, size: 9, font: fontRegular, color: slate });
      y -= 12;
    });
  }

  return doc.save({ useObjectStreams: true });
}
