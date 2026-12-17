import { PDF_SOURCE_LIMIT, type LoadedPdf, type PdfSpinPhase, type PdfSpinResult, type PdfWorkerRequest, type PdfWorkerResponse } from '../types/pdf';

type Operation = { kind: 'inspect' } | { kind: 'spin'; capBytes: number };
type Result = Extract<PdfWorkerResponse, { kind: 'inspected' | 'spun' }>;

async function runPdfJob(
  file: File,
  operation: Operation,
  signal: AbortSignal,
  onProgress?: (phase: PdfSpinPhase) => void,
): Promise<Result> {
  signal.throwIfAborted();
  if (file.size > PDF_SOURCE_LIMIT) throw new Error('PDF EXCEEDS THE 50 MB INPUT LIMIT.');
  const bytes = await file.arrayBuffer();
  signal.throwIfAborted();
  const worker = new Worker(new URL('../workers/pdfWorker.ts', import.meta.url), { type: 'module' });
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      window.clearTimeout(deadline);
      signal.removeEventListener('abort', abort);
      worker.terminate();
    };
    const fail = (error: unknown) => {
      cleanup();
      reject(error);
    };
    const abort = () => fail(new DOMException('PDF JOB CANCELLED.', 'AbortError'));
    const deadline = window.setTimeout(() => fail(new Error('PDF PROCESSING TIMED OUT. TRY A SMALLER FILE.')),
      operation.kind === 'inspect' ? 15_000 : 120_000);
    signal.addEventListener('abort', abort, { once: true });
    worker.onmessage = ({ data }: MessageEvent<PdfWorkerResponse>) => {
      if (data.kind === 'progress') onProgress?.(data.phase);
      else if (data.kind === 'error') fail(new Error(data.message));
      else {
        cleanup();
        resolve(data);
      }
    };
    worker.onerror = () => fail(new Error('THE PDF WORKER COULD NOT FINISH. TRY AGAIN.'));
    worker.onmessageerror = () => fail(new Error('THE PDF WORKER RETURNED AN INVALID RESULT.'));
    const message: PdfWorkerRequest = { ...operation, bytes };
    try {
      worker.postMessage(message, [bytes]);
    } catch (error) {
      fail(error);
    }
  });
}

export async function inspectPdf(file: File, signal: AbortSignal): Promise<LoadedPdf> {
  const response = await runPdfJob(file, { kind: 'inspect' }, signal);
  if (response.kind !== 'inspected') throw new Error('THE PDF WORKER RETURNED AN INVALID RESULT.');
  return { file, pageCount: response.pageCount };
}

export async function spinPdf(load: LoadedPdf, capBytes: number, signal: AbortSignal, onProgress: (phase: PdfSpinPhase) => void): Promise<PdfSpinResult> {
  const response = await runPdfJob(load.file, { kind: 'spin', capBytes }, signal, onProgress);
  if (response.kind !== 'spun') throw new Error('THE PDF WORKER RETURNED AN INVALID RESULT.');
  return response.result;
}
