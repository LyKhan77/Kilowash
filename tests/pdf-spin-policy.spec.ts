import { expect, test } from '@playwright/test';
import { parsePdfCap, pdfEncodingBudget, selectPdfSpinResult } from '../src/services/pdfSpinPolicy.ts';

test('uses the exact cap and internal headroom', () => {
  expect(parsePdfCap('2.00', 'MB')).toBe(2_097_152);
  expect(parsePdfCap('2000000', 'BYTES')).toBe(2_000_000);
  expect(pdfEncodingBudget(2_000_000)).toBe(1_960_000);
  for (const entry of ['', '1.5', '2e6', 'Infinity', '52427', '52428801']) {
    expect(parsePdfCap(entry, 'BYTES')).toBeNull();
  }
  expect(parsePdfCap('0.01', 'MB')).toBeNull();
});

test('stops at the first result inside the visible cap', async () => {
  async function* candidates() {
    yield new Blob([new Uint8Array(2_000_001)]);
    yield new Blob([new Uint8Array(2_000_000)]);
    throw new Error('requested an unnecessary candidate');
  }
  const original = new Blob([new Uint8Array(2_000_010)]);
  const result = await selectPdfSpinResult(original, 2_000_000, candidates());
  expect(result).toMatchObject({ status: 'target-met', finalBytes: 2_000_000 });
});

test('keeps the best usable result and original when appropriate', async () => {
  const original = new Blob(['original']);
  const smaller = new Blob(['small']);
  async function* candidates(...blobs: Blob[]) { yield* blobs; }
  expect(await selectPdfSpinResult(original, 4, candidates(smaller, original), () => 'REACHED 72 DPI FLOOR.'))
    .toMatchObject({ status: 'target-not-met', output: smaller, finalBytes: 5, reason: 'REACHED 72 DPI FLOOR.' });
  expect(await selectPdfSpinResult(original, 4, candidates(original), () => 'NO IMAGES FOUND.'))
    .toMatchObject({ status: 'no-size-reduction', output: original, reason: 'NO IMAGES FOUND.' });
  const underTarget = await selectPdfSpinResult(original, 8, candidates(smaller), () => 'SHOULD NOT APPEAR');
  expect(underTarget).toMatchObject({ status: 'already-under-target', output: original });
  expect(underTarget.reason).toBeUndefined();
});
