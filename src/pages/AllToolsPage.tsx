import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { CATEGORIES, TOOLS, type CategoryInfo, type ToolCategoryId } from '../data/toolsCatalog';
import { SeoHead } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';

interface AllToolsPageProps {
  initialCategory?: ToolCategoryId | 'all';
  categoryInfo?: CategoryInfo;
  onNavigate: (path: string) => void;
}

export function AllToolsPage({ initialCategory = 'all', categoryInfo, onNavigate }: AllToolsPageProps) {
  const [filter, setFilter] = useState<ToolCategoryId | 'all'>(initialCategory);
  const [query, setQuery] = useState('');

  // Keep filter aligned when route changes across category pages
  const activeFilter = categoryInfo ? categoryInfo.id : filter;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (activeFilter !== 'all' && t.category !== activeFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q) ||
        t.shortDescription.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [activeFilter, query]);

  const title = categoryInfo
    ? categoryInfo.seoTitle
    : 'All Free Online Tools – PDF, Image, Developer & Calculators | BestFree AI Tools';
  const description = categoryInfo
    ? categoryInfo.seoDescription
    : 'Browse every free browser-based utility on BestFree AI Tools including PDF tools, image compressors, code sandbox, generators, and calculators.';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead title={title} description={description} path={categoryInfo?.path ?? '/all-tools'} />

      <div className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {categoryInfo ? categoryInfo.name : 'All Online Tools'}
        </h1>
        <p className="mt-2.5 text-base text-slate-600 dark:text-slate-300">
          {categoryInfo
            ? categoryInfo.description
            : `Explore all ${TOOLS.length} free browser-based tools across PDF, image, developer, text, generator, and calculator workflows.`}
        </p>
      </div>

      {/* Filter bar & search */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              if (categoryInfo) onNavigate('/all-tools');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All ({TOOLS.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setFilter(cat.id);
                if (categoryInfo) onNavigate(cat.path);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeFilter === cat.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools..."
            aria-label="Filter tools by name or keyword"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No tools found matching "{query}".
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            Clear filter
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((tool) => (
            <ToolCard key={tool.id} tool={tool} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}
