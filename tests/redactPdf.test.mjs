import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { PDFDocument, PDFName, PDFRawStream, PDFString, StandardFonts, decodePDFRawStream, degrees } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { boxFromPoints, boxToPixels, buildRedactedPdf, verifyRedactedPdf } from '@/lib/redactPdf';

// A 1x1 JPEG stands in for the page picture, which needs a browser canvas.
const JPEG = new Uint8Array(Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AN//Z', 'base64'));
const SECRET = 'SECRET-1234';
const BOX = [{ x: 0.1, y: 0.1, w: 0.5, h: 0.1 }];
const N = PDFName.of;

const open = (bytes) => getDocument({
  data: new Uint8Array(bytes), isEvalSupported: false,
  standardFontDataUrl: `${resolve('node_modules/pdfjs-dist/standard_fonts')}/`,
}).promise;

async function redact(doc, marks = { 0: BOX }) {
  const bytes = doc instanceof Uint8Array ? doc : await doc.save();
  const pageCount = (await open(bytes)).numPages;
  const rendered = [];
  const result = await buildRedactedPdf({
    bytes, marks, pageCount,
    renderPage: async (i, boxes) => { rendered.push([i, boxes.length]); return { jpeg: JPEG, width: 600, height: 800 }; },
  });
  await verifyRedactedPdf(await open(result.bytes), { pageCount, imagePages: result.imagePages, marks });
  return { ...result, rendered };
}

/** Everything readable in the file: raw bytes plus every stream decoded, with hex strings read. */
async function dump(bytes) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  let text = Buffer.from(bytes).toString('latin1');
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    text += `\n${object.toString()}`;
    if (!(object instanceof PDFRawStream)) continue;
    try { text += Buffer.from(decodePDFRawStream(object).decode()).toString('latin1'); } catch { /* an image */ }
  }
  return text + text.replace(/<([\da-f\s]+)>/gi, (_, hex) => Buffer.from(hex.replace(/\s/g, ''), 'hex').toString('latin1'));
}

async function twoPages() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const [first, second] = [doc.addPage([600, 800]), doc.addPage([600, 800])];
  first.drawText(SECRET, { x: 80, y: 690, font });
  second.drawText('Public text', { x: 80, y: 690, font });
  return { doc, first, second, font };
}

test('the leak check finds the secret in a file that only has a box drawn over it', async () => {
  const { doc, first } = await twoPages();
  first.drawRectangle({ x: 60, y: 650, width: 300, height: 80 });
  assert.ok((await dump(await doc.save())).includes(SECRET));
});

test('text under a box is gone, and an unmarked page keeps its text', async () => {
  const { doc } = await twoPages();
  const { bytes, imagePages, rendered } = await redact(doc);
  assert.deepEqual(imagePages, [0]);
  assert.deepEqual(rendered, [[0, 1]]);
  assert.ok(!(await dump(bytes)).includes(SECRET));
  const page = await (await open(bytes)).getPage(2);
  assert.equal((await page.getTextContent()).items.map((i) => i.str).join(''), 'Public text');
});

test('a link from another page does not bring the redacted page along', async () => {
  const { doc, first, second } = await twoPages();
  const link = doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [0, 0, 50, 50], Dest: [first.ref, 'Fit'] }));
  second.node.set(N('Annots'), doc.context.obj([link]));
  const { bytes, imagePages } = await redact(doc);
  assert.deepEqual(imagePages, [0]);
  assert.ok(!(await dump(bytes)).includes(SECRET));
  const objects = (await PDFDocument.load(bytes)).context.enumerateIndirectObjects();
  assert.equal(objects.filter(([, o]) => o.get?.(N('Type')) === N('Page')).length, 2);
});

test('a shared resource list does not bring unused content along', async () => {
  const { doc, first, second } = await twoPages();
  const form = doc.context.register(doc.context.flateStream(`BT (${SECRET}) Tj ET`, { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 9, 9], Resources: {} }));
  for (const page of [first, second]) page.node.setXObject(N('Hidden'), form);
  const { bytes, imagePages } = await redact(doc);
  assert.deepEqual(imagePages, [0]);
  assert.ok(!(await dump(bytes)).includes(SECRET));
});

test('a page that draws the same object as a redacted page becomes a picture', async () => {
  const { doc, first, second } = await twoPages();
  const form = doc.context.register(doc.context.flateStream(`BT (${SECRET}) Tj ET`, { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 9, 9], Resources: {} }));
  const contents = doc.context.register(doc.context.flateStream('/Spread Do'));
  for (const page of [first, second]) {
    page.node.setXObject(N('Spread'), form);
    page.node.set(N('Contents'), contents);
  }
  const { bytes, imagePages } = await redact(doc);
  assert.deepEqual(imagePages, [0, 1]);
  assert.ok(!(await dump(bytes)).includes(SECRET));
});

test('a scan that uses a shared table of letter shapes becomes a picture', async () => {
  const { doc, second } = await twoPages();
  const table = doc.context.register(doc.context.stream(SECRET));
  const scan = doc.context.register(doc.context.stream('x', { Type: 'XObject', Subtype: 'Image', Width: 1, Height: 1, Filter: 'JBIG2Decode', DecodeParms: { JBIG2Globals: table } }));
  second.node.setXObject(N('Scan'), scan);
  second.node.set(N('Contents'), doc.context.register(doc.context.flateStream('/Scan Do')));
  const { bytes, imagePages } = await redact(doc);
  assert.deepEqual(imagePages, [0, 1]);
  assert.ok(!(await dump(bytes)).includes(SECRET));
});

test('forms used by an unmarked page are kept without their extra data', async () => {
  const { doc, second } = await twoPages();
  const form = doc.context.register(doc.context.flateStream('0 0 5 5 re f', { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 9, 9], Resources: {}, PieceInfo: { Note: PDFString.of(SECRET) } }));
  second.node.setXObject(N('Logo'), form);
  second.node.set(N('Contents'), doc.context.register(doc.context.flateStream('q /Logo Do Q')));
  const { bytes, imagePages } = await redact(doc);
  assert.deepEqual(imagePages, [0]);
  const text = await dump(bytes);
  assert.ok(!text.includes(SECRET));
  assert.ok(text.includes('0 0 5 5 re f'));
});

test('document details, attachments, bookmarks and page extras are left out', async () => {
  const { doc, second } = await twoPages();
  doc.setTitle(SECRET);
  doc.setAuthor(SECRET);
  await doc.attach(new TextEncoder().encode(SECRET), `${SECRET}.txt`);
  doc.catalog.set(N('Metadata'), doc.context.register(doc.context.stream(SECRET)));
  const item = doc.context.nextRef();
  doc.context.assign(item, doc.context.obj({ Title: PDFString.of(SECRET), Dest: [second.ref, 'Fit'] }));
  doc.catalog.set(N('Outlines'), doc.context.register(doc.context.obj({ First: item, Last: item, Count: 1 })));
  second.node.set(N('PieceInfo'), doc.context.obj({ Note: PDFString.of(SECRET) }));
  const { bytes, imagePages } = await redact(doc);
  assert.deepEqual(imagePages, [0]);
  assert.ok(!(await dump(bytes)).includes(SECRET));
});

test('pages with form fields, cropped pages and layered files become pictures', async () => {
  const withField = await twoPages();
  const field = withField.doc.getForm().createTextField('name');
  field.setText(SECRET);
  field.addToPage(withField.second, { x: 10, y: 10, width: 100, height: 20 });
  const cropped = await twoPages();
  cropped.second.setCropBox(0, 0, 300, 400);
  const layered = await twoPages();
  layered.doc.catalog.set(N('OCProperties'), layered.doc.context.obj({}));
  for (const { doc } of [withField, cropped, layered]) {
    const { bytes, imagePages } = await redact(doc);
    assert.deepEqual(imagePages, [0, 1]);
    assert.ok(!(await dump(bytes)).includes(SECRET));
  }
});

test('a kept page keeps its size, position and rotation', async () => {
  const { doc, second } = await twoPages();
  second.setMediaBox(20, 30, 400, 500);
  second.setCropBox(20, 30, 400, 500);
  second.setRotation(degrees(90));
  const page = (await PDFDocument.load((await redact(doc)).bytes)).getPage(1);
  assert.deepEqual(page.getMediaBox(), { x: 20, y: 30, width: 400, height: 500 });
  assert.equal(page.getRotation().angle, 90);
});

test('a file pdf-lib cannot read is rebuilt from pictures only', async () => {
  const { imagePages } = await buildRedactedPdf({
    bytes: new Uint8Array([1, 2, 3]), marks: { 1: BOX }, pageCount: 3,
    renderPage: async () => ({ jpeg: JPEG, width: 10, height: 10 }),
  });
  assert.deepEqual(imagePages, [0, 1, 2]);
});

test('nothing is made without a box', async () => {
  const { doc } = await twoPages();
  await assert.rejects(redact(doc, {}), /at least one box/);
  await assert.rejects(redact(doc, { 0: [] }), /at least one box/);
});

test('the final check refuses a file whose redacted page still has text', async () => {
  const { doc } = await twoPages();
  const opened = await open(await doc.save());
  await assert.rejects(verifyRedactedPdf(opened, { pageCount: 2, imagePages: [0], marks: { 0: BOX } }), /safety check/);
  await assert.rejects(verifyRedactedPdf(opened, { pageCount: 2, imagePages: [], marks: { 0: BOX } }), /safety check/);
});

test('boxes round outwards to whole pixels and stay on the page', () => {
  assert.deepEqual(boxToPixels({ x: 0.105, y: 0.105, w: 0.1, h: 0.1 }, 100, 100), { x: 10, y: 10, w: 11, h: 11 });
  assert.deepEqual(boxFromPoints({ x: 0.5, y: 1.4 }, { x: -0.2, y: 0.5 }), { x: 0, y: 0.5, w: 0.5, h: 0.5 });
});
