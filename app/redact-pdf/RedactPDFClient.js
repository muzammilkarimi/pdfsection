'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import FileDropzone from '@/components/FileDropzone';
import PageToolWorkspace from '@/components/PageToolWorkspace';
import { ToolIcon } from '@/components/Icons';
import { loadPdfForRender } from '@/lib/renderUtils';
import { useResultHandoff } from '@/lib/useResultHandoff';
import { boxFromPoints, buildRedactedPdf, renderRedactedPage, verifyRedactedPdf } from '@/lib/redactPdf';

const DESCRIPTION = 'Black out private text and images so they are removed from the file, not just covered.';
const PREVIEW_WIDTH = 1400; // pixels, sharp enough to read small print
const MIN_BOX = 4; // screen pixels, so a stray click doesn't leave a dot

const pct = (v) => `${v * 100}%`;
const boxStyle = ({ x, y, w, h }) => ({ position: 'absolute', left: pct(x), top: pct(y), width: pct(w), height: pct(h) });

export default function RedactPDFClient() {
  const deliver = useResultHandoff('redact-pdf');
  const [file, setFile] = useState(null);
  const [pdf, setPdf] = useState(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [marks, setMarks] = useState({}); // boxes by page index, as fractions of the page
  const [draft, setDraft] = useState(null);
  const [shownPage, setShownPage] = useState(null); // the page the canvas holds right now
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const canvasRef = useRef(null);
  const startRef = useRef(null);

  const pageCount = pdf?.numPages || 0;
  const boxes = marks[pageIndex] || [];
  const markedPages = Object.keys(marks).filter((i) => marks[i].length).map(Number).sort((a, b) => a - b);
  const total = markedPages.reduce((sum, i) => sum + marks[i].length, 0);
  const busy = progress !== null;
  const ready = shownPage === pageIndex && !busy;

  const reset = useCallback(() => {
    setFile(null);
    setPdf(null);
    setPageIndex(0);
    setMarks({});
    setDraft(null);
    setShownPage(null);
    setError('');
  }, []);

  const handleFiles = useCallback(async ([picked]) => {
    if (!picked) return;
    reset();
    setFile(picked);
    try {
      setPdf(await loadPdfForRender(picked));
    } catch {
      setFile(null);
      setError('This PDF could not be opened. It may be damaged or locked with a password.');
    }
  }, [reset]);

  useEffect(() => () => { pdf?.loadingTask.destroy(); }, [pdf]);

  useEffect(() => {
    if (!pdf) return undefined;
    let stale = false;
    let task;
    (async () => {
      try {
        const page = await pdf.getPage(pageIndex + 1);
        if (stale) return;
        const viewport = page.getViewport({ scale: PREVIEW_WIDTH / page.getViewport({ scale: 1 }).width });
        const buffer = document.createElement('canvas');
        buffer.width = viewport.width;
        buffer.height = viewport.height;
        task = page.render({ canvasContext: buffer.getContext('2d'), viewport });
        await task.promise;
        const canvas = canvasRef.current;
        if (stale || !canvas) return;
        canvas.width = buffer.width;
        canvas.height = buffer.height;
        canvas.getContext('2d').drawImage(buffer, 0, 0);
        setShownPage(pageIndex);
      } catch {
        if (!stale) setError(`Page ${pageIndex + 1} could not be shown.`);
      }
    })();
    return () => {
      stale = true;
      task?.cancel();
    };
  }, [pdf, pageIndex]);

  const pointAt = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
  };

  const startBox = (e) => {
    if (!ready || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startRef.current = pointAt(e);
    setDraft(boxFromPoints(startRef.current, startRef.current));
  };

  const moveBox = (e) => {
    if (startRef.current && e.isPrimary) setDraft(boxFromPoints(startRef.current, pointAt(e)));
  };

  const endBox = (e) => {
    if (!startRef.current || !e.isPrimary) return;
    const box = boxFromPoints(startRef.current, pointAt(e));
    startRef.current = null;
    setDraft(null);
    const rect = canvasRef.current.getBoundingClientRect();
    if (box.w * rect.width < MIN_BOX || box.h * rect.height < MIN_BOX) return;
    setMarks((prev) => ({ ...prev, [pageIndex]: [...(prev[pageIndex] || []), box] }));
  };

  const cancelBox = () => {
    startRef.current = null;
    setDraft(null);
  };

  const removeBox = (at) => {
    setMarks((prev) => ({ ...prev, [pageIndex]: prev[pageIndex].filter((_, i) => i !== at) }));
  };

  const goTo = (index) => {
    cancelBox();
    setPageIndex(index);
  };

  const handleRedact = async () => {
    setError('');
    setProgress(0);
    let check;
    try {
      const { bytes, imagePages } = await buildRedactedPdf({
        bytes: new Uint8Array(await file.arrayBuffer()),
        marks,
        pageCount,
        renderPage: (index, pageBoxes) => renderRedactedPage(pdf, index, pageBoxes),
        onProgress: (n, of) => setProgress(Math.round((n / of) * 100)),
      });
      // PDF.js takes over the memory it is given, so it gets its own copy.
      check = await loadPdfForRender(bytes.slice());
      await verifyRedactedPdf(check, { pageCount, imagePages, marks });
      await deliver(bytes, `${file.name.replace(/\.pdf$/i, '')}_redacted.pdf`);
    } catch (err) {
      setError(`The PDF was not redacted. ${err.message}`);
      setProgress(null);
    } finally {
      check?.loadingTask.destroy();
    }
  };

  return (
    <ToolPageLayout
      title="Redact PDF"
      description={DESCRIPTION}
      icon="redact"
      iconColor="var(--tool-security)"
      showHeader={!file}
      layoutMode={file ? 'page-preview' : 'page-scroll'}
    >
      {!file ? (
        <>
          <FileDropzone accept=".pdf" multiple={false} onFilesSelected={handleFiles} label="Select PDF file" id="redact-dropzone" />
          {error && <p role="alert" className="body-sm" style={{ color: 'var(--semantic-error)', textAlign: 'center' }}>{error}</p>}
        </>
      ) : (
        <PageToolWorkspace
          title="Redact PDF"
          description="Drag a box over anything private."
          icon="redact"
          iconColor="var(--tool-security)"
          file={file}
          onReset={busy ? undefined : reset}
          preview={
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                <button type="button" className="btn btn-secondary" disabled={busy || pageIndex === 0} onClick={() => goTo(pageIndex - 1)}>
                  Previous
                </button>
                <span className="body-sm ink-muted" aria-live="polite">
                  {pageCount ? `Page ${pageIndex + 1} of ${pageCount}` : 'Opening…'}
                </span>
                <button type="button" className="btn btn-secondary" disabled={busy || pageIndex >= pageCount - 1} onClick={() => goTo(pageIndex + 1)}>
                  Next
                </button>
              </div>

              <div
                id="redact-page"
                onPointerDown={startBox}
                onPointerMove={moveBox}
                onPointerUp={endBox}
                onPointerCancel={cancelBox}
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: '900px',
                  border: '1px solid var(--hairline-strong)',
                  backgroundColor: '#ffffff',
                  cursor: ready ? 'crosshair' : 'progress',
                  touchAction: 'pinch-zoom', // one finger draws, two fingers zoom and move
                  userSelect: 'none',
                }}
              >
                <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: 'auto', opacity: shownPage === pageIndex ? 1 : 0.3 }} />
                {shownPage === pageIndex && boxes.map((box, i) => (
                  <div key={i} style={{ ...boxStyle(box), backgroundColor: '#000000' }}>
                    {!busy && (
                      <button
                        type="button"
                        aria-label={`Remove box ${i + 1}`}
                        title="Remove this box"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => removeBox(i)}
                        style={{
                          position: 'absolute', top: '-12px', right: '-12px', width: '24px', height: '24px', padding: 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%',
                          border: '2px solid #ffffff', backgroundColor: '#c62a2f', color: '#ffffff', cursor: 'pointer',
                        }}
                      >
                        <ToolIcon name="x" size={12} />
                      </button>
                    )}
                  </div>
                ))}
                {draft && <div style={{ ...boxStyle(draft), backgroundColor: 'rgba(0,0,0,0.6)', outline: '2px solid #c62a2f', pointerEvents: 'none' }} />}
              </div>
            </div>
          }
          footer={
            <>
              {error && <p role="alert" className="body-sm" style={{ color: 'var(--semantic-error)', marginBottom: 'var(--space-sm)' }}>{error}</p>}
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={handleRedact}
                disabled={busy || !total}
                style={{ width: '100%' }}
                id="apply-redactions-button"
              >
                {busy ? `Redacting… ${progress}%` : 'Redact and save'}
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <p className="body-sm ink-muted" id="redact-summary">
              {total
                ? `${total} ${total === 1 ? 'box' : 'boxes'} on ${markedPages.length === 1 ? 'page' : 'pages'} ${markedPages.map((i) => i + 1).join(', ')}.`
                : 'No boxes yet. Drag across the page to draw one.'}
            </p>
            {boxes.length > 0 && (
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setMarks((prev) => ({ ...prev, [pageIndex]: [] }))}>
                Clear boxes on this page
              </button>
            )}
            <p className="body-sm ink-subtle" style={{ lineHeight: 1.5 }}>
              Pages with a box become pictures, so their text can&apos;t be selected or searched. Some other pages may too.
              Links and bookmarks are removed.
            </p>
            <p className="body-sm ink-subtle" style={{ lineHeight: 1.5 }}>
              Only what you cover is removed. Check every page for repeats, and check the file name.
            </p>
          </div>
        </PageToolWorkspace>
      )}
    </ToolPageLayout>
  );
}
