// Working with the selected elements. The selection is a list of ids, most recently selected last.

import { uid } from '@/lib/designModel';

/** The selection after choosing one element, or nothing when `id` is null. Unchanged if it's already that. */
export function selectOnlyId(ids, id) {
  if (id === null || id === undefined) return ids.length ? [] : ids;
  return ids.length === 1 && ids[0] === id ? ids : [id];
}

/** The most recently selected element still on the page, or null. */
export function primaryElement(elements, ids) {
  for (let i = ids.length - 1; i >= 0; i--) {
    const hit = elements.find((el) => el.id === ids[i]);
    if (hit) return hit;
  }
  return null;
}

export const patchElements = (elements, ids, patch) =>
  elements.map((el) => (ids.includes(el.id) ? { ...el, ...patch } : el));

export const removeElements = (elements, ids) => elements.filter((el) => !ids.includes(el.id));

/** Unlocked copies of the selected elements, slightly offset, in stacking order. */
export function copyElements(elements, ids, offset = 12) {
  return elements
    .filter((el) => ids.includes(el.id))
    .map((el) => ({ ...el, id: uid(), x: el.x + offset, y: el.y + offset, locked: false }));
}

/** Shift+click: adds `id` to the selection, or removes it if it is already selected. */
export function toggleId(ids, id) {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

/** Copies of `elements` for pasting: new ids, unlocked, shifted by `offset`. Stacking order is kept. */
export function pasteElements(elements, offset = 12) {
  return elements.map((el) => ({ ...el, id: uid(), x: el.x + offset, y: el.y + offset, locked: false }));
}

/** Moves the selected elements to the top or bottom of the stack, keeping their order among themselves. */
export function reorderToEdge(elements, ids, edge) {
  const picked = elements.filter((el) => ids.includes(el.id));
  if (!picked.length) return elements;
  const rest = elements.filter((el) => !ids.includes(el.id));
  return edge === 'front' ? [...rest, ...picked] : [...picked, ...rest];
}

/** Box around the elements, ignoring rotation. Null when there are none. */
export function selectionBounds(elements) {
  if (!elements.length) return null;
  const x = Math.min(...elements.map((el) => el.x));
  const y = Math.min(...elements.map((el) => el.y));
  const right = Math.max(...elements.map((el) => el.x + el.w));
  const bottom = Math.max(...elements.map((el) => el.y + el.h));
  return { x, y, w: right - x, h: bottom - y };
}

/**
 * Positions that line the elements up. One element aligns to the page; several align to each other.
 * mode: left | center | right | top | middle | bottom. Returns a map of id → {x} or {y}.
 */
export function alignPatches(elements, mode, pageW, pageH) {
  const box = elements.length === 1 ? { x: 0, y: 0, w: pageW, h: pageH } : selectionBounds(elements);
  if (!box) return {};
  const out = {};
  for (const el of elements) {
    if (mode === 'left') out[el.id] = { x: box.x };
    else if (mode === 'center') out[el.id] = { x: box.x + (box.w - el.w) / 2 };
    else if (mode === 'right') out[el.id] = { x: box.x + box.w - el.w };
    else if (mode === 'top') out[el.id] = { y: box.y };
    else if (mode === 'middle') out[el.id] = { y: box.y + (box.h - el.h) / 2 };
    else if (mode === 'bottom') out[el.id] = { y: box.y + box.h - el.h };
  }
  return out;
}

/** Equal gaps between three or more elements along an axis ('x' or 'y'). The two outermost stay put. */
export function distributePatches(elements, axis) {
  if (elements.length < 3) return {};
  const pos = axis === 'x' ? 'x' : 'y';
  const size = axis === 'x' ? 'w' : 'h';
  const sorted = [...elements].sort((a, b) => a[pos] - b[pos]);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const total = last[pos] + last[size] - first[pos];
  const gap = (total - sorted.reduce((sum, el) => sum + el[size], 0)) / (sorted.length - 1);
  const out = {};
  let cursor = first[pos] + first[size] + gap;
  for (const el of sorted.slice(1, -1)) {
    out[el.id] = { [pos]: cursor };
    cursor += el[size] + gap;
  }
  return out;
}

/** Applies a map of id → patch from alignPatches or distributePatches. */
export const applyPatches = (elements, patches) => elements.map((el) => (patches[el.id] ? { ...el, ...patches[el.id] } : el));
