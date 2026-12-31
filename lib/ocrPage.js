'use client';

/**
 * Reads the text of a scanned PDF page with OCR (tesseract.js), in the browser. The page never
 * leaves the device; the first run downloads the OCR engine and the language data once.
 */

import { ocrToLayout } from '@/lib/ocrLayout';

// Languages offered for scans. The editor's fonts cover Latin script.
export const OCR_LANGUAGES = [
  { id: 'eng', label: 'English' },
  { id: 'spa', label: 'Spanish' },
  { id: 'fra', label: 'French' },
  { id: 'deu', label: 'German' },
  { id: 'ita', label: 'Italian' },
  { id: 'por', label: 'Portuguese' },
  { id: 'nld', label: 'Dutch' },
  { id: 'pol', label: 'Polish' },
  { id: 'tur', label: 'Turkish' },
  { id: 'ind', label: 'Indonesian' },
];

/** The scan language that matches the browser's language, or English. */
export function defaultOcrLanguage() {
  if (typeof navigator === 'undefined') return 'eng';
  const code = (navigator.language || 'en').slice(0, 2).toLowerCase();
  const map = { en: 'eng', es: 'spa', fr: 'fra', de: 'deu', it: 'ita', pt: 'por', nl: 'nld', pl: 'pol', tr: 'tur', id: 'ind' };
  return map[code] || 'eng';
}

let workerPromise = null;
let workerLang = null;
let onProgress = null;

async function getWorker(lang) {
  if (workerPromise && workerLang === lang) return workerPromise;
  if (workerPromise) {
    const old = workerPromise;
    workerPromise = null;
    old.then((w) => w.terminate()).catch(() => {});
  }
  workerLang = lang;
  workerPromise = import('tesseract.js').then(({ createWorker }) =>
    createWorker(lang, 1, {
      logger: (m) => {
        if (!onProgress) return;
        // loading the engine and language is the first third, reading the page the rest
        if (m.status === 'recognizing text') onProgress(0.35 + 0.65 * (m.progress || 0));
        else onProgress(0.35 * (m.progress || 0));
      },
    })
  );
  workerPromise.catch(() => { workerPromise = null; });
  return workerPromise;
}

/** Frees the OCR engine (closing the file, leaving the page). */
export function releaseOcr() {
  if (!workerPromise) return;
  const old = workerPromise;
  workerPromise = null;
  old.then((w) => w.terminate()).catch(() => {});
}

/**
 * Reads one page and returns a layout like extractPageLayout's (points, page as shown).
 * @param {object} page       pdf.js page
 * @param {{ rotation?: number, lang?: string, onProgress?: (fraction:number)=>void }} opts
 */
let queue = Promise.resolve();

export function ocrPageLayout(page, opts = {}) {
  // one page at a time: the engine reads one image at once, and progress belongs to that page
  const job = queue.then(() => readPage(page, opts));
  queue = job.catch(() => {});
  return job;
}

async function readPage(page, { rotation = 0, lang = 'eng', onProgress: progress } = {}) {
  const base = page.getViewport({ scale: 1, rotation });
  // about 300 dpi, which OCR reads best, without making a huge canvas for big pages
  const scale = Math.max(1.5, Math.min(300 / 72, 4200 / Math.max(base.width, base.height)));
  const viewport = page.getViewport({ scale, rotation });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;

  onProgress = progress || null;
  try {
    const worker = await getWorker(lang);
    const { data } = await worker.recognize(canvas, {}, { blocks: true, text: false });
    return ocrToLayout(data, { scale, width: base.width, height: base.height });
  } finally {
    onProgress = null;
    canvas.width = 0;
    canvas.height = 0;
  }
}
