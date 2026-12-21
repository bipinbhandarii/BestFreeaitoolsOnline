import { useState, type ChangeEvent } from 'react';
import { Plus, Trash2, Download, Printer, Upload, Loader2 } from 'lucide-react';
import { calculateInvoiceTotals, formatCurrencyAmount, type InvoiceItemInput } from '../../utils/calculators';
import { generateInvoicePdfBytes } from '../../utils/invoicePdf';
import { downloadBlob } from '../../utils/download';
import { sanitizeFilename } from '../../utils/format';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR', 'JPY', 'AED'];

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function InvoiceGeneratorTool() {
  const [businessName, setBusinessName] = useState('Studio North Creative');
  const [businessAddress, setBusinessAddress] = useState('Online Digital Services');
  const [businessEmail, setBusinessEmail] = useState('billing@example.com');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('Alex Morgan');
  const [customerAddress, setCustomerAddress] = useState('742 Market Street, Suite 400');
  const [customerEmail, setCustomerEmail] = useState('alex@client.example');

  const [invoiceNumber, setInvoiceNumber] = useState('INV-1001');
  const [invoiceDate, setInvoiceDate] = useState(todayIso);
  const [dueDate, setDueDate] = useState(todayIso);
  const [currency, setCurrency] = useState('USD');
  const [taxPercent, setTaxPercent] = useState(10);
  const [discountValue, setDiscountValue] = useState(0);
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [notes, setNotes] = useState('Thank you for your business. Payment is due within 14 days.');

  const [items, setItems] = useState<InvoiceItemInput[]>([
    { id: '1', description: 'Website UX & Responsive Build', quantity: 1, unitPrice: 1200 },
    { id: '2', description: 'Technical SEO Configuration', quantity: 2, unitPrice: 150 },
  ]);

  const [exporting, setExporting] = useState(false);

  const totals = calculateInvoiceTotals(items, taxPercent, discountValue, discountType);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), description: '', quantity: 1, unitPrice: 0 },
    ]);
  };

  const updateItem = (id: string, patch: Partial<InvoiceItemInput>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoDataUrl(reader.result);
    };
    reader.readAsDataURL(f);
    e.target.value = '';
  };

  const handleDownloadPdf = async () => {
    setExporting(true);
    try {
      const bytes = await generateInvoicePdfBytes({
        businessName,
        businessAddress,
        businessEmail,
        logoDataUrl,
        customerName,
        customerAddress,
        customerEmail,
        invoiceNumber,
        invoiceDate,
        dueDate,
        currency,
        taxPercent,
        discountValue,
        discountType,
        notes,
        items,
      });
      downloadBlob(
        new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }),
        `invoice-${sanitizeFilename(invoiceNumber, 'document')}.pdf`
      );
    } finally {
      setExporting(false);
    }
  };

  const inputCls =
    'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none';

  return (
    <div className="space-y-8">
      {/* Editor Controls (hidden during print) */}
      <div className="no-print grid gap-8 xl:grid-cols-2">
        <div className="space-y-6">
          {/* Business details */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Business details</h2>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {logoDataUrl ? 'Replace Logo' : 'Upload Logo (PNG/JPG)'}
                <input type="file" accept="image/png,image/jpeg" onChange={handleLogoUpload} className="sr-only" />
              </label>
              {logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setLogoDataUrl(null)}
                  className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                >
                  Remove logo
                </button>
              )}
            </div>
            <input type="text" placeholder="Business name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={inputCls} aria-label="Business name" />
            <input type="text" placeholder="Business address" value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} className={inputCls} aria-label="Business address" />
            <input type="email" placeholder="Business email" value={businessEmail} onChange={(e) => setBusinessEmail(e.target.value)} className={inputCls} aria-label="Business email" />
          </div>

          {/* Client details */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Bill to (customer)</h2>
            <input type="text" placeholder="Customer name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className={inputCls} aria-label="Customer name" />
            <input type="text" placeholder="Customer address" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} className={inputCls} aria-label="Customer address" />
            <input type="email" placeholder="Customer email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className={inputCls} aria-label="Customer email" />
          </div>

          {/* Invoice meta */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="inv-num" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Invoice #</label>
              <input id="inv-num" type="text" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="inv-cur" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Currency</label>
              <select id="inv-cur" value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputCls}>
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="inv-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Invoice Date</label>
              <input id="inv-date" type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="inv-due" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Due Date</label>
              <input id="inv-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
            </div>
          </div>

          {/* Line items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Line items</h2>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add item
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    aria-label="Item description"
                    className={`${inputCls} col-span-6`}
                  />
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) })}
                    aria-label="Item quantity"
                    className={`${inputCls} col-span-2 font-mono tabular-nums`}
                  />
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(item.id, { unitPrice: Number(e.target.value) })}
                    aria-label="Item unit price"
                    className={`${inputCls} col-span-3 font-mono tabular-nums`}
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove line item"
                    className="col-span-1 flex justify-center rounded p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tax & Discount */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="inv-tax" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Tax (%)</label>
              <input id="inv-tax" type="number" min={0} max={100} step="0.5" value={taxPercent} onChange={(e) => setTaxPercent(Number(e.target.value))} className={`${inputCls} font-mono tabular-nums`} />
            </div>
            <div>
              <label htmlFor="inv-disc" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Discount</label>
              <input id="inv-disc" type="number" min={0} step="0.5" value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} className={`${inputCls} font-mono tabular-nums`} />
            </div>
            <div>
              <label htmlFor="inv-disctype" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Discount Type</label>
              <select id="inv-disctype" value={discountType} onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')} className={inputCls}>
                <option value="percent">Percent (%)</option>
                <option value="fixed">Fixed ({currency})</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="inv-notes" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Notes / Payment Terms</label>
            <textarea id="inv-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exporting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
              Download PDF
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Invoice
            </button>
          </div>
        </div>

        {/* Live Printable Invoice Sheet */}
        <div className="print-invoice-sheet rounded-2xl border border-slate-200 dark:border-slate-700 bg-white p-6 sm:p-8 text-slate-900 shadow-sm xl:sticky xl:top-24 xl:self-start">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="flex items-start gap-3">
              {logoDataUrl && (
                <img src={logoDataUrl} alt="Business logo" className="h-12 w-auto max-w-[120px] object-contain" />
              )}
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">{businessName || 'Your Business'}</h3>
                {businessAddress && <p className="text-xs text-slate-500 mt-0.5">{businessAddress}</p>}
                {businessEmail && <p className="text-xs text-slate-500">{businessEmail}</p>}
              </div>
            </div>
            <div className="text-right">
              <p className="font-display text-2xl font-bold tracking-tight text-blue-600">INVOICE</p>
              <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums"># {invoiceNumber || '—'}</p>
              <p className="font-mono text-xs text-slate-500 tabular-nums">Date: {invoiceDate}</p>
              <p className="font-mono text-xs text-slate-500 tabular-nums">Due: {dueDate}</p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold text-slate-500">Bill To</p>
            <p className="mt-1 text-sm font-bold text-slate-900">{customerName || 'Client Name'}</p>
            {customerAddress && <p className="text-xs text-slate-600">{customerAddress}</p>}
            {customerEmail && <p className="text-xs text-slate-600">{customerEmail}</p>}
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                  <th className="py-2 pr-2">Description</th>
                  <th className="py-2 px-2 text-right">Qty</th>
                  <th className="py-2 px-2 text-right">Rate</th>
                  <th className="py-2 pl-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-2 text-slate-800">{item.description || 'Item'}</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-700">{item.quantity}</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-700">
                      {formatCurrencyAmount(item.unitPrice, currency)}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono font-semibold tabular-nums text-slate-900">
                      {formatCurrencyAmount(Math.max(0, item.quantity) * Math.max(0, item.unitPrice), currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 ml-auto max-w-xs space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatCurrencyAmount(totals.subtotal, currency)}</span>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Discount {discountType === 'percent' ? `(${discountValue}%)` : ''}</span>
                <span className="font-mono tabular-nums">-{formatCurrencyAmount(totals.discountAmount, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Tax ({taxPercent}%)</span>
              <span className="font-mono tabular-nums">{formatCurrencyAmount(totals.taxAmount, currency)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="font-mono tabular-nums text-blue-600">{formatCurrencyAmount(totals.grandTotal, currency)}</span>
            </div>
          </div>

          {notes.trim() && (
            <div className="mt-8 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-500">Notes</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
