'use client';

import { useCallback, useRef } from 'react';
import { resizePatch, rotationFromPointer, snapBox } from '@/lib/designGeometry';
import { selectionBounds, toggleId } from '@/lib/designSelection';

/** Follows the pointer until it is released. */
function track(startEvent, { move, end }) {
  const { clientX: x0, clientY: y0 } = startEvent;
  const onMove = (e) => move(e.clientX - x0, e.clientY - y0, e);
  const stop = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
    end?.();
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
}

/** Dragging, resizing and rotating elements with the pointer. */
export function useDesignGestures({ page, pageW, pageH, zoom, scalerRef, selectedIds, editingId, selectOnly, setSelectedIds, setEditingId, setGuides, updateEl, updateMany }) {
  const gestureId = useRef(0);

  const startDrag = useCallback((e, el) => {
    e.stopPropagation();
    if (editingId === el.id) return;
    if (e.shiftKey) { // Shift+click adds to or removes from the selection
      setSelectedIds((ids) => toggleId(ids, el.id));
      setEditingId(null);
      return;
    }
    const inGroup = selectedIds.length > 1 && selectedIds.includes(el.id);
    const wasSelected = selectedIds.includes(el.id);
    if (!inGroup) selectOnly(el.id);
    setEditingId(null);
    if (el.locked) return;
    const key = `g${++gestureId.current}`;
    const movers = inGroup ? page.elements.filter((o) => selectedIds.includes(o.id) && !o.locked) : [el];
    const moverIds = movers.map((o) => o.id);
    const others = page.elements.filter((o) => !moverIds.includes(o.id));
    const box = selectionBounds(movers);
    let moved = false;
    track(e, {
      move: (dx, dy) => {
        if (!moved && Math.hypot(dx, dy) < 3) return;
        moved = true;
        const next = snapBox(box.x + dx / zoom, box.y + dy / zoom, box.w, box.h, others, pageW, pageH, 6 / zoom);
        const patches = {};
        for (const o of movers) patches[o.id] = { x: o.x + next.x - box.x, y: o.y + next.y - box.y };
        updateMany(patches, { key, hold: true });
        setGuides({ x: next.guideX, y: next.guideY });
      },
      end: () => {
        setGuides(null);
        if (!moved && wasSelected && !inGroup && el.type === 'text') setEditingId(el.id);
      },
    });
  }, [editingId, selectedIds, page.elements, zoom, pageW, pageH, updateMany, selectOnly, setSelectedIds, setEditingId, setGuides]);

  const startResize = useCallback((e, el, dir) => {
    e.stopPropagation();
    e.preventDefault();
    document.activeElement?.blur(); // a focused number field would keep showing its old value
    const key = `g${++gestureId.current}`;
    track(e, {
      move: (dx, dy, ev) => updateEl(el.id, resizePatch(el, dir, dx, dy, zoom, ev.shiftKey), { key, hold: true }),
    });
  }, [zoom, updateEl]);

  const startRotate = useCallback((e, el) => {
    e.stopPropagation();
    e.preventDefault();
    document.activeElement?.blur(); // a focused number field would keep showing its old value
    const key = `g${++gestureId.current}`;
    const rect = scalerRef.current.getBoundingClientRect();
    const cx = rect.left + (el.x + el.w / 2) * zoom;
    const cy = rect.top + (el.y + el.h / 2) * zoom;
    track(e, {
      move: (_dx, _dy, ev) => updateEl(el.id, { rotation: rotationFromPointer(ev.clientX - cx, ev.clientY - cy, ev.shiftKey) }, { key, hold: true }),
    });
  }, [zoom, updateEl, scalerRef]);

  return { startDrag, startResize, startRotate };
}
