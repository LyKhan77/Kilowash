/// <reference types="vite/client" />
import { AnnotationMode, getDocument, GlobalWorkerOptions, type PDFDocumentLoadingTask, type PDFPageProxy } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';

GlobalWorkerOptions.workerSrc = workerUrl;

export function loadPdfPreview(data: Uint8Array): PDFDocumentLoadingTask {
  const assetRoot = new URL(
    import.meta.env.DEV ? '/node_modules/pdfjs-dist/' : `${import.meta.env.BASE_URL}pdf-assets/`,
    location.origin,
  );
  return getDocument({
    data,
    cMapUrl: new URL('cmaps/', assetRoot).href,
    iccUrl: new URL('iccs/', assetRoot).href,
    standardFontDataUrl: new URL('standard_fonts/', assetRoot).href,
    wasmUrl: new URL('wasm/', assetRoot).href,
    useWasm: false,
    maxImageSize: 16_000_000,
  });
}

export function paintPdfPage(page: PDFPageProxy, canvas: HTMLCanvasElement, scale: number) {
  const natural = page.getViewport({ scale: 1 });
  const boundedScale = Math.min(scale, 4096 / Math.max(natural.width, natural.height));
  const viewport = page.getViewport({ scale: boundedScale });
  canvas.width = Math.max(1, Math.ceil(viewport.width));
  canvas.height = Math.max(1, Math.ceil(viewport.height));
  return page.render({ canvas, viewport, annotationMode: AnnotationMode.DISABLE });
}
