import { useState } from 'react';
import { addOrSubtractTime, calculateTimeDuration, convertTimeValue } from '../../utils/calculators';

export function TimeCalculatorTool() {
  const [tab, setTab] = useState<'math' | 'duration' | 'convert'>('math');

  // Add/Subtract state
  const [op, setOp] = useState<'add' | 'subtract'>('add');
  const [h1, setH1] = useState(2);
  const [m1, setM1] = useState(45);
  const [s1, setS1] = useState(30);
  const [h2, setH2] = useState(1);
  const [m2, setM2] = useState(30);
  const [s2, setS2] = useState(45);

  // Duration state
  const [startT, setStartT] = useState('09:15');
  const [endT, setEndT] = useState('17:45');

  // Convert state
  const [val, setVal] = useState(3600);
  const [unit, setUnit] = useState<'seconds' | 'minutes' | 'hours' | 'days'>('seconds');

  const mathRes = addOrSubtractTime({ hours: h1, minutes: m1, seconds: s1 }, { hours: h2, minutes: m2, seconds: s2 }, op);
  const durRes = calculateTimeDuration(startT, endT);
  const convRes = convertTimeValue(Number.isFinite(val) ? val : 0, unit);

  const inputCls =
    'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white tabular-nums';

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
        {(
          [
            { id: 'math', label: 'Add / Subtract Time' },
            { id: 'duration', label: 'Duration Between Times' },
            { id: 'convert', label: 'Unit Converter' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'math' && (
        <div className="space-y-5 max-w-2xl">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Hours</label>
              <input type="number" min={0} value={h1} onChange={(e) => setH1(Number(e.target.value) || 0)} className={inputCls} />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Minutes</label>
              <input type="number" min={0} value={m1} onChange={(e) => setM1(Number(e.target.value) || 0)} className={inputCls} />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Seconds</label>
              <input type="number" min={0} value={s1} onChange={(e) => setS1(Number(e.target.value) || 0)} className={inputCls} />
            </div>
          </div>

          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => setOp('add')}
              className={`rounded-md px-4 py-1.5 text-xs font-semibold cursor-pointer ${op === 'add' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
            >
              + Add
            </button>
            <button
              type="button"
              onClick={() => setOp('subtract')}
              className={`rounded-md px-4 py-1.5 text-xs font-semibold cursor-pointer ${op === 'subtract' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
            >
              − Subtract
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Hours</label>
              <input type="number" min={0} value={h2} onChange={(e) => setH2(Number(e.target.value) || 0)} className={inputCls} />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Minutes</label>
              <input type="number" min={0} value={m2} onChange={(e) => setM2(Number(e.target.value) || 0)} className={inputCls} />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Seconds</label>
              <input type="number" min={0} value={s2} onChange={(e) => setS2(Number(e.target.value) || 0)} className={inputCls} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Result</p>
            <p className="mt-1 font-mono text-3xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
              {mathRes.negative ? '−' : ''}
              {mathRes.hours}h {mathRes.minutes}m {mathRes.seconds}s
            </p>
            <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              Total: {mathRes.totalSeconds.toLocaleString()} seconds ({(mathRes.totalSeconds / 60).toFixed(2)} minutes)
            </p>
          </div>
        </div>
      )}

      {tab === 'duration' && (
        <div className="space-y-5 max-w-xl">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="dur-start" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Start Time
              </label>
              <input id="dur-start" type="time" value={startT} onChange={(e) => setStartT(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="dur-end" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                End Time
              </label>
              <input id="dur-end" type="time" value={endT} onChange={(e) => setEndT(e.target.value)} className={inputCls} />
            </div>
          </div>
          {durRes && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Elapsed Duration {durRes.crossedMidnight ? '(overnight span)' : ''}
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                {durRes.hours}h {durRes.minutes}m
              </p>
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {durRes.totalMinutes.toLocaleString()} minutes · {(durRes.totalMinutes / 60).toFixed(2)} decimal hours
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'convert' && (
        <div className="space-y-5 max-w-2xl">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="conv-val" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Value
              </label>
              <input id="conv-val" type="number" value={val} onChange={(e) => setVal(Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label htmlFor="conv-unit" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                From Unit
              </label>
              <select
                id="conv-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as 'seconds' | 'minutes' | 'hours' | 'days')}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="seconds">Seconds</option>
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
                <option value="days">Days</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4 border-t border-slate-200 dark:border-slate-800 pt-5">
            {[
              { label: 'Seconds', v: convRes.seconds },
              { label: 'Minutes', v: convRes.minutes },
              { label: 'Hours', v: convRes.hours },
              { label: 'Days', v: convRes.days },
            ].map((row) => (
              <div key={row.label}>
                <p className="text-xs text-slate-500 dark:text-slate-400">{row.label}</p>
                <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {Number(row.v.toFixed(4)).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
