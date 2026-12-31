import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyElements, patchElements, primaryElement, removeElements, selectOnlyId } from '@/lib/designSelection';

const a = { id: 'a', x: 1, y: 2, locked: false };
const b = { id: 'b', x: 3, y: 4, locked: true };
const c = { id: 'c', x: 5, y: 6, locked: false };
const page = [a, b, c];

test('choosing one element replaces the selection', () => {
  assert.deepEqual(selectOnlyId([], 'a'), ['a']);
  assert.deepEqual(selectOnlyId(['a', 'b'], 'c'), ['c']);
  assert.deepEqual(selectOnlyId(['a', 'b'], 'a'), ['a']);
});

test('choosing nothing clears the selection', () => {
  assert.deepEqual(selectOnlyId(['a'], null), []);
  assert.deepEqual(selectOnlyId(['a'], undefined), []);
});

test('a selection that would not change stays the same list, so nothing redraws', () => {
  const one = ['a'];
  assert.equal(selectOnlyId(one, 'a'), one);
  const none = [];
  assert.equal(selectOnlyId(none, null), none);
});

test('the primary element is the most recently selected one', () => {
  assert.equal(primaryElement(page, ['a', 'c']), c);
  assert.equal(primaryElement(page, ['c', 'a']), a);
  assert.equal(primaryElement(page, []), null);
});

test('ids no longer on the page are skipped, as after an undo', () => {
  assert.equal(primaryElement(page, ['gone']), null);
  assert.equal(primaryElement(page, ['a', 'gone']), a);
});

test('a change applies to the selected elements only', () => {
  const result = patchElements(page, ['a', 'c'], { x: 99 });
  assert.deepEqual(result.map((el) => el.x), [99, 3, 99]);
  assert.equal(result[1], b);
  assert.equal(a.x, 1);
});

test('removing takes out the selected elements only', () => {
  assert.deepEqual(removeElements(page, ['a', 'c']), [b]);
  assert.deepEqual(removeElements(page, ['gone']), page);
});

test('copies are offset and unlocked, with new ids, in stacking order', () => {
  const copies = copyElements(page, ['c', 'b']);
  assert.equal(copies.length, 2);
  assert.deepEqual(copies.map((el) => [el.x, el.y, el.locked]), [[15, 16, false], [17, 18, false]]);
  assert.ok(copies.every((el) => !['a', 'b', 'c'].includes(el.id)));
  assert.equal(b.locked, true);
});

test('copying ids no longer on the page gives nothing', () => {
  assert.deepEqual(copyElements(page, ['gone']), []);
});

import { alignPatches, applyPatches, distributePatches, pasteElements, reorderToEdge, selectionBounds, toggleId } from '@/lib/designSelection';

const box = (id, x, y, w, h) => ({ id, x, y, w, h });

test('shift-click adds and removes from the selection', () => {
  assert.deepEqual(toggleId(['a'], 'b'), ['a', 'b']);
  assert.deepEqual(toggleId(['a', 'b'], 'a'), ['b']);
});

test('pasting makes new unlocked offset copies and leaves the clipboard alone', () => {
  const clip = [{ id: 'a', x: 1, y: 2, locked: true }];
  const [copy] = pasteElements(clip, 10);
  assert.deepEqual([copy.x, copy.y, copy.locked], [11, 12, false]);
  assert.notEqual(copy.id, 'a');
  assert.equal(clip[0].x, 1);
});

test('front and back keep the order among the moved elements', () => {
  const els = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  assert.deepEqual(reorderToEdge(els, ['a', 'c'], 'front').map((e) => e.id), ['b', 'd', 'a', 'c']);
  assert.deepEqual(reorderToEdge(els, ['b', 'd'], 'back').map((e) => e.id), ['b', 'd', 'a', 'c']);
  assert.equal(reorderToEdge(els, ['gone'], 'front'), els);
});

test('selection bounds wrap every element', () => {
  assert.deepEqual(selectionBounds([box('a', 10, 20, 30, 40), box('b', 50, 5, 10, 10)]), { x: 10, y: 5, w: 50, h: 55 });
  assert.equal(selectionBounds([]), null);
});

test('several elements align to each other', () => {
  const els = [box('a', 10, 0, 20, 10), box('b', 50, 0, 40, 10)];
  assert.deepEqual(alignPatches(els, 'left', 200, 200), { a: { x: 10 }, b: { x: 10 } });
  assert.deepEqual(alignPatches(els, 'right', 200, 200), { a: { x: 70 }, b: { x: 50 } });
  assert.deepEqual(alignPatches(els, 'center', 200, 200), { a: { x: 40 }, b: { x: 30 } });
});

test('one element aligns to the page', () => {
  const els = [box('a', 10, 10, 40, 20)];
  assert.deepEqual(alignPatches(els, 'center', 200, 100), { a: { x: 80 } });
  assert.deepEqual(alignPatches(els, 'bottom', 200, 100), { a: { y: 80 } });
  assert.deepEqual(alignPatches(els, 'middle', 200, 100), { a: { y: 40 } });
});

test('distribute spaces the middle elements evenly and keeps the outer two', () => {
  const els = [box('a', 0, 0, 10, 10), box('b', 15, 0, 10, 10), box('c', 90, 0, 10, 10)];
  const out = distributePatches(els, 'x');
  assert.deepEqual(out, { b: { x: 45 } });
  assert.deepEqual(distributePatches(els.slice(0, 2), 'x'), {});
  assert.equal(applyPatches(els, out)[1].x, 45);
});
