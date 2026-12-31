import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ocrToLayout, lineMetrics, looksScanned } from '@/lib/ocrLayout';
import { layoutToBlocks } from '@/lib/pdfTextBlocks';

// A word as tesseract.js reports it, for text whose baseline is at `base` px with capitals `cap` px tall.
// Short letters rise half the font size; descenders drop 0.2 of it.
const word = (text, x0, x1, base, size, conf = 90) => {
  const tall = /[A-PR-Z0-9bdfhklt]/.test(text);
  const desc = /[gjpqy,]/.test(text);
  return {
    text,
    confidence: conf,
    bbox: { x0, x1, y0: base - size * (tall ? 0.72 : 0.5), y1: base + (desc ? size * 0.2 : 0) },
  };
};
const line = (words, conf = 90) => ({
  words,
  confidence: conf,
  bbox: {
    x0: Math.min(...words.map((w) => w.bbox.x0)),
    x1: Math.max(...words.map((w) => w.bbox.x1)),
    y0: Math.min(...words.map((w) => w.bbox.y0)),
    y1: Math.max(...words.map((w) => w.bbox.y1)),
  },
});

// a page read at 4 px per point: 12 pt text is 48 px
const S = 4;
const page = { scale: S, width: 600, height: 800 };

test('the baseline ignores descenders and the size comes from tall letters', () => {
  const m = lineMetrics(line([word('Happy', 0, 100, 400, 48), word('cats', 110, 190, 400, 48), word('play', 200, 280, 400, 48)]));
  assert.equal(m.baseline, 400);
  assert.ok(Math.abs(m.size - 48) < 0.01);
  // only short letters: measured from the x-height
  const s = lineMetrics(line([word('we', 0, 50, 300, 40), word('scan', 60, 140, 300, 40)]));
  assert.ok(Math.abs(s.size - 40) < 0.01);
  // every word dips below the line: each word's shape still gives the baseline
  const d = lineMetrics(line([word('gyp', 0, 60, 500, 40), word('jpg', 70, 130, 500, 40)]));
  assert.ok(Math.abs(d.baseline - 500) < 0.01);
  assert.ok(Math.abs(d.size - 40) < 0.01);
});

test('OCR lines become layout segments in points that group into paragraphs', () => {
  const data = {
    blocks: [{
      paragraphs: [{
        lines: [
          line([word('Total', 200, 300, 400, 48), word('due', 320, 390, 400, 48)]),
          // a slightly different size from noisy boxes is evened out within the paragraph
          line([word('Thank', 200, 320, 466, 50), word('you', 340, 410, 466, 50)]),
        ],
      }],
    }],
  };
  const layout = ocrToLayout(data, page);
  assert.equal(layout.segments.length, 2);
  const [first, second] = layout.segments;
  assert.equal(first.runs[0].text, 'Total due');
  assert.equal(first.x, 50);
  assert.equal(first.baseline, 100);
  assert.equal(first.size, second.size, 'one size per paragraph');
  assert.ok(Math.abs(first.size - 12.25) < 0.1);
  const blocks = layoutToBlocks(layout, 'ocr');
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].str, 'Total due\nThank you');
  assert.equal(blocks[0].fontId, null, 'no PDF font: drawn in an editor font');
});

test('far-apart words (table cells) become separate lines; noise and unsure lines are dropped', () => {
  const data = {
    blocks: [{
      paragraphs: [{
        lines: [
          line([word('Item', 40, 140, 400, 48), word('Price', 900, 1020, 400, 48)]),
          line([word('—', 40, 80, 500, 48), word('|', 100, 110, 500, 48)]), // marks, no letters
          line([word('Blurry', 40, 200, 600, 48)], 10), // OCR is unsure
        ],
      }],
    }],
  };
  const texts = ocrToLayout(data, page).segments.map((s) => s.runs[0].text);
  assert.deepEqual(texts, ['Item', 'Price']);
});

test('a page with no text of its own looks scanned', () => {
  assert.equal(looksScanned([]), true);
  assert.equal(looksScanned([{ str: ' \n ' }]), true);
  assert.equal(looksScanned([{ str: 'Invoice' }]), false);
  assert.equal(ocrToLayout({ blocks: null }, page).segments.length, 0);
});
