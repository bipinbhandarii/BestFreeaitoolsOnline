import { useState } from 'react';
import { Copy, Check, Download, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatJsonInput, minifyJsonInput, validateJsonInput } from '../../utils/generators';
import { copyToClipboard, downloadTextFile } from '../../utils/download';

const SAMPLE_JSON = `{
  "platform": "BestFree AI Tools",
  "domain": "bestfreeaitools.online",
  "categories": ["PDF", "Image", "Developer", "Generators", "Calculators"],
  "localProcessing": true,
  "toolCount": 22
}`;

export function JsonFormatterTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const runAction = (action: 'format2' | 'format4' | 'minify' | 'validate') => {
    const res =
      action === 'format2'
        ? formatJsonInput(input, 2)
        : action === 'format4'
        ? formatJsonInput(input, 4)
        : action === 'minify'
        ? minifyJsonInput(input)
        : validateJsonInput(input);

    if (!res.valid) {
      setStatus({ ok: false, message: res.error ?? 'Invalid JSON.' });
      return;
    }
    setOutput(res.output);
    setStatus({
      ok: true,
      message:
        action === 'minify'
          ? 'Valid JSON minified successfully.'
          : action === 'validate'
          ? 'Valid JSON syntax.'
          : 'Valid JSON formatted successfully.',
    });
  };

  const handleCopy = async () => {
    const content = output || input;
    if (!content) return;
    const ok = await copyToClipboard(content);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => runAction('format2')}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          Format (2 Spaces)
        </button>
        <button
          type="button"
          onClick={() => runAction('format4')}
          className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          Format (4 Spaces)
        </button>
        <button
          type="button"
          onClick={() => runAction('minify')}
          className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          Minify
        </button>
        <button
          type="button"
          onClick={() => runAction('validate')}
          className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          Validate
        </button>
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            disabled={!output && !input}
            onClick={() => downloadTextFile(output || input, 'formatted.json', 'application/json;charset=utf-8')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setInput('');
              setOutput('');
              setStatus(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {status && (
        <div
          role={status.ok ? 'status' : 'alert'}
          className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${
            status.ok
              ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : 'border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300'
          }`}
        >
          {status.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="font-mono text-xs">{status.message}</span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <label htmlFor="json-in" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Input JSON
          </label>
          <textarea
            id="json-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder='{"key": "value"}'
            className="h-96 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="json-out" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Formatted Output
          </label>
          <textarea
            id="json-out"
            readOnly
            value={output}
            placeholder="Formatted or minified JSON appears here."
            className="h-96 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
