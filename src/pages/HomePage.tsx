import { useMemo, useState, type FormEvent } from 'react';
import { Search, ShieldCheck, Zap, Layers, Lock, ChevronRight, ArrowRight } from 'lucide-react';
import { CATEGORIES, POPULAR_TOOLS, RECENT_TOOLS, TOOLS } from '../data/toolsCatalog';
import { SeoHead } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const HOME_FAQS = [
  {
    q: 'Are all tools on BestFree AI Tools free to use?',
    a: 'Yes. Every PDF, image, developer, text, generator, and calculator tool on BestFree AI Tools is completely free with no account signup or subscription required.',
  },
  {
    q: 'Are my files uploaded to a remote server?',
    a: 'No. PDF merging, splitting, compression, image cropping, PNG conversion, QR code generation, password creation, and invoice PDF exports all run locally inside your browser.',
  },
  {
    q: 'Can I use these tools on mobile phones and tablets?',
    a: 'Yes. Every interface adapts smoothly for Android phones, iPhones, tablets, laptops, and desktop displays.',
  },
  {
    q: 'Do PDF compression and Edit PDF have any technical limitations?',
    a: 'Yes, and we state them clearly inside each tool. Text-only PDFs may shrink only slightly with lossless optimization, raster compression converts text to images, and Edit PDF adds overlays/annotations rather than rewriting existing embedded font streams.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [query, setQuery] = useState('');

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q) ||
        t.shortDescription.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [query]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searchMatches.length > 0) {
      onNavigate(searchMatches[0].path);
    } else if (query.trim()) {
      onNavigate('/all-tools');
    }
  };

  return (
    <div>
      <SeoHead
        title="BestFree AI Tools – All-in-One Free Online Tools Platform"
        description="Compress, merge, split, and edit PDFs, optimize images, format JSON, generate QR codes, barcodes, passwords, and invoices free in your browser."
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'BestFree AI Tools',
          url: 'https://bestfreeaitools.online/',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-blue-50/90 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-96 max-w-5xl rounded-full bg-gradient-to-r from-blue-500/15 via-violet-500/15 to-blue-500/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
          <h1 className="mx-auto max-w-3xl font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl leading-[1.12]">
            All Your Essential Tools.{' '}
            <span className="block sm:inline bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent mt-1 sm:mt-0">
              One Free Platform.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            Compress, convert, edit, calculate and create. Everything you need in one place — processed privately inside your browser with zero sign-up.
          </p>

          {/* Hero Search Bar */}
          <div className="relative mx-auto mt-9 max-w-2xl">
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-lg shadow-slate-900/5 focus-within:border-blue-600"
            >
              <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search free online tools"
                placeholder="Search any tool — PDF merge, QR code, invoice, crop..."
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none sm:text-base"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 cursor-pointer"
              >
                Search
              </button>
            </form>

            {query.trim() && (
              <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-left shadow-xl">
                {searchMatches.length === 0 ? (
                  <p className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                    No matching tool found for "{query}".
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {searchMatches.map((tool) => (
                      <li key={tool.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate(tool.path);
                            setQuery('');
                          }}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{tool.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{tool.categoryLabel}</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Popular Shortcuts */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Popular:</span>
            {[
              POPULAR_TOOLS[0],
              POPULAR_TOOLS[1],
              POPULAR_TOOLS[4],
              POPULAR_TOOLS[6],
              POPULAR_TOOLS[7],
            ]
              .filter(Boolean)
              .map((tool) => (
                <a
                  key={tool.id}
                  href={tool.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tool.path);
                  }}
                  className="underline decoration-slate-300 dark:decoration-slate-700 underline-offset-4 hover:text-blue-600 dark:hover:text-blue-400 hover:decoration-blue-500 transition-colors"
                >
                  {tool.name}
                </a>
              ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Popular Tools */}
        <section className="py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Popular Tools
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Fastest everyday utilities used across documents, images, and business tasks.
              </p>
            </div>
            <a
              href="/all-tools"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/all-tools');
              }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Browse all {TOOLS.length} tools
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {POPULAR_TOOLS.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onNavigate={onNavigate} />
            ))}
          </div>
        </section>

        {/* Tool Categories */}
        {CATEGORIES.map((category) => {
          const catTools = TOOLS.filter((t) => t.category === category.id);
          if (catTools.length === 0) return null;
          return (
            <section
              key={category.id}
              className="border-t border-slate-200 dark:border-slate-800 py-14"
            >
              <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {category.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                    {category.description}
                  </p>
                </div>
                <a
                  href={category.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(category.path);
                  }}
                  className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                >
                  View {category.shortName} ({catTools.length})
                </a>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {catTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} onNavigate={onNavigate} />
                ))}
              </div>
            </section>
          );
        })}

        {/* Recently Added */}
        <section className="border-t border-slate-200 dark:border-slate-800 py-14">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Recently Added Tools
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            New interactive utilities ready for immediate browser use.
          </p>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RECENT_TOOLS.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onNavigate={onNavigate} />
            ))}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="border-t border-slate-200 dark:border-slate-800 py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Why choose BestFree AI Tools
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Built for practical daily productivity without forced logins, paywalls, or unnecessary file uploads.
            </p>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Local Browser Privacy',
                desc: 'PDFs, photos, invoices, and code stay on your device during processing.',
              },
              {
                icon: Zap,
                title: 'Instant Output',
                desc: 'No upload queues or waiting rooms. Process files directly inside modern browser APIs.',
              },
              {
                icon: Layers,
                title: 'Honest Results',
                desc: 'See actual byte deltas, syntax errors, and transparent explanations of technical limits.',
              },
              {
                icon: Lock,
                title: 'Security First',
                desc: 'Sandboxed code previews and cryptographically secure password generation.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2.5">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-slate-200 dark:border-slate-800 py-16">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
              {HOME_FAQS.map((item, idx) => (
                <details key={idx} className="group py-4" open={idx === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 dark:text-white">
                    <span>{item.q}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-90" aria-hidden="true" />
                  </summary>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
