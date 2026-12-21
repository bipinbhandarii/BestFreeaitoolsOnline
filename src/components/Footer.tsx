import { CATEGORIES } from '../data/toolsCatalog';

interface FooterProps {
  onNavigate: (path: string) => void;
}

const COMPANY_LINKS = [
  { label: 'About Us', path: '/about' },
  { label: 'Contact Us', path: '/contact' },
  { label: 'FAQ', path: '/faq' },
];

const LEGAL_LINKS = [
  { label: 'Privacy Policy', path: '/privacy-policy' },
  { label: 'Terms & Conditions', path: '/terms' },
  { label: 'Disclaimer', path: '/disclaimer' },
  { label: 'Cookie Policy', path: '/cookie-policy' },
];

export function Footer({ onNavigate }: FooterProps) {
  const linkClass = 'text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors';

  return (
    <footer className="no-print mt-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-2.5 text-slate-900 dark:text-white"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-xs font-bold text-white"
              >
                B
              </span>
              <span className="font-display text-base font-bold tracking-tight">BestFree AI Tools</span>
            </a>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Your All-in-One Free Online Tools Platform. Fast, private utilities for documents, images, code, generators, and everyday calculations.
            </p>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-500">
              hello@bestfreeaitools.online
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Tool Categories</h3>
            <ul className="mt-3 space-y-2.5">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <a
                    href={cat.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(cat.path);
                    }}
                    className={linkClass}
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Pages</h3>
            <ul className="mt-3 space-y-2.5">
              <li>
                <a
                  href="/all-tools"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/all-tools');
                  }}
                  className={linkClass}
                >
                  All Tools Directory
                </a>
              </li>
              {COMPANY_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className={linkClass}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Legal & Privacy</h3>
            <ul className="mt-3 space-y-2.5">
              {LEGAL_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className={linkClass}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6 text-sm text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} BestFree AI Tools (bestfreeaitools.online). All rights reserved.</p>
          <p>Files are processed locally in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
