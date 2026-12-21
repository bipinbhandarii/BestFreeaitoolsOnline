import { useMemo, useState } from 'react';
import { Copy, Check, Download, RotateCcw } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../../utils/download';

interface TemplateDef {
  id: string;
  label: string;
  html: string;
  css: string;
  js: string;
}

const TEMPLATES: TemplateDef[] = [
  {
    id: 'landing',
    label: 'Landing Page',
    html: `<main class="hero">
  <span class="kicker">New release</span>
  <h1>Ship clean web tools faster.</h1>
  <p>A lightweight starter layout with responsive typography, soft surfaces, and accessible contrast.</p>
  <button id="ctaBtn">Get Started</button>
  <p id="msg" class="msg"></p>
</main>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; }
.hero { max-width: 640px; margin: 72px auto; padding: 0 24px; text-align: center; }
.kicker { font-size: 13px; font-weight: 600; color: #2563eb; }
h1 { font-size: 2.5rem; margin: 12px 0; letter-spacing: -0.02em; }
p { color: #475569; line-height: 1.6; }
button { margin-top: 20px; background: #2563eb; color: #fff; border: 0; border-radius: 10px; padding: 12px 24px; font-weight: 600; cursor: pointer; }
button:hover { background: #1d4ed8; }
.msg { margin-top: 12px; font-size: 14px; color: #059669; font-weight: 500; }`,
    js: `document.getElementById('ctaBtn').addEventListener('click', () => {
  document.getElementById('msg').textContent = 'Clicked! Edit the HTML, CSS, or JS tabs to customize.';
});`,
  },
  {
    id: 'login',
    label: 'Login Form',
    html: `<form id="loginForm" class="card">
  <h2>Sign in</h2>
  <label>Email<input type="email" id="email" placeholder="you@example.com" required /></label>
  <label>Password<input type="password" id="password" placeholder="••••••••" required /></label>
  <button type="submit">Continue</button>
  <p id="status"></p>
</form>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f1f5f9; font-family: system-ui, sans-serif; }
.card { width: 320px; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 28px; box-shadow: 0 8px 24px rgba(15,23,42,.06); }
h2 { margin: 0 0 18px; color: #0f172a; }
label { display: block; font-size: 13px; color: #334155; margin-bottom: 14px; font-weight: 500; }
input { width: 100%; box-sizing: border-box; margin-top: 6px; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; }
button { width: 100%; background: #2563eb; color: #fff; border: 0; padding: 11px; border-radius: 8px; font-weight: 600; cursor: pointer; }
#status { font-size: 13px; margin-top: 12px; color: #2563eb; }`,
    js: `document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  document.getElementById('status').textContent = 'Form validated for ' + email;
});`,
  },
  {
    id: 'navbar',
    label: 'Navigation Bar',
    html: `<header class="nav">
  <a class="brand" href="#">Studio</a>
  <nav>
    <a href="#">Features</a>
    <a href="#">Pricing</a>
    <a href="#">Docs</a>
  </nav>
  <button id="toggle">Menu</button>
</header>
<div class="content"><p>Resize or click the links to preview this sticky header layout.</p></div>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #f8fafc; }
.nav { display: flex; align-items: center; justify-content: space-between; padding: 16px 28px; background: #fff; border-bottom: 1px solid #e2e8f0; }
.brand { font-weight: 800; color: #0f172a; text-decoration: none; font-size: 18px; }
nav { display: flex; gap: 22px; }
nav a { color: #475569; text-decoration: none; font-size: 14px; font-weight: 500; }
nav a:hover { color: #2563eb; }
#toggle { background: #2563eb; color: #fff; border: 0; padding: 8px 14px; border-radius: 8px; cursor: pointer; }
.content { padding: 36px 28px; color: #475569; }`,
    js: `document.getElementById('toggle').addEventListener('click', () => {
  alert('Interactive button works inside the sandboxed preview.');
});`,
  },
  {
    id: 'pricing',
    label: 'Pricing Card',
    html: `<section class="card">
  <h3>Pro Plan</h3>
  <div class="price">$19<span>/month</span></div>
  <p>For growing teams shipping products every week.</p>
  <ul>
    <li>Unlimited projects</li>
    <li>Custom domains</li>
    <li>Priority email support</li>
  </ul>
  <button id="buy">Choose Pro</button>
</section>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f8fafc; font-family: system-ui, sans-serif; }
.card { width: 300px; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; }
h3 { margin: 0; color: #2563eb; font-size: 15px; }
.price { font-size: 40px; font-weight: 800; color: #0f172a; margin: 10px 0; }
.price span { font-size: 14px; font-weight: 500; color: #64748b; }
p { color: #475569; font-size: 14px; }
ul { padding-left: 18px; color: #334155; font-size: 14px; line-height: 1.9; }
button { width: 100%; margin-top: 14px; background: #7c3aed; color: #fff; border: 0; padding: 12px; border-radius: 10px; font-weight: 600; cursor: pointer; }`,
    js: `document.getElementById('buy').addEventListener('click', (e) => {
  e.target.textContent = 'Selected!';
});`,
  },
  {
    id: 'contact',
    label: 'Contact Form',
    html: `<form id="contact" class="box">
  <h2>Contact us</h2>
  <input placeholder="Your name" required />
  <input type="email" placeholder="Email address" required />
  <textarea rows="4" placeholder="How can we help?" required></textarea>
  <button type="submit">Send Message</button>
  <p id="done"></p>
</form>`,
    css: `body { margin: 0; padding: 36px; background: #f8fafc; font-family: system-ui, sans-serif; }
.box { max-width: 420px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 24px; display: grid; gap: 12px; }
h2 { margin: 0 0 6px; color: #0f172a; }
input, textarea { padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }
button { background: #2563eb; color: #fff; border: 0; padding: 11px; border-radius: 8px; font-weight: 600; cursor: pointer; }
#done { color: #059669; font-size: 14px; margin: 0; }`,
    js: `document.getElementById('contact').addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('done').textContent = 'Demo submission captured inside sandbox.';
});`,
  },
];

export function WebCodeGeneratorTool() {
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [html, setHtml] = useState(TEMPLATES[0].html);
  const [css, setCss] = useState(TEMPLATES[0].css);
  const [js, setJs] = useState(TEMPLATES[0].js);
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');
  const [copied, setCopied] = useState(false);

  const loadTemplate = (id: string) => {
    const found = TEMPLATES.find((t) => t.id === id);
    if (!found) return;
    setTemplateId(found.id);
    setHtml(found.html);
    setCss(found.css);
    setJs(found.js);
  };

  const combinedDoc = useMemo(() => {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>${css}</style>
</head>
<body>
${html}
<script>${js}<\/script>
</body>
</html>`;
  }, [html, css, js]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(combinedDoc);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => loadTemplate(t.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                templateId === t.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy Code'}
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(combinedDoc, `${templateId}-snippet.html`, 'text/html;charset=utf-8')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download HTML
          </button>
          <button
            type="button"
            onClick={() => loadTemplate(templateId)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70">
            {(['html', 'css', 'js'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                  activeTab === tab
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab === 'js' ? 'JavaScript' : tab.toUpperCase()}
              </button>
            ))}
          </div>
          <textarea
            aria-label={`${activeTab.toUpperCase()} code editor`}
            value={activeTab === 'html' ? html : activeTab === 'css' ? css : js}
            onChange={(e) => {
              if (activeTab === 'html') setHtml(e.target.value);
              else if (activeTab === 'css') setCss(e.target.value);
              else setJs(e.target.value);
            }}
            spellCheck={false}
            className="h-[420px] w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
          />
        </div>

        <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 px-4 py-2.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Sandboxed Live Preview</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Isolated iframe</span>
          </div>
          <iframe
            title="Live code preview"
            sandbox="allow-scripts"
            srcDoc={combinedDoc}
            className="h-[420px] w-full border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
