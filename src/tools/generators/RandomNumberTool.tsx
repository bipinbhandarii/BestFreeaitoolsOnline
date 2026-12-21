import { useState } from 'react';
import { Copy, Check, Dices, RotateCcw, AlertCircle } from 'lucide-react';
import { generateRandomNumbers } from '../../utils/generators';
import { copyToClipboard } from '../../utils/download';

export function RandomNumberTool() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(5);
  const [unique, setUnique] = useState(true);
  const [results, setResults] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    const res = generateRandomNumbers(min, max, count, unique);
    setError(res.error);
    setResults(res.numbers);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (results.length === 0) return;
    const ok = await copyToClipboard(results.join(', '));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="rng-min" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Minimum
          </label>
          <input
            id="rng-min"
            type="number"
            value={min}
            onChange={(e) => setMin(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label htmlFor="rng-max" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Maximum
          </label>
          <input
            id="rng-max"
            type="number"
            value={max}
            onChange={(e) => setMax(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label htmlFor="rng-count" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Quantity (1–1000)
          </label>
          <input
            id="rng-count"
            type="number"
            min={1}
            max={1000}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={unique}
          onChange={(e) => setUnique(e.target.checked)}
          className="h-4 w-4 accent-blue-600"
        />
        <span>Unique numbers only (no duplicates)</span>
      </label>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          <Dices className="h-4 w-4" aria-hidden="true" />
          Generate Numbers
        </button>
        {results.length > 0 && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy Results'}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setMin(1);
            setMax(100);
            setCount(5);
            setUnique(true);
            setResults([]);
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
      </div>

      {results.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3 tabular-nums">
            {results.length} random integer{results.length === 1 ? '' : 's'} generated
          </p>
          <div className="font-mono text-2xl font-bold leading-relaxed text-slate-900 dark:text-white tabular-nums break-words">
            {results.join(' · ')}
          </div>
        </div>
      )}
    </div>
  );
}
