import { lazy, Suspense, useState, type ComponentType } from 'react';
import { Loader2 } from 'lucide-react';
import { CATEGORY_BY_PATH, TOOL_BY_PATH } from './data/toolsCatalog';
import { useRouter } from './hooks/useRouter';
import { useTheme } from './hooks/useTheme';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { ToolPageLayout } from './components/ToolPageLayout';
import { HomePage } from './pages/HomePage';
import { AllToolsPage } from './pages/AllToolsPage';
import { InfoPage, type InfoPageKey } from './pages/InfoPage';

const TOOL_COMPONENTS: Record<string, ComponentType> = {
  'pdf-merge': lazy(() => import('./tools/pdf/PdfMergeTool').then((m) => ({ default: m.PdfMergeTool }))),
  'pdf-split': lazy(() => import('./tools/pdf/PdfSplitTool').then((m) => ({ default: m.PdfSplitTool }))),
  'pdf-compress': lazy(() => import('./tools/pdf/PdfCompressTool').then((m) => ({ default: m.PdfCompressTool }))),
  'pdf-to-jpg': lazy(() => import('./tools/pdf/PdfToJpgTool').then((m) => ({ default: m.PdfToJpgTool }))),
  'jpg-to-pdf': lazy(() => import('./tools/pdf/JpgToPdfTool').then((m) => ({ default: m.JpgToPdfTool }))),
  'pdf-watermark': lazy(() => import('./tools/pdf/PdfWatermarkTool').then((m) => ({ default: m.PdfWatermarkTool }))),
  'edit-pdf': lazy(() => import('./tools/pdf/EditPdfTool').then((m) => ({ default: m.EditPdfTool }))),
  'jpg-compressor': lazy(() => import('./tools/image/JpgCompressorTool').then((m) => ({ default: m.JpgCompressorTool }))),
  'png-compressor': lazy(() => import('./tools/image/PngCompressorTool').then((m) => ({ default: m.PngCompressorTool }))),
  'image-crop': lazy(() => import('./tools/image/ImageCropTool').then((m) => ({ default: m.ImageCropTool }))),
  'png-to-jpg': lazy(() => import('./tools/image/PngToJpgTool').then((m) => ({ default: m.PngToJpgTool }))),
  'web-code-generator': lazy(() => import('./tools/dev/WebCodeGeneratorTool').then((m) => ({ default: m.WebCodeGeneratorTool }))),
  'json-formatter': lazy(() => import('./tools/dev/JsonFormatterTool').then((m) => ({ default: m.JsonFormatterTool }))),
  'word-counter': lazy(() => import('./tools/text/WordCounterTool').then((m) => ({ default: m.WordCounterTool }))),
  'password-generator': lazy(() => import('./tools/generators/PasswordGeneratorTool').then((m) => ({ default: m.PasswordGeneratorTool }))),
  'url-to-qr': lazy(() => import('./tools/generators/QrCodeGeneratorTool').then((m) => ({ default: m.QrCodeGeneratorTool }))),
  'barcode-generator': lazy(() => import('./tools/generators/BarcodeGeneratorTool').then((m) => ({ default: m.BarcodeGeneratorTool }))),
  'random-number-generator': lazy(() => import('./tools/generators/RandomNumberTool').then((m) => ({ default: m.RandomNumberTool }))),
  'age-calculator': lazy(() => import('./tools/calculators/AgeCalculatorTool').then((m) => ({ default: m.AgeCalculatorTool }))),
  'percentage-calculator': lazy(() => import('./tools/calculators/PercentageCalculatorTool').then((m) => ({ default: m.PercentageCalculatorTool }))),
  'time-calculator': lazy(() => import('./tools/calculators/TimeCalculatorTool').then((m) => ({ default: m.TimeCalculatorTool }))),
  'invoice-generator': lazy(() => import('./tools/calculators/InvoiceGeneratorTool').then((m) => ({ default: m.InvoiceGeneratorTool }))),
};

const INFO_ROUTE_MAP: Record<string, InfoPageKey> = {
  '/about': 'about',
  '/contact': 'contact',
  '/privacy-policy': 'privacy-policy',
  '/terms': 'terms',
  '/disclaimer': 'disclaimer',
  '/cookie-policy': 'cookie-policy',
  '/faq': 'faq',
};

function ToolLoader() {
  return (
    <div className="flex min-h-[240px] items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
      <Loader2 className="h-5 w-5 animate-spin text-blue-600" aria-hidden="true" />
      <span>Loading tool...</span>
    </div>
  );
}

export default function App() {
  const { path, navigate } = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);

  const renderMain = () => {
    if (path === '/') {
      return <HomePage onNavigate={navigate} />;
    }
    if (path === '/all-tools') {
      return <AllToolsPage initialCategory="all" onNavigate={navigate} />;
    }
    const category = CATEGORY_BY_PATH.get(path);
    if (category) {
      return <AllToolsPage initialCategory={category.id} categoryInfo={category} onNavigate={navigate} />;
    }
    const infoKey = INFO_ROUTE_MAP[path];
    if (infoKey) {
      return <InfoPage pageKey={infoKey} />;
    }
    const tool = TOOL_BY_PATH.get(path);
    if (tool) {
      const ToolComponent = TOOL_COMPONENTS[tool.id];
      if (ToolComponent) {
        return (
          <ToolPageLayout tool={tool} onNavigate={navigate}>
            <Suspense fallback={<ToolLoader />}>
              <ToolComponent />
            </Suspense>
          </ToolPageLayout>
        );
      }
    }

    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
          Page not found
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          The page or tool at "{path}" does not exist.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          Back to Homepage
        </button>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      <Header
        currentPath={path}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      />
      <main className="flex-1">{renderMain()}</main>
      <Footer onNavigate={navigate} />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={navigate} />
    </div>
  );
}
