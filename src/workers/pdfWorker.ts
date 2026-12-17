import { pdfEncodingBudget, selectPdfSpinResult } from '../services/pdfSpinPolicy';
import type { PdfWorkerRequest, PdfWorkerResponse } from '../types/pdf';
import { inspectPdfBytes, validatedPdfCandidates } from './pdfEngine';

const worker = self as unknown as {
  postMessage: (reply: PdfWorkerResponse) => void;
  onmessage: (event: MessageEvent<PdfWorkerRequest>) => void;
};

worker.onmessage = async ({ data }) => {
  try {
    const bytes = new Uint8Array(data.bytes);
    const { pageCount } = await inspectPdfBytes(bytes);
    if (data.kind === 'inspect') {
      worker.postMessage({ kind: 'inspected', pageCount });
      return;
    }
    const original = new Blob([data.bytes], { type: 'application/pdf' });
    const diagnostics: { reason?: string } = {};
    const candidates = validatedPdfCandidates(
      bytes,
      pdfEncodingBudget(data.capBytes),
      (phase) => {
        worker.postMessage({ kind: 'progress', phase });
      },
      data.capBytes,
      diagnostics,
    );
    const result = await selectPdfSpinResult(original, data.capBytes, candidates, () => diagnostics.reason);
    worker.postMessage({ kind: 'spun', result });
  } catch (error) {
    worker.postMessage({ kind: 'error', message: error instanceof Error ? error.message : 'PDF PROCESSING FAILED.' });
  }
};
