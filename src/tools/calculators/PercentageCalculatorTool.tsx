import { useState } from 'react';
import {
  percentageOf,
  whatPercentOf,
  percentageChange,
  applyPercentageChange,
} from '../../utils/calculators';

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : Number(n.toFixed(4)).toString();
}

export function PercentageCalculatorTool() {
  const [p1, setP1] = useState('15');
  const [v1, setV1] = useState('240');

  const [part2, setPart2] = useState('45');
  const [total2, setTotal2] = useState('180');

  const [from3, setFrom3] = useState('100');
  const [to3, setTo3] = useState('125');

  const [base4, setBase4] = useState('200');
  const [pct4, setPct4] = useState('20');
  const [mode4, setMode4] = useState<'increase' | 'decrease'>('increase');

  const res1 = percentageOf(Number(p1) || 0, Number(v1) || 0);
  const res2 = whatPercentOf(Number(part2) || 0, Number(total2) || 0);
  const res3 = percentageChange(Number(from3) || 0, Number(to3) || 0);
  const res4 = applyPercentageChange(Number(base4) || 0, Number(pct4) || 0, mode4);

  const inputCls =
    'w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none tabular-nums';

  return (
    <div className="divide-y divide-slate-200 dark:divide-slate-800">
      {/* 1. X% of Y */}
      <div className="py-5 first:pt-0 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <span>What is</span>
          <input type="number" aria-label="Percentage value" value={p1} onChange={(e) => setP1(e.target.value)} className={inputCls} />
          <span>% of</span>
          <input type="number" aria-label="Base number" value={v1} onChange={(e) => setV1(e.target.value)} className={inputCls} />
          <span>?</span>
        </div>
        <div className="font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
          {fmt(res1)}
        </div>
      </div>

      {/* 2. X is what % of Y */}
      <div className="py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input type="number" aria-label="Part value" value={part2} onChange={(e) => setPart2(e.target.value)} className={inputCls} />
          <span>is what % of</span>
          <input type="number" aria-label="Whole total value" value={total2} onChange={(e) => setTotal2(e.target.value)} className={inputCls} />
          <span>?</span>
        </div>
        <div className="font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
          {res2 === null ? <span className="text-sm text-red-600">Cannot divide by 0</span> : `${fmt(res2)}%`}
        </div>
      </div>

      {/* 3. Percentage change */}
      <div className="py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <span>Change from</span>
          <input type="number" aria-label="Starting value" value={from3} onChange={(e) => setFrom3(e.target.value)} className={inputCls} />
          <span>to</span>
          <input type="number" aria-label="Ending value" value={to3} onChange={(e) => setTo3(e.target.value)} className={inputCls} />
        </div>
        <div className="font-mono text-2xl font-bold tabular-nums">
          {res3 === null ? (
            <span className="text-sm text-red-600">Base cannot be 0</span>
          ) : (
            <span className={res3 >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
              {res3 >= 0 ? `+${fmt(res3)}%` : `${fmt(res3)}%`}
            </span>
          )}
        </div>
      </div>

      {/* 4. Increase / Decrease */}
      <div className="py-5 last:pb-0 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <select
            value={mode4}
            aria-label="Increase or decrease"
            onChange={(e) => setMode4(e.target.value as 'increase' | 'decrease')}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          >
            <option value="increase">Increase</option>
            <option value="decrease">Decrease</option>
          </select>
          <input type="number" aria-label="Amount to adjust" value={base4} onChange={(e) => setBase4(e.target.value)} className={inputCls} />
          <span>by</span>
          <input type="number" aria-label="Adjustment percent" value={pct4} onChange={(e) => setPct4(e.target.value)} className={inputCls} />
          <span>%</span>
        </div>
        <div className="font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
          {fmt(res4)}
        </div>
      </div>
    </div>
  );
}
