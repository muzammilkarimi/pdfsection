'use client';

import { useState, useEffect, useRef } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import FileDropzone from '@/components/FileDropzone';
import PageToolWorkspace from '@/components/PageToolWorkspace';
import ToastNotification from '@/components/ToastNotification';
import { ToolIcon } from '@/components/Icons';
import { useResultHandoff } from '@/lib/useResultHandoff';
import { getToolById } from '@/lib/tools';
import { applyScanFilter } from '@/lib/scanFilter';
import { PDFDocument } from 'pdf-lib';

const PHOTO_TYPES = 'image/jpeg,image/png,image/webp';
// Longest side of a page in pixels: sharp enough to print, small enough for a phone's memory.
const MAX_SIDE = 2400;

// Draws a video frame or image to a canvas, no larger than MAX_SIDE.
function drawScaled(source, width, height) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  // Transparent PNGs would otherwise turn black.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function filteredUrl(canvas, mode) {
  if (mode !== 'color') {
    const ctx = canvas.getContext('2d');
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyScanFilter(image.data, canvas.width, canvas.height, mode);
    ctx.putImageData(image, 0, 0);
  }
  // Pure black and white is smaller as PNG; photos are far smaller as JPEG.
  return mode === 'bw' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.88);
}

// `original` is kept so the scan style can still be changed afterwards.
function makePage(canvas, mode) {
  const original = canvas.toDataURL('image/jpeg', 0.92);
  return { id: crypto.randomUUID(), original, url: filteredUrl(canvas, mode) };
}

async function openImage(blob) {
  const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  const canvas = drawScaled(bitmap, bitmap.width, bitmap.height);
  bitmap.close();
  return canvas;
}

export default function ScanPDFClient() {
  const deliver = useResultHandoff('scan-to-pdf');
  const toolInfo = getToolById('scan-to-pdf') || {
    name: 'Scan to PDF',
    description: 'Convert camera scans or images to PDF',
    categoryColor: 'var(--tool-organize)',
    icon: 'camera',
  };

  const [stream, setStream] = useState(null);
  const [scannedPages, setScannedPages] = useState([]);
  const [filterMode, setFilterMode] = useState('bw'); // 'color', 'grayscale', 'bw'
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('');

  const videoRef = useRef(null);
  const photoInputRef = useRef(null);

  // The video element only exists once `stream` is set, so the picture is attached here.
  // The cleanup turns the camera off when it is closed or the visitor leaves the page.
  useEffect(() => {
    if (!stream) return undefined;
    const video = videoRef.current;
    if (video) {
      video.srcObject = stream;
      video.play().catch(() => {});
    }
    return () => stream.getTracks().forEach((track) => track.stop());
  }, [stream]);

  const startCamera = async () => {
    setDone(false);
    setMessage('');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      setStream(mediaStream);
    } catch {
      setMessage('The camera could not be opened. Allow camera access in your browser, or add photos instead.');
    }
  };

  const stopCamera = () => setStream(null);

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const page = makePage(drawScaled(video, video.videoWidth, video.videoHeight), filterMode);
    setScannedPages((prev) => [...prev, page]);
  };

  const addPhotos = async (files) => {
    setDone(false);
    setMessage('');
    setProcessing(true);
    const failed = [];
    for (const file of files) {
      try {
        const page = makePage(await openImage(file), filterMode);
        setScannedPages((prev) => [...prev, page]);
      } catch {
        failed.push(file.name);
      }
    }
    setProcessing(false);
    if (failed.length) setMessage(`Could not open: ${failed.join(', ')}. Use a JPG, PNG or WebP photo.`);
  };

  const changeFilter = async (mode) => {
    setFilterMode(mode);
    if (scannedPages.length === 0) return;
    setProcessing(true);
    try {
      const updated = new Map();
      for (const page of scannedPages) {
        const blob = await fetch(page.original).then((res) => res.blob());
        updated.set(page.id, filteredUrl(await openImage(blob), mode));
      }
      setScannedPages((prev) => prev.map((page) => ({ ...page, url: updated.get(page.id) || page.url })));
    } catch {
      setMessage('The scan style could not be changed for the pages already added.');
    } finally {
      setProcessing(false);
    }
  };

  const removePage = (id) => {
    setScannedPages((prev) => prev.filter((page) => page.id !== id));
  };

  const handleCompile = async () => {
    if (scannedPages.length === 0) return;
    setProcessing(true);
    stopCamera();

    try {
      const pdfDoc = await PDFDocument.create();

      for (const { url } of scannedPages) {
        const imageBytes = await fetch(url).then((res) => res.arrayBuffer());
        const img = url.startsWith('data:image/png') ? await pdfDoc.embedPng(imageBytes) : await pdfDoc.embedJpg(imageBytes);
        const page = pdfDoc.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }

      const finalBytes = await pdfDoc.save();
      await deliver(
        new Blob([finalBytes], { type: 'application/pdf' }),
        'scanned_document.pdf',
        'application/pdf'
      );

      setScannedPages([]);
      setDone(true);
    } catch (err) {
      setMessage('The PDF could not be created: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const idle = !stream && scannedPages.length === 0;

  const messageBox = message && (
    <p role="alert" className="body-sm" style={{ margin: 'var(--space-sm) 0', textAlign: 'center', color: 'var(--ink)' }}>
      {message}
    </p>
  );

  if (idle) {
    return (
      <ToolPageLayout
        title="Scan to PDF"
        description="Turn your camera or phone photos into a PDF. Take a picture of each page or add photos you already have, then download one PDF."
        icon={toolInfo.icon}
        iconColor={toolInfo.categoryColor}
      >
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
          <button type="button" className="btn btn-primary btn-lg" onClick={startCamera} disabled={processing}>
            <ToolIcon name="camera" size={18} style={{ marginRight: 8 }} />
            Open camera
          </button>
        </div>
        {messageBox}
        <FileDropzone
          accept={PHOTO_TYPES}
          multiple
          onFilesSelected={addPhotos}
          label="Add photos of your document"
          id="scan-dropzone"
        />
        {done && <ToastNotification message="Your scanned PDF is ready." onClose={() => setDone(false)} />}
      </ToolPageLayout>
    );
  }

  return (
    <ToolPageLayout
      title={toolInfo.name}
      description={toolInfo.description}
      icon={toolInfo.icon}
      iconColor={toolInfo.categoryColor}
      showHeader={false}
      layoutMode="page-preview"
    >
      <PageToolWorkspace
        title={toolInfo.name}
        description={toolInfo.description}
        icon={toolInfo.icon}
        iconColor={toolInfo.categoryColor}
        onReset={scannedPages.length > 0 ? () => {
          setScannedPages([]);
          stopCamera();
          setDone(false);
        } : null}
        preview={
          <div style={{ width: '100%' }}>
            {stream ? (
              <div className="scan-live">
                <div className="scan-live-top">
                  <button type="button" className="scan-round-btn" onClick={stopCamera} aria-label="Close camera">
                    <ToolIcon name="x" size={20} />
                  </button>
                  <div className="scan-filters" role="radiogroup" aria-label="Scan style">
                    {[['bw', 'Document'], ['grayscale', 'Grey'], ['color', 'Colour']].map(([id, label]) => (
                      <button key={id} type="button" role="radio" aria-checked={filterMode === id} onClick={() => changeFilter(id)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="scan-video">
                  <video ref={videoRef} playsInline muted />
                </div>

                <div className="scan-live-bottom">
                  <span className="scan-count">{scannedPages.length} page{scannedPages.length === 1 ? '' : 's'}</span>
                  <button type="button" className="scan-shutter" onClick={captureFrame} aria-label="Take photo">
                    <span />
                  </button>
                  <button type="button" className="scan-done" onClick={stopCamera}>Done</button>
                </div>

                <div className="scan-desktop-controls" style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                  <button className="btn btn-primary" onClick={captureFrame}>
                    Take photo
                  </button>
                  <button className="btn btn-secondary" onClick={stopCamera}>
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', justifyContent: 'center', marginBottom: 'var(--space-md)' }}>
                  <button type="button" className="btn btn-secondary" onClick={startCamera} disabled={processing}>Take more photos</button>
                  <button type="button" className="btn btn-secondary" onClick={() => photoInputRef.current?.click()} disabled={processing}>Add photos</button>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept={PHOTO_TYPES}
                    multiple
                    hidden
                    onChange={(e) => {
                      addPhotos(Array.from(e.target.files));
                      e.target.value = '';
                    }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 'var(--space-md)' }}>
                  {scannedPages.map((page, index) => (
                    <figure key={page.id} style={{ margin: 0, padding: 'var(--space-sm)', border: '1px solid var(--hairline-strong)', borderRadius: 'var(--rounded-md)', backgroundColor: 'var(--surface-1)' }}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- scans are client-side data URLs. */}
                      <img src={page.url} alt={`Page ${index + 1}`} style={{ width: '100%', height: 'auto', display: 'block' }} />
                      <figcaption style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'var(--space-xs)', fontSize: '12px' }}>
                        Page {index + 1}
                        <button type="button" className="file-item-remove" onClick={() => removePage(page.id)} aria-label={`Remove page ${index + 1}`}>
                          <ToolIcon name="x" size={14} />
                        </button>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </>
            )}
            {messageBox}
          </div>
        }
        footer={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', width: '100%' }}>
            <button
              className="btn btn-primary btn-lg btn-attention"
              onClick={handleCompile}
              disabled={processing || scannedPages.length === 0}
              style={{ width: '100%' }}
              id="compile-scans-button"
            >
              {processing ? 'Working...' : 'Create PDF'}
              <ToolIcon name="download" size={16} style={{ marginLeft: 6 }} />
            </button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div>
            <p className="eyebrow" style={{ color: 'var(--ink-subtle)', marginBottom: '6px' }}>Scan settings</p>
            <label className="caption ink-muted" style={{ display: 'block', marginBottom: '4px' }}>Style for all pages</label>
            <select
              className="input"
              value={filterMode}
              onChange={(e) => changeFilter(e.target.value)}
              disabled={processing}
              style={{ width: '100%' }}
            >
              <option value="bw">Document (black and white)</option>
              <option value="grayscale">Grey</option>
              <option value="color">Original colour</option>
            </select>
          </div>

          <p className="body-sm ink-subtle">
            {scannedPages.length} page{scannedPages.length === 1 ? '' : 's'} added
          </p>
        </div>
      </PageToolWorkspace>
    </ToolPageLayout>
  );
}
