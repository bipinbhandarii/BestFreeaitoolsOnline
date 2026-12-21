import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { calculateExactAge } from '../../utils/calculators';

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function AgeCalculatorTool() {
  const [dob, setDob] = useState('1998-06-15');
  const [asOf, setAsOf] = useState(todayIso);

  const refDate = asOf ? new Date(`${asOf}T12:00:00`) : new Date();
  const { result, error } = calculateExactAge(dob, refDate);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="age-dob" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Date of Birth
          </label>
          <input
            id="age-dob"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label htmlFor="age-asof" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Age As Of Date
          </label>
          <input
            id="age-asof"
            type="date"
            value={asOf}
            onChange={(e) => setAsOf(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Exact Age</p>
            <div className="mt-2 flex flex-wrap items-baseline gap-6 tabular-nums">
              <div>
                <span className="font-display text-4xl font-bold text-blue-600 dark:text-blue-400">{result.years}</span>{' '}
                <span className="text-sm text-slate-600 dark:text-slate-400">years</span>
              </div>
              <div>
                <span className="font-display text-4xl font-bold text-slate-900 dark:text-white">{result.months}</span>{' '}
                <span className="text-sm text-slate-600 dark:text-slate-400">months</span>
              </div>
              <div>
                <span className="font-display text-4xl font-bold text-slate-900 dark:text-white">{result.days}</span>{' '}
                <span className="text-sm text-slate-600 dark:text-slate-400">days</span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 border-t border-slate-200 dark:border-slate-800 pt-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Days Lived</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {result.totalDaysLived.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Weeks</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {result.totalWeeksLived.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Born On</p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{result.bornWeekday}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Next Birthday</p>
              <p className="mt-1 font-mono text-lg font-bold text-violet-600 dark:text-violet-400 tabular-nums">
                {result.daysUntilNextBirthday === 0
                  ? 'Today!'
                  : `In ${result.daysUntilNextBirthday} day${result.daysUntilNextBirthday === 1 ? '' : 's'}`}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{result.nextBirthdayDate}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
