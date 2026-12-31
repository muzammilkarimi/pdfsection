// Redaction. A page with a box on it is rebuilt as a picture with the boxes painted in, so
// nothing that was under a box is in the new file. The new file starts empty: only page
// pictures and cleaned copies of unmarked pages go in, never the original's metadata,
// attachments, bookmarks, links, comments, form data or earlier saved versions.
//
// An unmarked page is copied only when we can account for everything it brings along.
// Anything unusual returns null from cleanPage and that page becomes a picture too.
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFObjectCopier, PDFRawStream, PDFRef, PDFStream, decodePDFRawStream } from 'pdf-lib';

const N = (name) => PDFName.of(name);
const FORM_KEYS = ['Type', 'Subtype', 'FormType', 'BBox', 'Matrix', 'Group'];
const IMAGE_DROP = ['Metadata', 'Alternates', 'OPI', 'PieceInfo', 'StructParent', 'Name', 'ID'];
const RESOURCE_KINDS = ['Font', 'XObject', 'ExtGState', 'ColorSpace', 'Pattern', 'Shading', 'Properties'];

class CannotClean extends Error {}
const refuse = (why) => { throw new CannotClean(why); };

/** Decoded bytes of a content stream. Refuses anything pdf-lib can't decode faithfully. */
function decodeStream(stream) {
  if (!(stream instanceof PDFRawStream)) refuse('unexpected stream');
  if (stream.dict.has(N('DecodeParms')) || stream.dict.has(N('F'))) refuse('unsupported stream');
  try {
    return decodePDFRawStream(stream).decode();
  } catch {
    return refuse('undecodable stream');
  }
}

/** Every /Name written in a content stream. May include extras, never misses one in use. */
function namesIn(bytes) {
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  const names = new Set();
  for (const [, raw] of text.matchAll(/\/([^\s\0/<>[\](){}%]+)/g)) {
    names.add(raw.replace(/#([\da-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))));
  }
  return names;
}

/** The content streams of a page, as refs where possible, so shared ones can be recognised. */
function contentParts(page) {
  const { context } = page.doc;
  const raw = page.node.get(N('Contents'));
  const contents = context.lookup(raw);
  if (contents instanceof PDFArray) return contents.asArray();
  return contents ? [raw] : [];
}

/** Refs a page draws from, directly or through form XObjects. */
function drawnRefs(page) {
  const { context } = page.doc;
  const refs = new Set(contentParts(page).filter((part) => part instanceof PDFRef));
  const visit = (resources) => {
    const xObjects = context.lookup(resources?.get(N('XObject')));
    if (!(xObjects instanceof PDFDict)) return;
    for (const value of xObjects.values()) {
      if (!(value instanceof PDFRef) || refs.has(value)) continue;
      refs.add(value);
      const inner = context.lookup(context.lookup(value)?.dict?.get(N('Resources')));
      if (inner instanceof PDFDict) visit(inner);
    }
  };
  visit(page.node.Resources());
  return refs;
}

/**
 * Builds { contents, resources } holding only what the page's own content uses, or null.
 * Shared resource dictionaries often list images and forms that belong to other pages, so
 * copying them whole could carry redacted content into the new file.
 */
function cleanPage(page, markedRefs) {
  const { context } = page.doc;
  const seen = new Map();

  const cleanXObject = (value) => {
    if (!(value instanceof PDFRef)) return refuse('unexpected object');
    if (markedRefs.has(value)) refuse('shared with a redacted page');
    if (seen.has(value)) return seen.get(value) || refuse('recursive form');
    seen.set(value, null);

    const stream = context.lookup(value);
    if (!(stream instanceof PDFRawStream) || stream.dict.has(N('F'))) refuse('unexpected stream');
    const subtype = stream.dict.lookup(N('Subtype'));
    const dict = context.obj({});
    let ref;
    if (subtype === N('Image')) {
      // Scans can share one table of letter shapes across all pages.
      const parms = stream.dict.lookup(N('DecodeParms'));
      const parmList = parms instanceof PDFArray ? parms.asArray().map((p) => context.lookup(p)) : [parms];
      if (parmList.some((p) => p instanceof PDFDict && p.has(N('JBIG2Globals')))) refuse('shared scan data');
      for (const [key, entry] of stream.dict.entries()) {
        if (IMAGE_DROP.includes(key.decodeText())) continue;
        dict.set(key, key === N('SMask') || (key === N('Mask') && entry instanceof PDFRef) ? cleanXObject(entry) : entry);
      }
      ref = context.register(PDFRawStream.of(dict, stream.contents));
    } else if (subtype === N('Form')) {
      const resources = stream.dict.lookup(N('Resources'));
      if (!(resources instanceof PDFDict)) refuse('form without its own resources');
      const bytes = decodeStream(stream);
      const entries = {};
      for (const key of FORM_KEYS) if (stream.dict.has(N(key))) entries[key] = stream.dict.get(N(key));
      entries.Resources = cleanResources(resources, namesIn(bytes));
      ref = context.register(context.flateStream(bytes, entries));
    } else refuse('unknown XObject');
    seen.set(value, ref);
    return ref;
  };

  const cleanEntry = (kind, value) => {
    if (kind === 'XObject') return cleanXObject(value);
    if (kind === 'Properties') return refuse('layers or marked content data');
    const object = context.lookup(value);
    if (kind === 'Font' && object?.lookup?.(N('Subtype')) === N('Type3')) refuse('Type 3 font');
    if (kind === 'ExtGState' && !(object instanceof PDFDict)) refuse('unexpected graphics state');
    if (kind === 'ExtGState' && object.lookup(N('SMask')) instanceof PDFDict) refuse('soft mask');
    if (kind === 'Pattern' && object instanceof PDFStream) refuse('tiling pattern');
    return value;
  };

  const cleanResources = (resources, names) => {
    const clean = context.obj({});
    for (const kind of RESOURCE_KINDS) {
      const group = resources.lookup(N(kind));
      if (!(group instanceof PDFDict)) continue;
      const kept = context.obj({});
      for (const [key, value] of group.entries()) {
        if (names.has(key.decodeText()) && context.lookup(value)) kept.set(key, cleanEntry(kind, value));
      }
      if (kept.keys().length) clean.set(N(kind), kept);
    }
    return clean;
  };

  try {
    if (page.doc.catalog.has(N('OCProperties'))) refuse('layers');
    // Content outside the visible area would travel along unseen.
    const media = page.getMediaBox();
    const crop = page.getCropBox();
    if (['x', 'y', 'width', 'height'].some((k) => Math.abs(media[k] - crop[k]) > 0.01)) refuse('cropped page');
    // Comments, stamps and form fields look the same in a picture. Links are dropped.
    const annots = page.node.Annots()?.asArray() || [];
    if (annots.some((a) => context.lookup(a)?.lookup?.(N('Subtype')) !== N('Link'))) refuse('annotations');

    const parts = contentParts(page);
    if (parts.some((part) => markedRefs.has(part))) refuse('shared with a redacted page');
    const chunks = parts.map((part) => decodeStream(context.lookup(part)));
    const bytes = new Uint8Array(chunks.reduce((sum, c) => sum + c.length + 1, 0));
    let at = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, at);
      at += chunk.length;
      bytes[at++] = 10; // a newline, so tokens in neighbouring streams don't run together
    }
    const resources = page.node.Resources() || context.obj({});
    return { contents: context.flateStream(bytes), resources: cleanResources(resources, namesIn(bytes)) };
  } catch {
    return null;
  }
}

/**
 * @param {Uint8Array} bytes the original PDF
 * @param {Object<number, Array<{x,y,w,h}>>} marks boxes by zero-based page index, as
 *   fractions of the page as it is shown, measured from its top left
 * @param {number} pageCount
 * @param {(index: number, boxes: Array) => Promise<{jpeg: Uint8Array, width: number, height: number}>} renderPage
 *   returns the page as a picture with the boxes already painted in, and its size in points
 * @returns {Promise<{bytes: Uint8Array, imagePages: number[]}>}
 */
export async function buildRedactedPdf({ bytes, marks, pageCount, renderPage, onProgress }) {
  const boxesOn = (i) => marks[i] || [];
  if (!Array.from({ length: pageCount }, (_, i) => boxesOn(i).length).some(Boolean)) {
    throw new Error('Draw at least one box first.');
  }

  // If pdf-lib can't read the file, or sees different pages, every page becomes a picture.
  let pages = null;
  try {
    const source = await PDFDocument.load(bytes, { updateMetadata: false });
    if (source.getPageCount() === pageCount) pages = source.getPages();
  } catch { /* handled above */ }

  const markedRefs = new Set();
  try {
    pages?.forEach((page, i) => {
      if (boxesOn(i).length) drawnRefs(page).forEach((ref) => markedRefs.add(ref));
    });
  } catch {
    pages = null;
  }

  const out = await PDFDocument.create({ updateMetadata: false });
  const copier = pages?.length ? PDFObjectCopier.for(pages[0].doc.context, out.context) : null;
  const imagePages = [];

  for (let i = 0; i < pageCount; i++) {
    const clean = pages && !boxesOn(i).length ? cleanPage(pages[i], markedRefs) : null;
    if (clean) {
      const { x, y, width, height } = pages[i].getMediaBox();
      const page = out.addPage([width, height]);
      page.setMediaBox(x, y, width, height);
      page.setRotation(pages[i].getRotation());
      const unit = pages[i].node.lookup(N('UserUnit'));
      if (unit) page.node.set(N('UserUnit'), copier.copy(unit));
      page.node.set(N('Resources'), copier.copy(clean.resources));
      page.node.set(N('Contents'), out.context.register(copier.copy(clean.contents)));
    } else {
      const { jpeg, width, height } = await renderPage(i, boxesOn(i));
      const image = await out.embedJpg(jpeg);
      out.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
      imagePages.push(i);
    }
    onProgress?.(i + 1, pageCount);
  }

  return { bytes: await out.save({ addDefaultPage: false }), imagePages };
}

/**
 * Reopens the finished file and throws unless every redacted page is only a picture and
 * nothing else from the original came along.
 * @param doc the finished file opened with PDF.js
 */
export async function verifyRedactedPdf(doc, { pageCount, imagePages, marks }) {
  const fail = () => {
    throw new Error('The safety check failed, so no file was saved. Please do not use this tool for this PDF.');
  };
  if (doc.numPages !== pageCount) fail();
  for (const [index, boxes] of Object.entries(marks)) {
    if (boxes.length && !imagePages.includes(Number(index))) fail();
  }
  const [attachments, outline, fields] = await Promise.all([doc.getAttachments(), doc.getOutline(), doc.getFieldObjects()]);
  if (attachments || outline || fields) fail();
  for (let i = 0; i < pageCount; i++) {
    const page = await doc.getPage(i + 1);
    if ((await page.getAnnotations()).length) fail();
    if (imagePages.includes(i) && (await page.getTextContent()).items.length) fail();
    page.cleanup();
  }
}

const DPI = 200;
const MAX_PIXELS = 16_000_000; // iPhones return a blank canvas above about 16.7 million

/** Renders a page in the browser and paints the boxes into the pixels. */
export async function renderRedactedPage(pdfDoc, index, boxes) {
  const page = await pdfDoc.getPage(index + 1);
  const size = page.getViewport({ scale: 1 });
  const scale = Math.min(DPI / 72, Math.sqrt(MAX_PIXELS / (size.width * size.height)));
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('This page is too large for your browser.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000000';
  for (const box of boxes) {
    const { x, y, w, h } = boxToPixels(box, canvas.width, canvas.height);
    ctx.fillRect(x, y, w, h);
    // A canvas that ran out of memory, or that the browser scrambles, must not pass as redacted.
    const [r, g, b, a] = ctx.getImageData(x + (w >> 1), y + (h >> 1), 1, 1).data;
    if (Math.max(r, g, b) > 16 || a < 239) throw new Error('Your browser could not paint the boxes. Try another browser.');
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
  canvas.width = canvas.height = 0;
  page.cleanup();
  if (!blob) throw new Error('This page is too large for your browser.');
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), width: size.width, height: size.height };
}

/** Whole pixels, rounded outwards, so no edge of a letter shows through a half-covered pixel. */
export function boxToPixels({ x, y, w, h }, width, height) {
  const left = Math.max(0, Math.floor(x * width));
  const top = Math.max(0, Math.floor(y * height));
  const right = Math.min(width, Math.ceil((x + w) * width));
  const bottom = Math.min(height, Math.ceil((y + h) * height));
  return { x: left, y: top, w: Math.max(1, right - left), h: Math.max(1, bottom - top) };
}

/** The box between two points given as page fractions, kept inside the page. */
export function boxFromPoints(a, b) {
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const [x1, x2] = [clamp(a.x), clamp(b.x)].sort((m, n) => m - n);
  const [y1, y2] = [clamp(a.y), clamp(b.y)].sort((m, n) => m - n);
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}
