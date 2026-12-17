import type { PdfSpinResult, PdfSpinStatus } from '../types/pdf';

const BYTES_PER_MB = 1024 * 1024;
const MIN_CAP = Math.floor(0.05 * BYTES_PER_MB);
const MAX_CAP = 50 * BYTES_PER_MB;

export function parsePdfCap(value: string, unit: 'MB' | 'BYTES'): number | null {
  const text = value.trim();
  const pattern = unit === 'BYTES' ? /^\d+$/ : /^(?:\d+(?:\.\d*)?|\.\d+)$/;
  if (!pattern.test(text)) return null;
  const number = Number(text);
  if (unit === 'MB' && (number < 0.05 || number > 50)) return null;
  const bytes = unit === 'BYTES' ? number : Math.floor(number * BYTES_PER_MB);
  return Number.isSafeInteger(bytes) && bytes >= MIN_CAP && bytes <= MAX_CAP ? bytes : null;
}

export function pdfEncodingBudget(capBytes: number): number {
  return Math.floor(capBytes * 0.98);
}

export async function selectPdfSpinResult(
  original: Blob,
  capBytes: number,
  validatedCandidates: AsyncIterable<Blob>,
  getMissReason?: () => string | undefined,
): Promise<PdfSpinResult> {
  const result = (status: PdfSpinStatus, output: Blob, reason?: string): PdfSpinResult => ({
    status, output, capBytes, originalBytes: original.size, finalBytes: output.size,
    ...(reason ? { reason } : {}),
  });
  if (original.size <= capBytes) return result('already-under-target', original);
  let best = original;
  for await (const candidate of validatedCandidates) {
    if (candidate.size <= capBytes) return result('target-met', candidate);
    if (candidate.size < best.size) best = candidate;
  }
  const reason = getMissReason?.();
  return result(best === original ? 'no-size-reduction' : 'target-not-met', best, reason);
}
