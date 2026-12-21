import { useState, type FormEvent } from 'react';
import { ChevronRight, CheckCircle2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export type InfoPageKey =
  | 'about'
  | 'contact'
  | 'privacy-policy'
  | 'terms'
  | 'disclaimer'
  | 'cookie-policy'
  | 'faq';

interface PageDef {
  title: string;
  seoTitle: string;
  seoDescription: string;
  path: string;
  sections: Array<{ heading: string; body: string }>;
}

const INFO_PAGES: Record<Exclude<InfoPageKey, 'contact' | 'faq'>, PageDef> = {
  about: {
    title: 'About BestFree AI Tools',
    seoTitle: 'About Us | BestFree AI Tools',
    seoDescription: 'Learn about BestFree AI Tools and our commitment to free, fast, privacy-first online utilities.',
    path: '/about',
    sections: [
      {
        heading: 'Our mission',
        body: 'BestFree AI Tools (bestfreeaitools.online) provides practical, everyday online tools for PDF documents, images, web development, text analysis, QR and barcode generation, and business calculations — without account walls or hidden file uploads.',
      },
      {
        heading: 'Privacy by architecture',
        body: 'Whenever technically possible, processing runs directly inside your browser using modern JavaScript APIs such as Canvas, Web Crypto, PDF.js, and pdf-lib. Your personal documents, photos, passwords, and invoices stay on your device.',
      },
      {
        heading: 'Honest functionality',
        body: 'We clearly describe what each browser tool can and cannot do. For example, lossless PDF optimization preserves selectable text while raster compression converts pages to images, and Edit PDF adds overlays/annotations rather than reflowing existing embedded PDF text.',
      },
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy | BestFree AI Tools',
    seoDescription: 'Read how BestFree AI Tools handles local browser processing, preferences, and user privacy.',
    path: '/privacy-policy',
    sections: [
      {
        heading: 'Local file processing',
        body: 'Files you open in our PDF, image, and invoice tools are read and transformed locally in your browser memory. They are not uploaded to remote application servers.',
      },
      {
        heading: 'Passwords & generated data',
        body: 'Passwords and random numbers generated via crypto.getRandomValues exist temporarily in browser memory only. We do not log, store, or transmit generated outputs.',
      },
      {
        heading: 'Browser storage',
        body: 'We store only minimal interface preferences such as your selected light or dark theme in localStorage. You can clear this anytime through your browser settings.',
      },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    seoTitle: 'Terms & Conditions | BestFree AI Tools',
    seoDescription: 'Review the terms governing your use of BestFree AI Tools.',
    path: '/terms',
    sections: [
      {
        heading: 'Use of tools',
        body: 'All utilities on bestfreeaitools.online are provided free of charge for lawful personal and commercial workflows. Always keep backups of critical original documents before editing or compressing files.',
      },
      {
        heading: 'No warranty',
        body: 'Tools are provided on an "as is" basis without warranties of uninterrupted availability or suitability for specialized regulatory filings. Verify generated invoices, barcodes, and calculations before distributing them.',
      },
      {
        heading: 'User content',
        body: 'You retain full ownership and responsibility for any documents, images, code snippets, or text processed in your browser.',
      },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    seoTitle: 'Disclaimer | BestFree AI Tools',
    seoDescription: 'Important disclaimers regarding calculations, PDF editing, invoices, and browser-based tools.',
    path: '/disclaimer',
    sections: [
      {
        heading: 'General informational use',
        body: 'Calculators, invoice builders, and document utilities are designed to assist productivity. They do not constitute legal, tax, accounting, or cybersecurity advice.',
      },
      {
        heading: 'Technical boundaries',
        body: 'Browser-based PDF compression depends on the structure and embedded media of the source file. Encrypted or DRM-protected PDFs cannot be processed without first removing restrictions.',
      },
    ],
  },
  'cookie-policy': {
    title: 'Cookie Policy',
    seoTitle: 'Cookie Policy | BestFree AI Tools',
    seoDescription: 'How BestFree AI Tools uses essential local storage preferences.',
    path: '/cookie-policy',
    sections: [
      {
        heading: 'Essential preferences',
        body: 'BestFree AI Tools does not require tracking cookies for tool functionality. We use localStorage strictly to remember your preferred display theme (light or dark mode).',
      },
      {
        heading: 'Managing storage',
        body: 'You can inspect or remove site storage at any time inside your browser privacy and developer settings.',
      },
    ],
  },
};

const GENERAL_FAQS = [
  {
    q: 'Do I need to create an account to use BestFree AI Tools?',
    a: 'No account, registration, or credit card is needed for any tool on the platform.',
  },
  {
    q: 'Are files safe to process here?',
    a: 'Yes. PDFs, images, JSON payloads, text drafts, and invoice data are processed directly in your browser memory without uploading them to a backend server.',
  },
  {
    q: 'Which browsers are supported?',
    a: 'All modern versions of Chrome, Edge, Firefox, and Safari on desktop and mobile devices are supported.',
  },
  {
    q: 'Can I save generated QR codes and barcodes for printing?',
    a: 'Yes. Both tools export crisp high-resolution PNG and scalable vector SVG files suitable for print and web use.',
  },
  {
    q: 'Why does PDF compression sometimes show minimal savings?',
    a: 'Text-only or previously compressed PDFs already use compact streams. Raster compression can shrink scanned image-heavy PDFs further at the cost of converting text into images.',
  },
];

export function InfoPage({ pageKey }: { pageKey: InfoPageKey }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (pageKey === 'contact') {
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      if (!name.trim() || !email.trim() || !message.trim()) return;
      setSubmitted(true);
    };

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <SeoHead
          title="Contact Us | BestFree AI Tools"
          description="Send feedback, report a bug, or suggest a new free tool for BestFree AI Tools."
          path="/contact"
        />
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Contact Us
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          Have a tool suggestion, bug report, or question? Reach out via email at{' '}
          <a href="mailto:hello@bestfreeaitools.online" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            hello@bestfreeaitools.online
          </a>{' '}
          or prepare a message below.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
          {submitted ? (
            <div className="space-y-3 text-center py-6">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Message ready</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Because this platform runs entirely client-side without a mail backend, click below to open your email client with your message pre-filled.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a
                  href={`mailto:hello@bestfreeaitools.online?subject=${encodeURIComponent(`Message from ${name}`)}&body=${encodeURIComponent(`${message}\n\nReply to: ${email}`)}`}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Send via Email App
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Write another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="c-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
                <input
                  id="c-name"
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input
                  id="c-email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="c-msg" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Message</label>
                <textarea
                  id="c-msg"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Continue to Email
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (pageKey === 'faq') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <SeoHead
          title="Frequently Asked Questions | BestFree AI Tools"
          description="Answers to common questions about free online PDF, image, developer, generator, and calculator tools."
          path="/faq"
        />
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <div className="mt-8 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
          {GENERAL_FAQS.map((item, i) => (
            <details key={i} className="group py-4" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 dark:text-white">
                <span>{item.q}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-90" aria-hidden="true" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    );
  }

  const page = INFO_PAGES[pageKey];
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <SeoHead title={page.seoTitle} description={page.seoDescription} path={page.path} />
      <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        {page.title}
      </h1>
      <div className="mt-8 space-y-8">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{section.heading}</h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
