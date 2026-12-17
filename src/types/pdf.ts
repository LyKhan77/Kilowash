export interface LoadedPdf {
  file: File;
  pageCount: number;
}

export type PdfSpinStatus = 'already-under-target' | 'target-met' | 'target-not-met' | 'no-size-reduction';
export type PdfSpinPhase = 'compressing' | 'checking';

export interface PdfSpinResult {
  status: PdfSpinStatus;
  capBytes: number;
  originalBytes: number;
  finalBytes: number;
  output: Blob;
  reason?: string;
}

export interface PdfReceipt extends PdfSpinResult {
  pageCount: number;
  fileName: string;
  downloadName: string;
}

export const PDF_SOURCE_LIMIT = 50 * 1024 * 1024;

export type PdfWorkerRequest =
  | { kind: 'inspect'; bytes: ArrayBuffer }
  | { kind: 'spin'; bytes: ArrayBuffer; capBytes: number };

export type PdfWorkerResponse =
  | { kind: 'inspected'; pageCount: number }
  | { kind: 'progress'; phase: PdfSpinPhase }
  | { kind: 'spun'; result: PdfSpinResult }
  | { kind: 'error'; message: string };
