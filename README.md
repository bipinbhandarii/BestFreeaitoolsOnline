# BestFree AI Tools

Your All-in-One Free Online Tools Platform (`https://bestfreeaitools.online`).

## Included Tools (22 Browser-Based Utilities)

- **PDF Tools:** Merge PDF, Split PDF, Compress PDF, PDF to JPG, JPG to PDF, PDF Watermark, Edit PDF (annotations & overlays)
- **Image Tools:** JPG Compressor, PNG Compressor, Image Cropper, PNG to JPG
- **Developer Tools:** Web Code Generator (sandboxed iframe preview + 5 templates), JSON Formatter & Validator
- **Text Tools:** Word Counter
- **Generator Tools:** Password Generator (`crypto.getRandomValues`), URL to QR Code Generator (PNG/SVG), Barcode Generator (`CODE128`, `EAN13`, `UPC`, `CODE39`, `ITF14`), Random Number Generator
- **Calculators:** Age Calculator, Percentage Calculator, Time Calculator, Invoice Generator (live preview, print & PDF export)

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (light & dark mode)
- `pdf-lib`, `pdfjs-dist` (bundled worker), `jszip`, `qrcode`, `jsbarcode`, `lucide-react`

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

Deploy the generated `dist/` folder to any static hosting provider with SPA fallback to `index.html` (a `public/_redirects` rule is included).

## Unit Tests

```bash
npx tsx --test src/utils/tools.test.ts
```
