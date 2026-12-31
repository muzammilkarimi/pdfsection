'use client';

import { useEffect } from 'react';

const typingTarget = (target) => {
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
};

/** Editor shortcuts. They stay out of the way while typing in a field or when `enabled` is false. */
export function useDesignKeyboard({ enabled, selected, selectedIds, undo, redo, api, deleteSelected, nudgeSelected, selectOnly, addImageFiles }) {
  useEffect(() => {
    const onKey = (e) => {
      if (!enabled || typingTarget(e.target)) return;
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && k === 'y') { e.preventDefault(); redo(); return; }
      if (mod && k === 'a') { e.preventDefault(); api.selectAll(); return; }
      if (mod && k === 'd') { e.preventDefault(); api.duplicateSelected(); return; }
      if (mod && k === 'c') { if (api.copySelected()) e.preventDefault(); return; }
      if (mod && k === 'x') { e.preventDefault(); if (!selected?.locked) api.cutSelected(); return; }
      if (mod && k === ']') { e.preventDefault(); api.reorderSelected('front'); return; }
      if (mod && k === '[') { e.preventDefault(); api.reorderSelected('back'); return; }
      if (!selected) return;
      if (e.key === 'Escape') { selectOnly(null); return; }
      if (selected.locked && selectedIds.length === 1) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); return; }
      const step = e.shiftKey ? 10 : 1;
      const nudge = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (nudge) {
        e.preventDefault();
        nudgeSelected(nudge[0], nudge[1]);
      }
    };

    // Pasting listens to the paste event, not the key, so a copied image can come in from outside the editor.
    const onPaste = (e) => {
      if (!enabled || typingTarget(e.target)) return;
      const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
      e.preventDefault();
      if (files.length) addImageFiles(files);
      else api.pasteClipboard();
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('paste', onPaste);
    };
  }, [enabled, selected, selectedIds, undo, redo, api, deleteSelected, nudgeSelected, selectOnly, addImageFiles]);
}
