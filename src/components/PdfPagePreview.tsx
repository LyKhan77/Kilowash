import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

interface Props {
  output: Blob;
  pageCount: number;
  thumbnail?: boolean;
  onClose?: () => void;
}

export function PdfPagePreview({ output, pageCount, thumbnail = false, onClose }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [rendering, setRendering] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [pageError, setPageError] = useState(false);

  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    let stale = false;
    let loading: PDFDocumentLoadingTask | undefined;
    setDocument(undefined);
    setLoadError(false);
    const open = async () => {
      try {
        const { loadPdfPreview } = await import('../services/pdfPreview');
        const bytes = new Uint8Array(await output.arrayBuffer());
        if (stale) return;
        loading = loadPdfPreview(bytes);
        const loaded = await loading.promise;
        if (!stale) setDocument(loaded);
      } catch {
        if (!stale) setLoadError(true);
      }
    };
    void open();
    return () => { stale = true; void loading?.destroy().catch(() => {}); };
  }, [output]);

  useEffect(() => {
    const target = canvas.current;
    if (!target || !document) return;
    let stale = false;
    let renderingTask: RenderTask | undefined;
    setRendering(true);
    setPageError(false);
    const render = async () => {
      try {
        const { paintPdfPage } = await import('../services/pdfPreview');
        const pdfPage = await document.getPage(page);
        if (stale) return;
        const naturalWidth = pdfPage.getViewport({ scale: 1 }).width;
        renderingTask = paintPdfPage(pdfPage, target, (thumbnail ? 240 / naturalWidth : zoom));
        await renderingTask.promise;
      } catch {
        if (!stale) setPageError(true);
      } finally {
        if (!stale) setRendering(false);
      }
    };
    void render();
    return () => { stale = true; renderingTask?.cancel(); };
  }, [document, page, thumbnail, zoom]);

  const close = () => { dialog.current?.close(); onClose?.(); };
  const error = loadError || pageError;
  const sheet = (
    <div className={thumbnail ? 'pdf-page-thumbnail' : 'pdf-preview-scroll'} aria-busy={!error && rendering}>
      <canvas key={`${page}-${zoom}`} ref={canvas} hidden={error || rendering}
        aria-label={thumbnail ? 'First page of output PDF' : `PDF page ${page}`} />
      {error && <p role="status">{thumbnail ? 'PAGE PREVIEW UNAVAILABLE' : 'PREVIEW UNAVAILABLE. YOU CAN STILL DOWNLOAD THE PDF.'}</p>}
      {!error && rendering && <p role="status">LOADING PAGE</p>}
    </div>
  );
  if (thumbnail) return sheet;

  return (
    <dialog ref={dialog} className="pdf-preview-dialog neo-card" aria-labelledby="pdf-preview-title"
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <div className="pdf-preview-controls">
        <h3 id="pdf-preview-title">PDF PREVIEW</h3>
        <button type="button" className="neo-btn" autoFocus onClick={close}>CLOSE PREVIEW</button>
      </div>
      {sheet}
      <div className="pdf-preview-controls">
        <button type="button" className="neo-btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>PREVIOUS</button>
        <span aria-live="polite">PAGE {page} / {pageCount}</span>
        <button type="button" className="neo-btn" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>NEXT</button>
        <button type="button" className="neo-btn" disabled={zoom <= 0.5} onClick={() => setZoom(zoom - 0.25)} aria-label="Zoom out">−</button>
        <span>{Math.round(zoom * 100)}%</span>
        <button type="button" className="neo-btn" disabled={zoom >= 2.5} onClick={() => setZoom(zoom + 0.25)} aria-label="Zoom in">+</button>
      </div>
    </dialog>
  );
}
