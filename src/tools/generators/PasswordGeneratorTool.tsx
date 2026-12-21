import { useEffect, useState } from 'react';
import { Copy, Check, RefreshCw, AlertCircle } from 'lucide-react';
import { generateSecurePassword, getPasswordStrengthLabel } from '../../utils/generators';
import { copyToClipboard } from '../../utils/download';

export function PasswordGeneratorTool() {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [entropyBits, setEntropyBits] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const regenerate = (opts = { length, uppercase, lowercase, numbers, symbols }) => {
    const res = generateSecurePassword(opts);
    setPassword(res.password);
    setEntropyBits(res.entropyBits);
    setError(res.error);
    setCopied(false);
  };

  useEffect(() => {
    regenerate({ length, uppercase, lowercase, numbers, symbols });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [length, uppercase, lowercase, numbers, symbols]);

  const strength = getPasswordStrengthLabel(entropyBits);
  const strengthColor =
    strength === 'Very strong'
      ? 'text-emerald-600 dark:text-emerald-400'
      : strength === 'Strong'
      ? 'text-blue-600 dark:text-blue-400'
      : strength === 'Fair'
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-red-600 dark:text-red-400';

  const handleCopy = async () => {
    if (!password) return;
    const ok = await copyToClipboard(password);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            readOnly
            value={password}
            aria-label="Generated password"
            placeholder="Select at least one character type"
            className="min-w-0 flex-1 bg-transparent font-mono text-lg font-semibold text-slate-900 dark:text-white focus:outline-none select-all"
          />
          <button
            type="button"
            onClick={() => regenerate()}
            aria-label="Regenerate password"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Regenerate
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!password}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {password && (
          <div className="mt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>
              Strength: <strong className={strengthColor}>{strength}</strong>
            </span>
            <span className="font-mono tabular-nums">~{entropyBits} bits entropy</span>
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="pw-len" className="flex items-center justify-between text-sm font-medium text-slate-800 dark:text-slate-200">
          <span>Password Length</span>
          <span className="font-mono text-base font-bold text-blue-600 dark:text-blue-400 tabular-nums">{length}</span>
        </label>
        <input
          id="pw-len"
          type="range"
          min={6}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full accent-blue-600"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { label: 'Uppercase (A–Z)', checked: uppercase, set: setUppercase },
          { label: 'Lowercase (a–z)', checked: lowercase, set: setLowercase },
          { label: 'Numbers (0–9)', checked: numbers, set: setNumbers },
          { label: 'Symbols (!@#$%...)', checked: symbols, set: setSymbols },
        ].map((item) => (
          <label
            key={item.label}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) => item.set(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Generated with <code className="font-mono">crypto.getRandomValues()</code> directly in your browser. Passwords are never saved or sent over the network.
      </p>
    </div>
  );
}
