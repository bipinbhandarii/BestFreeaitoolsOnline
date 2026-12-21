export type ToolCategoryId = 'pdf' | 'image' | 'developer' | 'text' | 'generator' | 'calculator';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  id: string;
  path: string;
  name: string;
  category: ToolCategoryId;
  categoryLabel: string;
  shortDescription: string;
  seoTitle: string;
  seoDescription: string;
  icon: string;
  keywords: string[];
  popular?: boolean;
  recentlyAdded?: boolean;
  privacyNote: string;
  howToSteps: string[];
  faqs: ToolFaq[];
  relatedIds: string[];
}

export interface CategoryInfo {
  id: ToolCategoryId;
  path: string;
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'pdf',
    path: '/pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDF Tools',
    description: 'Merge, split, compress, convert, watermark, and annotate PDF documents directly in your browser.',
    seoTitle: 'Free PDF Tools – Merge, Split, Compress & Edit | BestFree AI Tools',
    seoDescription: 'Use free browser-based PDF tools to merge, split, compress, convert PDF to JPG, JPG to PDF, add watermarks, and annotate documents privately.',
  },
  {
    id: 'image',
    path: '/image-tools',
    name: 'Image Tools',
    shortName: 'Image Tools',
    description: 'Compress JPG and PNG files, crop with aspect ratio presets, and convert transparent PNGs to JPG.',
    seoTitle: 'Free Image Tools – Compress, Crop & Convert | BestFree AI Tools',
    seoDescription: 'Optimize JPG and PNG images, crop pictures interactively, and convert PNG to JPG with custom backgrounds right in your browser.',
  },
  {
    id: 'developer',
    path: '/developer-tools',
    name: 'Developer Tools',
    shortName: 'Developer',
    description: 'Build HTML, CSS, and JavaScript snippets in a sandboxed preview and format or validate JSON payloads.',
    seoTitle: 'Free Developer Tools – Code Sandbox & JSON Formatter | BestFree AI Tools',
    seoDescription: 'Test HTML, CSS, and JavaScript templates inside a safe sandboxed iframe and format, minify, or validate JSON instantly.',
  },
  {
    id: 'text',
    path: '/text-tools',
    name: 'Text Tools',
    shortName: 'Text',
    description: 'Count words, characters, sentences, paragraphs, and estimate reading time in real time.',
    seoTitle: 'Free Text Tools – Word & Character Counter | BestFree AI Tools',
    seoDescription: 'Measure word count, character limits, sentences, paragraphs, and estimated reading time with instant browser processing.',
  },
  {
    id: 'generator',
    path: '/generator-tools',
    name: 'Generator Tools',
    shortName: 'Generators',
    description: 'Create cryptographic passwords, custom QR codes, retail barcodes, and random integer sets.',
    seoTitle: 'Free Generator Tools – Password, QR, Barcode & Random | BestFree AI Tools',
    seoDescription: 'Generate secure random passwords, customizable QR codes, CODE128/EAN13/UPC barcodes, and unique random number lists.',
  },
  {
    id: 'calculator',
    path: '/calculators',
    name: 'Calculators',
    shortName: 'Calculators',
    description: 'Compute exact age, percentages, time durations, and generate downloadable PDF invoices.',
    seoTitle: 'Free Online Calculators & Invoice Generator | BestFree AI Tools',
    seoDescription: 'Calculate exact age, percentage increases and decreases, time durations, and build itemized PDF invoices free online.',
  },
];

export const TOOLS: ToolDefinition[] = [
  // PDF Tools (7)
  {
    id: 'pdf-compress',
    path: '/pdf-compress',
    name: 'PDF Compressor',
    category: 'pdf',
    categoryLabel: 'PDF Tools',
    shortDescription: 'Reduce PDF file size using lossless cleanup or image-aware re-compression with real byte stats.',
    seoTitle: 'Compress PDF Online Free – Honest Size Reduction | BestFree AI Tools',
    seoDescription: 'Analyze and compress PDF files locally in your browser. Compare original and output sizes before downloading your optimized PDF.',
    icon: 'Minimize2',
    keywords: ['compress pdf', 'shrink pdf', 'reduce pdf size', 'optimize pdf'],
    popular: true,
    privacyNote: 'Your PDF is processed completely inside your browser and never leaves your device.',
    howToSteps: [
      'Upload or drop a PDF file into the analyzer area.',
      'Choose a compression mode: balanced lossless cleanup or raster image optimization.',
      'Review the actual original size, output size, and percentage difference.',
      'Download the optimized PDF only when it meets your quality and size goals.',
    ],
    faqs: [
      {
        question: 'Why did my PDF size change very little?',
        answer: 'PDFs composed mainly of vector text or already compressed images often cannot be shrunk dramatically without losing clarity. Text-heavy files typically benefit from lossless stream cleanup, whereas scanned PDFs shrink more through image quality reduction.',
      },
      {
        question: 'Does raster compression keep text selectable?',
        answer: 'No. Converting pages to compressed JPEG images can shrink heavy scanned files significantly, but turns selectable text into images. The interface clearly explains this tradeoff before you run it.',
      },
    ],
    relatedIds: ['pdf-merge', 'pdf-split', 'pdf-to-jpg'],
  },
  {
    id: 'pdf-merge',
    path: '/pdf-merge',
    name: 'PDF Merger',
    category: 'pdf',
    categoryLabel: 'PDF Tools',
    shortDescription: 'Combine multiple PDF documents into one ordered file with drag-and-drop reordering.',
    seoTitle: 'Merge PDF Files Online Free – Combine & Reorder | BestFree AI Tools',
    seoDescription: 'Upload multiple PDF documents, reorder pages, remove unwanted files, and merge everything into a single downloadable PDF privately.',
    icon: 'Layers',
    keywords: ['merge pdf', 'combine pdf', 'join pdf', 'pdf binder'],
    popular: true,
    privacyNote: 'All PDF merging happens locally using pdf-lib with zero server uploads.',
    howToSteps: [
      'Select or drag and drop two or more PDF files.',
      'Use the Move Up and Move Down controls or drag rows to arrange the exact file order.',
      'Remove any file you do not need, then select Merge PDFs.',
      'Download your combined PDF document immediately.',
    ],
    faqs: [
      {
        question: 'Is there a strict file count limit?',
        answer: 'Processing runs in your browser memory, so most devices comfortably merge dozens of standard PDFs. Very large scanned files may take a few extra seconds.',
      },
      {
        question: 'Can I merge password-protected PDFs?',
        answer: 'Encrypted PDFs must be unlocked before merging because browsers cannot read secured streams without their owner/user password.',
      },
    ],
    relatedIds: ['pdf-split', 'pdf-compress', 'jpg-to-pdf'],
  },
  {
    id: 'pdf-split',
    path: '/pdf-split',
    name: 'PDF Split',
    category: 'pdf',
    categoryLabel: 'PDF Tools',
    shortDescription: 'Extract specific page ranges or split every page into separate PDF files and ZIP archives.',
    seoTitle: 'Split PDF Online Free – Extract Pages & Ranges | BestFree AI Tools',
    seoDescription: 'Split PDF documents by custom page ranges, extract selected pages, or save every page separately in a single ZIP download.',
    icon: 'Scissors',
    keywords: ['split pdf', 'extract pdf pages', 'separate pdf', 'pdf cutter'],
    privacyNote: 'Documents stay on your device throughout splitting and ZIP packaging.',
    howToSteps: [
      'Upload a PDF to inspect its total page count.',
      'Choose Range Extraction (e.g., 1-3, 5), Individual Selected Pages, or Split Every Page.',
      'Click Split PDF to generate your output files.',
      'Download individual PDFs or grab all resulting files in one ZIP archive.',
    ],
    faqs: [
      {
        question: 'How do I format page ranges?',
        answer: 'Use commas and hyphens such as "1-3, 5, 8-10". Duplicates are automatically removed and ordered ascending.',
      },
      {
        question: 'Does splitting lower document quality?',
        answer: 'No. Pages are copied losslessly as PDF objects, preserving original fonts, vector graphics, and embedded resolution.',
      },
    ],
    relatedIds: ['pdf-merge', 'pdf-to-jpg', 'pdf-watermark'],
  },
  {
    id: 'pdf-to-jpg',
    path: '/pdf-to-jpg',
    name: 'PDF to JPG',
    category: 'pdf',
    categoryLabel: 'PDF Tools',
    shortDescription: 'Render PDF page previews and export selected or all pages as JPG images or a ZIP bundle.',
    seoTitle: 'PDF to JPG Converter Free – High-Quality Page Export | BestFree AI Tools',
    seoDescription: 'Convert PDF pages to crisp JPG images with page previews, quality controls, individual downloads, and ZIP export.',
    icon: 'FileImage',
    keywords: ['pdf to jpg', 'pdf to image', 'convert pdf to jpeg', 'render pdf'],
    popular: true,
    privacyNote: 'Pages are rendered onto a local HTML5 canvas via PDF.js without uploading files.',
    howToSteps: [
      'Upload a PDF to automatically generate thumbnail previews of every page.',
      'Select all pages or click specific pages you want to export.',
      'Adjust JPG quality and rendering resolution scale.',
      'Download single JPGs or export the entire set as a ZIP file.',
    ],
    faqs: [
      {
        question: 'What scale should I pick for crisp text?',
        answer: '1.5x or 2x scale works best for readable presentations, web uploads, and printed thumbnails. Higher scales produce larger files and use more memory.',
      },
      {
        question: 'Can I convert only one page from a long document?',
        answer: 'Yes. Deselect All, click the exact page preview you need, and download that single JPG directly.',
      },
    ],
    relatedIds: ['jpg-to-pdf', 'jpg-compressor', 'pdf-split'],
  },
  {
    id: 'jpg-to-pdf',
    path: '/jpg-to-pdf',
    name: 'JPG to PDF',
    category: 'pdf',
    categoryLabel: 'PDF Tools',
    shortDescription: 'Combine JPG or PNG images into a clean PDF with custom page sizes, orientation, and margins.',
    seoTitle: 'JPG to PDF Converter Free – Custom Size & Margins | BestFree AI Tools',
    seoDescription: 'Arrange multiple JPG images, configure A4, Letter, or Fit page sizing, choose portrait or landscape orientation, and export a single PDF.',
    icon: 'Images',
    keywords: ['jpg to pdf', 'image to pdf', 'photos to pdf', 'jpeg to pdf'],
    popular: true,
    privacyNote: 'Images are embedded directly into your PDF inside your browser.',
    howToSteps: [
      'Upload one or more JPG (or PNG) image files.',
      'Reorder the images into the exact page sequence you want.',
      'Select page size (A4, US Letter, or Fit to Image), orientation, and margin spacing.',
      'Convert and download your finished PDF file.',
    ],
    faqs: [
      {
        question: 'Which page size keeps the original image dimensions?',
        answer: 'Choose "Fit to Image" to match each PDF page directly to its embedded image dimensions with optional margin padding.',
      },
      {
        question: 'Does orientation adjust automatically?',
        answer: 'Yes. When Auto is selected, wide images receive landscape pages and tall images receive portrait pages.',
      },
    ],
    relatedIds: ['pdf-to-jpg', 'image-crop', 'pdf-merge'],
  },
  {
    id: 'pdf-watermark',
    path: '/pdf-watermark',
    name: 'PDF Watermark',
    category: 'pdf',
    categoryLabel: 'PDF Tools',
    shortDescription: 'Stamp customizable text watermarks with font size, color, opacity, rotation, and page selection.',
    seoTitle: 'Add Watermark to PDF Free – Custom Text & Opacity | BestFree AI Tools',
    seoDescription: 'Apply custom text watermarks to all or selected PDF pages with full control over color, size, transparency, angle, and placement.',
    icon: 'Stamp',
    keywords: ['pdf watermark', 'stamp pdf', 'confidential watermark', 'protect pdf'],
    recentlyAdded: true,
    privacyNote: 'Watermarks are applied locally using pdf-lib with no external processing.',
    howToSteps: [
      'Upload your PDF document.',
      'Enter your watermark text and pick font size, color, opacity, rotation, and position.',
      'Apply to all pages or enter specific page numbers/ranges.',
      'Generate and download your watermarked PDF.',
    ],
    faqs: [
      {
        question: 'Can I place a diagonal watermark across the center?',
        answer: 'Yes. Select Center placement and set rotation to -45 or 45 degrees with opacity around 0.25 for a classic diagonal stamp.',
      },
      {
        question: 'Does this modify original PDF text?',
        answer: 'No. The watermark is drawn cleanly onto each selected page while preserving existing document content.',
      },
    ],
    relatedIds: ['edit-pdf', 'pdf-merge', 'pdf-split'],
  },
  {
    id: 'edit-pdf',
    path: '/edit-pdf',
    name: 'Edit PDF',
    category: 'pdf',
    categoryLabel: 'PDF Tools',
    shortDescription: 'Annotate PDFs with text boxes, drawings, shapes, highlights, signatures, and embedded images.',
    seoTitle: 'Edit PDF Online Free – Annotate, Sign & Draw | BestFree AI Tools',
    seoDescription: 'Preview PDF pages and add text, freehand ink, highlights, shapes, signatures, and images with undo/redo and downloadable output.',
    icon: 'PenTool',
    keywords: ['edit pdf', 'annotate pdf', 'sign pdf', 'draw on pdf'],
    recentlyAdded: true,
    privacyNote: 'Annotations are composited and exported entirely inside your browser.',
    howToSteps: [
      'Upload a PDF file to render its pages on the interactive annotation canvas.',
      'Use the toolbar to add text, freehand pen strokes, highlights, rectangles, circles, signatures, or images.',
      'Switch to Select mode to drag, resize, or delete added elements. Use Undo and Redo anytime.',
      'Click Save & Download PDF to embed all overlays into a new downloadable file.',
    ],
    faqs: [
      {
        question: 'Can this tool rewrite existing embedded PDF text?',
        answer: 'No. This editor adds new annotations and overlays (text boxes, white-out style shapes, drawings, highlights, signatures, and images) on top of existing PDF pages. It does not reflow or alter existing embedded font streams inside the original PDF.',
      },
      {
        question: 'Are undo and redo supported across pages?',
        answer: 'Yes. Every addition, move, resize, and deletion is tracked in your undo/redo history.',
      },
    ],
    relatedIds: ['pdf-watermark', 'pdf-merge', 'pdf-compress'],
  },

  // Image Tools (4)
  {
    id: 'jpg-compressor',
    path: '/jpg-compressor',
    name: 'JPG Compressor',
    category: 'image',
    categoryLabel: 'Image Tools',
    shortDescription: 'Compress one or more JPG photos with live quality sliders and accurate size reduction metrics.',
    seoTitle: 'Compress JPG Online Free – Bulk Photo Optimizer | BestFree AI Tools',
    seoDescription: 'Reduce JPEG file sizes directly in your browser. Adjust compression quality, compare before and after sizes, and download individually or as ZIP.',
    icon: 'ImageDown',
    keywords: ['jpg compressor', 'compress jpeg', 'reduce image size', 'photo optimizer'],
    popular: true,
    privacyNote: 'Images are re-encoded locally using the HTML5 Canvas API.',
    howToSteps: [
      'Drop one or multiple JPG images onto the uploader.',
      'Adjust the quality slider between 10% and 100% (optional max-width resize available).',
      'Inspect the original size, compressed size, and exact percentage saved for each file.',
      'Download individual images or grab all compressed JPGs as a ZIP archive.',
    ],
    faqs: [
      {
        question: 'What quality setting offers the best balance?',
        answer: 'For web publishing and email attachments, 70%–82% typically yields strong size savings with minimal visible difference.',
      },
      {
        question: 'What if a JPG becomes larger at 100% quality?',
        answer: 'Re-encoding an already compressed JPG at very high quality can increase size. Our tool shows the true byte difference honestly so you can lower quality or keep your original.',
      },
    ],
    relatedIds: ['png-compressor', 'image-crop', 'png-to-jpg'],
  },
  {
    id: 'png-compressor',
    path: '/png-compressor',
    name: 'PNG Compressor',
    category: 'image',
    categoryLabel: 'Image Tools',
    shortDescription: 'Optimize PNG graphics using color reduction and optional resizing while preserving transparency.',
    seoTitle: 'Compress PNG Online Free – Keep Transparency | BestFree AI Tools',
    seoDescription: 'Optimize PNG images locally with transparent background support, color quantization levels, dimension scaling, and batch ZIP download.',
    icon: 'Sparkles',
    keywords: ['png compressor', 'optimize png', 'transparent png', 'shrink png'],
    privacyNote: 'PNG optimization runs entirely on your device using Canvas pixel processing.',
    howToSteps: [
      'Upload one or multiple PNG images.',
      'Select an optimization level (lossless re-encode, moderate quantization, or aggressive color reduction) and optional resize percentage.',
      'Preview the transparency checkerboard and check exact byte savings.',
      'Download optimized PNG files or export them together as a ZIP.',
    ],
    faqs: [
      {
        question: 'Does compression preserve transparent backgrounds?',
        answer: 'Yes. Alpha channel transparency is preserved throughout optimization and export.',
      },
      {
        question: 'Why do photographic PNGs stay larger than JPGs?',
        answer: 'PNG is a lossless format suited for UI screenshots, logos, and icons. For photos without transparency, converting to JPG usually produces much smaller files.',
      },
    ],
    relatedIds: ['png-to-jpg', 'jpg-compressor', 'image-crop'],
  },
  {
    id: 'image-crop',
    path: '/image-crop',
    name: 'Image Cropper',
    category: 'image',
    categoryLabel: 'Image Tools',
    shortDescription: 'Drag and resize an interactive crop box with 1:1, 4:3, 16:9, 9:16, and Free aspect ratios.',
    seoTitle: 'Crop Image Online Free – Aspect Ratio Presets | BestFree AI Tools',
    seoDescription: 'Crop JPG and PNG images interactively with draggable handles, preset ratios (1:1, 4:3, 16:9, 9:16, Free), and crisp full-resolution export.',
    icon: 'Crop',
    keywords: ['image crop', 'crop jpg', 'crop png', 'photo cropper', 'aspect ratio'],
    popular: true,
    privacyNote: 'Cropping happens locally with pixel-accurate Canvas export.',
    howToSteps: [
      'Upload a JPG or PNG image to load the crop canvas.',
      'Choose an aspect ratio preset or keep it on Free for custom dimensions.',
      'Drag the crop window or pull the corner handles to frame your subject precisely.',
      'Choose PNG or JPG output format and download the cropped image.',
    ],
    faqs: [
      {
        question: 'Is the exported image at full native resolution?',
        answer: 'Yes. Crop coordinates map back to the original image dimensions rather than the scaled preview box.',
      },
      {
        question: 'Can I switch aspect ratios after dragging?',
        answer: 'Yes. Picking a new ratio automatically centers a matching selection inside the image bounds.',
      },
    ],
    relatedIds: ['jpg-compressor', 'png-compressor', 'png-to-jpg'],
  },
  {
    id: 'png-to-jpg',
    path: '/png-to-jpg',
    name: 'PNG to JPG',
    category: 'image',
    categoryLabel: 'Image Tools',
    shortDescription: 'Convert transparent PNGs to compact JPGs with custom background color and quality control.',
    seoTitle: 'PNG to JPG Converter Free – Background Color & Quality | BestFree AI Tools',
    seoDescription: 'Convert single or multiple PNG files to JPG with custom matte background colors for transparent areas and adjustable compression quality.',
    icon: 'RefreshCw',
    keywords: ['png to jpg', 'convert png to jpeg', 'transparent to white jpg'],
    privacyNote: 'All conversions execute directly in your browser without server uploads.',
    howToSteps: [
      'Upload one or more PNG images.',
      'Choose a background fill color to replace any transparent areas (default white).',
      'Set the JPG output quality slider and preview the matte result.',
      'Download individual JPG files or download all as a ZIP archive.',
    ],
    faqs: [
      {
        question: 'Why does PNG to JPG need a background color?',
        answer: 'The JPG format does not support transparency. Without choosing a fill color, transparent areas turn solid black in many encoders.',
      },
      {
        question: 'Can I convert a batch of PNGs at once?',
        answer: 'Yes. Upload multiple PNG files together to apply the same matte color and quality, then download them all in one ZIP file.',
      },
    ],
    relatedIds: ['jpg-compressor', 'png-compressor', 'jpg-to-pdf'],
  },

  // Developer Tools (2)
  {
    id: 'web-code-generator',
    path: '/web-code-generator',
    name: 'Web Code Generator',
    category: 'developer',
    categoryLabel: 'Developer Tools',
    shortDescription: 'Write HTML, CSS, and JavaScript with starter templates and a sandboxed live preview.',
    seoTitle: 'Web Code Generator – HTML, CSS & JS Sandbox | BestFree AI Tools',
    seoDescription: 'Edit HTML, CSS, and JavaScript side by side with starter templates, live sandboxed preview, one-click copy, and single-file HTML download.',
    icon: 'Code2',
    keywords: ['html editor', 'css playground', 'javascript sandbox', 'web code generator'],
    recentlyAdded: true,
    privacyNote: 'Preview runs inside an isolated sandboxed iframe with no access to the main app.',
    howToSteps: [
      'Pick a starter template such as Landing Page, Login Form, Navigation Bar, Pricing Card, or Contact Form.',
      'Edit HTML, CSS, and JavaScript in the tabbed code editor.',
      'Preview the output live inside the isolated sandbox iframe.',
      'Copy the combined snippet or download a standalone index.html file.',
    ],
    faqs: [
      {
        question: 'Is my preview code safely isolated?',
        answer: 'Yes. The live preview uses a strict sandboxed iframe without same-origin permissions, preventing preview scripts from accessing this website.',
      },
      {
        question: 'Can I download my work as a single HTML file?',
        answer: 'Yes. Click Download HTML to bundle your CSS inside a style tag and JavaScript inside a script tag into one portable file.',
      },
    ],
    relatedIds: ['json-formatter', 'word-counter', 'password-generator'],
  },
  {
    id: 'json-formatter',
    path: '/json-formatter',
    name: 'JSON Formatter',
    category: 'developer',
    categoryLabel: 'Developer Tools',
    shortDescription: 'Format, minify, and validate JSON payloads with clear syntax error diagnostics.',
    seoTitle: 'JSON Formatter & Validator Free – Beautify & Minify | BestFree AI Tools',
    seoDescription: 'Paste JSON to beautify with 2-space or 4-space indentation, minify for production, inspect clear syntax errors, copy, or download.',
    icon: 'Braces',
    keywords: ['json formatter', 'json validator', 'json beautifier', 'json minify'],
    privacyNote: 'JSON parsing happens entirely inside your browser via native JSON.parse.',
    howToSteps: [
      'Paste raw JSON into the input editor or load a sample payload.',
      'Click Format (2 or 4 spaces), Minify, or Validate.',
      'Review syntax error messages immediately if the JSON is malformed.',
      'Copy the processed JSON or download it as a .json file.',
    ],
    faqs: [
      {
        question: 'Does this support trailing commas or comments?',
        answer: 'Strict RFC 8259 JSON does not allow trailing commas or comments, so the validator accurately flags them.',
      },
      {
        question: 'Is any pasted API response transmitted?',
        answer: 'Never. All formatting and validation execute strictly in browser memory.',
      },
    ],
    relatedIds: ['web-code-generator', 'word-counter', 'password-generator'],
  },

  // Text Tool (1)
  {
    id: 'word-counter',
    path: '/word-counter',
    name: 'Word Counter',
    category: 'text',
    categoryLabel: 'Text Tools',
    shortDescription: 'Measure words, characters, sentences, paragraphs, and reading time as you type.',
    seoTitle: 'Word Counter Free – Characters, Sentences & Reading Time | BestFree AI Tools',
    seoDescription: 'Count words, characters with and without spaces, sentences, paragraphs, and estimated reading time in real time.',
    icon: 'AlignLeft',
    keywords: ['word counter', 'character counter', 'reading time', 'sentence count'],
    privacyNote: 'Text you type or paste is analyzed locally and never sent anywhere.',
    howToSteps: [
      'Type or paste your draft into the main text editor.',
      'Watch words, characters, characters without spaces, sentences, paragraphs, and reading time update live.',
      'Click Copy Summary to copy the statistics or Clear Text to start fresh.',
    ],
    faqs: [
      {
        question: 'How is reading time estimated?',
        answer: 'Reading time uses an average silent reading speed of 225 words per minute.',
      },
      {
        question: 'Are line breaks counted as paragraphs?',
        answer: 'Paragraphs are split by one or more blank lines, matching standard markdown and article formatting.',
      },
    ],
    relatedIds: ['json-formatter', 'percentage-calculator', 'password-generator'],
  },

  // Generator Tools (4)
  {
    id: 'password-generator',
    path: '/password-generator',
    name: 'Password Generator',
    category: 'generator',
    categoryLabel: 'Generator Tools',
    shortDescription: 'Generate cryptographically secure random passwords with custom length and character sets.',
    seoTitle: 'Secure Password Generator – Crypto Random | BestFree AI Tools',
    seoDescription: 'Create strong, unpredictable passwords using crypto.getRandomValues with configurable length, symbols, numbers, and instant copy.',
    icon: 'ShieldCheck',
    keywords: ['password generator', 'random password', 'strong password', 'crypto password'],
    privacyNote: 'Passwords are generated via crypto.getRandomValues and are never stored or logged.',
    howToSteps: [
      'Choose your desired password length from 4 to 128 characters.',
      'Toggle uppercase letters, lowercase letters, numbers, and symbols.',
      'Review the estimated entropy strength and click Regenerate for a fresh password.',
      'Click Copy to place the password on your clipboard.',
    ],
    faqs: [
      {
        question: 'Why use crypto.getRandomValues instead of Math.random?',
        answer: 'Math.random is not cryptographically secure. crypto.getRandomValues uses your operating system entropy source for unpredictable output.',
      },
      {
        question: 'Does the site save passwords I generate?',
        answer: 'No. Generated passwords exist only in temporary component state while the page is open.',
      },
    ],
    relatedIds: ['random-number-generator', 'url-to-qr', 'json-formatter'],
  },
  {
    id: 'url-to-qr',
    path: '/url-to-qr',
    name: 'QR Code Generator',
    category: 'generator',
    categoryLabel: 'Generator Tools',
    shortDescription: 'Turn any validated URL into a customizable QR code downloadable as crisp PNG or SVG.',
    seoTitle: 'URL to QR Code Generator Free – PNG & SVG | BestFree AI Tools',
    seoDescription: 'Generate custom-colored QR codes for websites with URL validation, size options, foreground/background pickers, and PNG or SVG download.',
    icon: 'QrCode',
    keywords: ['qr code generator', 'url to qr', 'free qr', 'qr svg'],
    popular: true,
    privacyNote: 'QR codes are encoded locally in your browser without third-party tracking redirects.',
    howToSteps: [
      'Enter your website URL (for example, https://bestfreeaitools.online).',
      'Customize foreground and background colors and choose an export size.',
      'Preview the live QR code and confirm it has strong contrast for scanning.',
      'Download as a high-resolution PNG or scalable vector SVG.',
    ],
    faqs: [
      {
        question: 'Do these QR codes expire?',
        answer: 'No. Your exact destination URL is encoded directly into the QR pattern with no redirect server in between.',
      },
      {
        question: 'Should I use PNG or SVG?',
        answer: 'PNG is ideal for documents, slides, and social media. SVG is best for print banners, packaging, and graphic design tools.',
      },
    ],
    relatedIds: ['barcode-generator', 'password-generator', 'invoice-generator'],
  },
  {
    id: 'barcode-generator',
    path: '/barcode-generator',
    name: 'Barcode Generator',
    category: 'generator',
    categoryLabel: 'Generator Tools',
    shortDescription: 'Create crisp CODE128, EAN-13, UPC-A, CODE39, and ITF-14 barcodes in PNG or SVG.',
    seoTitle: 'Barcode Generator Free – CODE128, EAN-13 & UPC | BestFree AI Tools',
    seoDescription: 'Generate scannable retail and inventory barcodes with real check-digit validation, live SVG preview, and PNG or SVG export.',
    icon: 'ScanBarcode',
    keywords: ['barcode generator', 'ean13', 'upc generator', 'code128'],
    recentlyAdded: true,
    privacyNote: 'Barcodes are rendered strictly inside your browser with JsBarcode.',
    howToSteps: [
      'Choose a barcode format (CODE128, EAN-13, UPC-A, CODE39, or ITF-14).',
      'Enter your text or product digits. Invalid lengths or check digits display clear hints.',
      'Toggle text display, bar width, height, and colors.',
      'Download the finished barcode as PNG or SVG.',
    ],
    faqs: [
      {
        question: 'Why does EAN-13 reject my number?',
        answer: 'EAN-13 requires either 12 digits (checksum computed automatically) or 13 digits whose last check digit matches the GS1 modulo-10 calculation.',
      },
      {
        question: 'Which format works for general inventory labels?',
        answer: 'CODE128 is the most versatile option because it supports letters, numbers, and common ASCII symbols in a compact width.',
      },
    ],
    relatedIds: ['url-to-qr', 'random-number-generator', 'invoice-generator'],
  },
  {
    id: 'random-number-generator',
    path: '/random-number-generator',
    name: 'Random Number Generator',
    category: 'generator',
    categoryLabel: 'Generator Tools',
    shortDescription: 'Generate single or multiple random integers with unique-only mode and crypto randomness.',
    seoTitle: 'Random Number Generator Free – Unique Integer Sets | BestFree AI Tools',
    seoDescription: 'Pick random numbers between custom min and max values, enforce unique non-repeating results, copy lists, or reset instantly.',
    icon: 'Dices',
    keywords: ['random number generator', 'rng', 'dice', 'unique random numbers'],
    privacyNote: 'Random integers are produced locally via crypto.getRandomValues.',
    howToSteps: [
      'Enter minimum and maximum integer bounds.',
      'Specify how many numbers to generate (up to 1,000).',
      'Enable Unique Numbers Only if duplicates are not allowed.',
      'Generate, copy the comma-separated output, or reset anytime.',
    ],
    faqs: [
      {
        question: 'Can I generate lottery-style non-repeating picks?',
        answer: 'Yes. Set your min/max range, enter the count, and check Unique Numbers Only.',
      },
      {
        question: 'Are the minimum and maximum numbers included?',
        answer: 'Yes. Both endpoints are inclusive when drawing random integers.',
      },
    ],
    relatedIds: ['password-generator', 'percentage-calculator', 'time-calculator'],
  },

  // Calculator Tools (4)
  {
    id: 'age-calculator',
    path: '/age-calculator',
    name: 'Age Calculator',
    category: 'calculator',
    categoryLabel: 'Calculators',
    shortDescription: 'Calculate exact age in years, months, and days, total days lived, and next birthday countdown.',
    seoTitle: 'Age Calculator Free – Exact Years, Months & Days | BestFree AI Tools',
    seoDescription: 'Find your exact age from date of birth, total days and weeks lived, day of the week born, and countdown to your next birthday.',
    icon: 'CalendarDays',
    keywords: ['age calculator', 'birthday countdown', 'how old am i', 'days lived'],
    privacyNote: 'Your birth date is processed locally and never recorded.',
    howToSteps: [
      'Select or type your date of birth.',
      'Optionally adjust the target "As Of" date (defaults to today).',
      'View exact years, months, days, total days lived, and your next birthday countdown.',
    ],
    faqs: [
      {
        question: 'How are leap-day birthdays handled?',
        answer: 'For February 29 birthdays, the next birthday indicator uses February 28 in non-leap years and February 29 in leap years.',
      },
      {
        question: 'Why does total days use UTC midnight?',
        answer: 'Using UTC midnight avoids daylight saving time offsets that create 23- or 25-hour local days.',
      },
    ],
    relatedIds: ['time-calculator', 'percentage-calculator', 'invoice-generator'],
  },
  {
    id: 'percentage-calculator',
    path: '/percentage-calculator',
    name: 'Percentage Calculator',
    category: 'calculator',
    categoryLabel: 'Calculators',
    shortDescription: 'Solve percentage of a number, percent increase/decrease, and part-to-whole ratios.',
    seoTitle: 'Percentage Calculator Free – Increase, Decrease & Ratio | BestFree AI Tools',
    seoDescription: 'Quickly calculate X% of Y, what percentage X is of Y, percentage change, and increase or decrease values.',
    icon: 'Percent',
    keywords: ['percentage calculator', 'percent increase', 'percent decrease', 'ratio calculator'],
    privacyNote: 'All calculations execute instantaneously in browser memory.',
    howToSteps: [
      'Choose the formula card that matches your question.',
      'Enter your numbers into the labeled input fields.',
      'Read the live result and step-by-step formula breakdown immediately.',
    ],
    faqs: [
      {
        question: 'What happens if the base number is zero?',
        answer: 'Percentage change and part-of-whole ratios divide by the base value, so zero triggers a clear "cannot divide by zero" message instead of NaN.',
      },
    ],
    relatedIds: ['age-calculator', 'time-calculator', 'invoice-generator'],
  },
  {
    id: 'time-calculator',
    path: '/time-calculator',
    name: 'Time Calculator',
    category: 'calculator',
    categoryLabel: 'Calculators',
    shortDescription: 'Add or subtract durations, convert seconds/minutes/hours/days, and measure time spans.',
    seoTitle: 'Time Calculator Free – Add, Subtract & Convert | BestFree AI Tools',
    seoDescription: 'Add and subtract hours, minutes, and seconds, convert between time units, and measure exact durations including overnight shifts.',
    icon: 'Clock',
    keywords: ['time calculator', 'add time', 'time duration', 'convert seconds to hours'],
    privacyNote: 'Calculations run instantaneously on your device.',
    howToSteps: [
      'Switch between Add/Subtract Time, Duration Between Times, and Unit Converter tabs.',
      'Enter hours, minutes, seconds, or start and end clock times.',
      'Read the normalized output and copy results with one click.',
    ],
    faqs: [
      {
        question: 'How does Duration handle overnight shifts?',
        answer: 'When the end time is earlier than the start time (for example, 22:30 to 06:00), the calculator automatically assumes the span crossed midnight.',
      },
    ],
    relatedIds: ['age-calculator', 'percentage-calculator', 'invoice-generator'],
  },
  {
    id: 'invoice-generator',
    path: '/invoice-generator',
    name: 'Invoice Generator',
    category: 'calculator',
    categoryLabel: 'Calculators',
    shortDescription: 'Build itemized professional invoices with logo upload, tax, discounts, print, and PDF download.',
    seoTitle: 'Free Invoice Generator – Create & Download PDF Invoices | BestFree AI Tools',
    seoDescription: 'Create clean itemized invoices with your logo, multi-currency totals, automatic tax and discount calculations, print view, and PDF download.',
    icon: 'Receipt',
    keywords: ['invoice generator', 'free invoice pdf', 'billing maker', 'receipt builder'],
    popular: true,
    privacyNote: 'Invoice details and logos stay inside your browser and are never sent to any backend.',
    howToSteps: [
      'Enter your business details, optional logo, customer details, invoice number, and dates.',
      'Add line items with descriptions, quantities, and unit prices.',
      'Set your currency, discount (percentage or fixed), and tax percentage.',
      'Review the live invoice preview, then Download PDF or Print directly.',
    ],
    faqs: [
      {
        question: 'What logo formats work inside the generated PDF?',
        answer: 'PNG and JPG logos embed cleanly at the top of both the live preview and the downloaded PDF.',
      },
      {
        question: 'Is tax applied before or after discount?',
        answer: 'Discount is subtracted from the subtotal first to compute the taxable amount, then tax is calculated on that taxable amount.',
      },
    ],
    relatedIds: ['percentage-calculator', 'pdf-merge', 'url-to-qr'],
  },
];

export const TOOL_BY_PATH = new Map(TOOLS.map((t) => [t.path, t]));
export const TOOL_BY_ID = new Map(TOOLS.map((t) => [t.id, t]));
export const CATEGORY_BY_PATH = new Map(CATEGORIES.map((c) => [c.path, c]));
export const POPULAR_TOOLS = TOOLS.filter((t) => t.popular);
export const RECENT_TOOLS = TOOLS.filter((t) => t.recentlyAdded);
