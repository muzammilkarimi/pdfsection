/**
 * Turns OCR results (tesseract.js "blocks" output) into the same page layout that
 * lib/pdfLayout.js reads from a PDF's own text, so a scanned page can be edited line by line
 * exactly like a normal one. Pure functions: no DOM, no tesseract.
 *
 * Coordinates: OCR boxes are in pixels of the image that was read; the layout is in PDF points of
 * the page as shown (rotation applied), top-left origin. `scale` is image pixels per point.
 */

// letters that reach below the baseline, and ones that reach the cap height (or above)
const DESCENDERS = /[gjpqyQ,;()[\]{}|/\\_@$§µ]/;
const TALL = /[A-PR-Z0-9bdfhklt!?&#%]/;
// words that rise no higher than the x-height (some may still dip below the baseline)
const SHORT_ONLY = /^[acemnorsuvwxzgpqy.,:;\-–—'"`~^*+=<>]+$/;

const CAP_HEIGHT = 0.72; // cap / ascender height of common text fonts, in font sizes
const X_HEIGHT = 0.5;

const median = (values) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

const wordText = (w) => String(w.text || '').trim();

/**
 * Baseline and font size of one OCR line, in image pixels, from where its words sit:
 * the baseline is where words without descenders end; the size comes from how far tall
 * letters rise above it.
 */
export function lineMetrics(line) {
  const words = (line.words || []).filter((w) => wordText(w) && w.bbox);
  const box = line.bbox;
  // each word's own guess from its shape: how far it rises (tall or short letters) and drops
  const guesses = words.map((w) => {
    const t = wordText(w);
    const desc = DESCENDERS.test(t);
    const rise = TALL.test(t) ? CAP_HEIGHT : SHORT_ONLY.test(t) ? X_HEIGHT : null;
    const drop = desc ? 0.2 : 0;
    const size = rise ? (w.bbox.y1 - w.bbox.y0) / (rise + drop) : null;
    return { w, desc, rise, size, baseline: size ? w.bbox.y1 - drop * size : desc ? null : w.bbox.y1 };
  });
  // words without descenders sit right on the baseline; otherwise use the shape guesses
  const clean = guesses.filter((g) => !g.desc).map((g) => g.w.bbox.y1);
  const baseline = median(clean)
    ?? median(guesses.map((g) => g.baseline).filter((b) => b !== null))
    ?? (box ? box.y1 - (box.y1 - box.y0) * 0.2 : 0);
  const tallTops = guesses.filter((g) => g.rise === CAP_HEIGHT).map((g) => g.w.bbox.y0);
  const shortTops = guesses.filter((g) => g.rise === X_HEIGHT).map((g) => g.w.bbox.y0);
  let size = null;
  if (tallTops.length) size = (baseline - median(tallTops)) / CAP_HEIGHT;
  else if (shortTops.length) size = (baseline - median(shortTops)) / X_HEIGHT;
  if (!size || size <= 0) size = median(guesses.map((g) => g.size).filter(Boolean));
  if (!size || size <= 0) size = box ? (box.y1 - box.y0) * 0.85 : 10;
  return { baseline, size };
}

/**
 * Splits an OCR line into pieces wherever words are far apart (table cells, columns the OCR
 * put on one line), so each piece is edited on its own.
 */
function splitLine(words, size) {
  const pieces = [];
  let cur = null;
  for (const w of words) {
    if (cur && w.bbox.x0 - cur.at(-1).bbox.x1 > size * 1.6) {
      pieces.push(cur);
      cur = null;
    }
    (cur ||= []).push(w);
  }
  if (cur) pieces.push(cur);
  return pieces;
}

/**
 * @param {object} data      tesseract.js recognize() data, with `blocks`
 * @param {{ scale: number, width: number, height: number, minConfidence?: number }} page
 *   scale: image pixels per point; width/height: page size in points
 * @returns {{ width: number, height: number, segments: object[] }} layout for layoutToBlocks
 */
export function ocrToLayout(data, { scale, width, height, minConfidence = 35 }) {
  const segments = [];
  for (const block of data?.blocks || []) {
    for (const para of block.paragraphs || []) {
      // measure every line, then even out sizes inside the paragraph (OCR boxes are a bit noisy,
      // and lines of one paragraph must share a size to be grouped back together)
      const measured = [];
      for (const line of para.lines || []) {
        const words = (line.words || [])
          .filter((w) => wordText(w) && w.bbox && (w.confidence ?? 100) >= minConfidence * 0.5)
          .sort((a, b) => a.bbox.x0 - b.bbox.x0);
        if (!words.length || (line.confidence ?? 100) < minConfidence) continue;
        // a line of stray marks (dust, lines of a form) is not text
        if (!words.some((w) => /[\p{L}\p{N}]/u.test(wordText(w)))) continue;
        measured.push({ words, ...lineMetrics({ ...line, words }) });
      }
      const typical = median(measured.map((m) => m.size));
      for (const m of measured) {
        const size = typical && Math.abs(m.size - typical) <= typical * 0.18 ? typical : m.size;
        for (const piece of splitLine(m.words, size)) {
          const x0 = piece[0].bbox.x0;
          const x1 = piece.at(-1).bbox.x1;
          const text = piece.map(wordText).join(' ');
          const pt = (v) => v / scale;
          const run = {
            text,
            x: pt(x0),
            width: pt(x1 - x0),
            size: Math.round(pt(size) * 10) / 10,
            fontName: 'Helvetica',
            family: 'Helvetica',
            bold: false,
            italic: false,
            color: '000000',
            fontId: null,
          };
          segments.push({ x: run.x, baseline: pt(m.baseline), width: run.width, size: run.size, runs: [run], ocr: true });
        }
      }
    }
  }
  return { width, height, segments };
}

/** True when a page has (almost) no text of its own, so it is most likely a scan or a picture. */
export function looksScanned(blocks) {
  const chars = (blocks || []).reduce((n, b) => n + (b.str || '').replace(/\s/g, '').length, 0);
  return chars < 3;
}
