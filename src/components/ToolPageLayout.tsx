import type { ReactNode } from 'react';
import { ChevronRight, ShieldCheck, ArrowRight } from 'lucide-react';
import { CATEGORIES, TOOL_BY_ID, type ToolDefinition } from '../data/toolsCatalog';
import { SeoHead } from './SeoHead';
import { ToolIcon } from './ToolIcon';

interface ToolPageLayoutProps {
  tool: ToolDefinition;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export function ToolPageLayout({ tool, onNavigate, children }: ToolPageLayoutProps) {
  const category = CATEGORIES.find((c) => c.id === tool.category);
  const relatedTools = tool.relatedIds
    .map((id) => TOOL_BY_ID.get(id))
    .filter((t): t is ToolDefinition => Boolean(t));

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tool.name,
      url: `https://bestfreeaitools.online${tool.path}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      description: tool.seoDescription,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://bestfreeaitools.online/' },
        ...(category
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: category.name,
                item: `https://bestfreeaitools.online${category.path}`,
              },
            ]
          : []),
        {
          '@type': 'ListItem',
          position: category ? 3 : 2,
          name: tool.name,
          item: `https://bestfreeaitools.online${tool.path}`,
        },
      ],
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <SeoHead title={tool.seoTitle} description={tool.seoDescription} path={tool.path} jsonLd={jsonLd} />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="no-print mb-6 flex flex-wrap items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        {category && (
          <>
            <a
              href={category.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(category.path);
              }}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {category.name}
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </>
        )}
        <span className="font-medium text-slate-900 dark:text-slate-100">{tool.name}</span>
      </nav>

      {/* Tool Heading */}
      <div className="no-print mb-8 max-w-3xl">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>{tool.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>Browser-Based</span>
          <span aria-hidden="true">·</span>
          <span>No Sign-Up</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {tool.name}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {tool.shortDescription}
        </p>
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>{tool.privacyNote}</span>
        </p>
      </div>

      {/* Interactive Tool Surface */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 shadow-sm">
        {children}
      </section>

      {/* How to use & FAQ */}
      <div className="no-print mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">How to use {tool.name}</h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tool.howToSteps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
                  {String(i + 1).padStart(2, '0')}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Frequently asked questions</h2>
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {tool.faqs.map((faq, i) => (
              <details key={i} className="group py-3.5" open={i === 0}>
                <summary className="cursor-pointer list-none font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section className="no-print mt-12">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Related tools</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {relatedTools.map((rel) => (
              <a
                key={rel.id}
                href={rel.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(rel.path);
                }}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-colors hover:border-blue-500/60"
              >
                <div>
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <ToolIcon name={rel.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{rel.name}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {rel.shortDescription}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400">
                  Open tool
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
