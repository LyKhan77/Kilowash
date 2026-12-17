import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

test.use({ actionTimeout: 12_000 });

const input = 'input[type=file]';
const fixture = (name: string) => `tests/fixtures/pdf/${name}`;

async function startPdf(page: Page) {
  await page.getByRole('button', { name: 'START', exact: true }).click();
}

test('PDF accepts MIME-less input and rejects a mixed drop transactionally', async ({ page }) => {
  await page.goto('/');
  await page.locator(input).setInputFiles({ name: 'generic.bin', mimeType: 'application/octet-stream', buffer: await readFile(fixture('small.pdf')) });
  await expect(page.getByText('generic.bin', { exact: true }).first()).toBeVisible();
  const data = await page.evaluateHandle(() => {
    const items = new DataTransfer();
    items.items.add(new File(['%PDF-1.7'], 'mixed.pdf', { type: 'application/pdf' }));
    items.items.add(new File(['fixture'], 'mixed.png', { type: 'image/png' }));
    return items;
  });
  await page.getByTestId('machine-drum').dispatchEvent('drop', { dataTransfer: data });
  await expect(page.getByText('LOAD ONE PDF AT A TIME')).toBeVisible();
  await expect(page.getByText('generic.bin', { exact: true }).first()).toBeVisible();
});

test('PDF keeps byte cap when swapping units', async ({ page }) => {
  await page.goto('/');
  await page.locator(input).setInputFiles(fixture('small.pdf'));
  await page.getByRole('button', { name: 'BYTES', exact: true }).click();
  const target = page.getByRole('textbox', { name: 'PDF target' });
  await target.fill('2e6');
  await expect(page.getByRole('button', { name: 'START', exact: true })).toBeDisabled();
  await target.fill('2000000');
  await page.getByRole('button', { name: 'MB', exact: true }).click();
  await expect(page.getByText('2,000,000 bytes', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '2MB', exact: true }).click();
  await expect(page.getByText('2,097,152 bytes', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'BYTES', exact: true }).click();
  await target.fill('2000000');
  await startPdf(page);
  const counter = page.getByRole('region', { name: 'Pickup Counter' });
  await expect(counter.getByText('2,000,000 bytes', { exact: true })).toBeVisible();
  await expect(counter.getByText('ALREADY UNDER TARGET')).toBeVisible();
  await counter.getByRole('button', { name: 'BACK TO WASHER' }).click();
  await target.fill('2e6');
  await page.getByRole('button', { name: 'PICKUP COUNTER', exact: true }).click();
  await counter.getByRole('button', { name: 'BACK TO WASHER' }).click();
  await expect(page.getByRole('button', { name: 'BYTES', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(target).toHaveValue('2e6');
  await expect(page.getByRole('button', { name: 'START', exact: true })).toBeDisabled();
});

test('PDF keeps the earlier receipt after a cancelled rerun and rejects fillable replacement', async ({ page }) => {
  await page.goto('/');
  await page.locator(input).setInputFiles(fixture('scan.pdf'));
  await page.getByRole('button', { name: '2MB', exact: true }).click();
  await startPdf(page);
  const counter = page.getByRole('region', { name: 'Pickup Counter' });
  await expect(counter.getByText('TARGET MET', { exact: true })).toBeVisible({ timeout: 60_000 });
  await counter.getByRole('button', { name: 'BACK TO WASHER' }).click();
  await page.getByRole('button', { name: '1MB', exact: true }).click();
  await startPdf(page);
  await page.getByRole('button', { name: 'CANCEL', exact: true }).click();
  await expect(page.getByText('PDF JOB CANCELLED.')).toBeVisible();
  await page.locator(input).setInputFiles(fixture('fillable.pdf'));
  await expect(page.getByText('FILLABLE PDF FORMS ARE NOT SUPPORTED. LOAD A FLATTENED COPY.')).toBeVisible();
  await page.getByRole('button', { name: 'PICKUP COUNTER', exact: true }).click();
  await expect(counter.getByText('2,097,152 bytes', { exact: true })).toBeVisible();
  await counter.getByRole('button', { name: 'BACK TO WASHER' }).click();
  await page.locator(input).setInputFiles(fixture('small.pdf'));
  await expect(page.getByRole('button', { name: 'PICKUP COUNTER', exact: true })).toBeDisabled();
});

test('PDF result downloads the receipt bytes and uses a passive preview', async ({ page, context }) => {
  await page.goto('/');
  const outside: string[] = [];
  await context.route('**/*', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === 'http://localhost:5157') return route.continue();
    const shellFont = request.resourceType() === 'font' && url.hostname === 'fonts.gstatic.com';
    if (!shellFont) outside.push(request.url());
    return route.abort();
  });
  await page.locator(input).setInputFiles(fixture('scan.pdf'));
  await page.getByRole('button', { name: 'BYTES', exact: true }).click();
  await page.getByRole('textbox', { name: 'PDF target' }).fill('2000000');
  await startPdf(page);
  const counter = page.getByRole('region', { name: 'Pickup Counter' });
  await expect(counter.getByText('TARGET MET', { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(counter).toBeFocused();
  const downloadPromise = page.waitForEvent('download');
  const link = counter.getByRole('link', { name: 'DOWNLOAD PDF' });
  const receiptUrl = await link.getAttribute('href');
  await link.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('scan-kilowash.pdf');
  const output = await readFile((await download.path())!);
  expect(output.subarray(0, 5).toString()).toBe('%PDF-');
  expect(output.byteLength).toBeLessThanOrEqual(2_000_000);
  const receiptHash = await page.evaluate(async (url) => {
    const bytes = await (await fetch(url!)).arrayBuffer();
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }, receiptUrl);
  expect(receiptHash).toBe(createHash('sha256').update(output).digest('hex'));
  const preview = counter.getByRole('button', { name: 'PREVIEW PDF' });
  await preview.click();
  const dialog = page.getByRole('dialog', { name: 'PDF PREVIEW' });
  await expect(dialog.getByLabel('PDF page 1')).toBeVisible();
  await dialog.getByRole('button', { name: 'NEXT' }).click();
  await dialog.getByRole('button', { name: 'NEXT' }).click();
  await expect(dialog.getByLabel('PDF page 3')).toBeVisible();
  await dialog.getByRole('button', { name: 'Zoom in' }).click();
  await expect(dialog.getByText('125%')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(preview).toBeFocused();
  expect(outside).toEqual([]);
});

test('PDF pickup stays readable on a narrow screen and keeps the original available after preview failure', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/assets/pdf.worker-*.mjs', (route) => route.abort());
  await page.goto('/');
  await page.locator('label[for="kilowash-shift-toggle"]').click();
  await expect(page.locator('[data-shift="night"]')).toBeVisible();
  await page.locator(input).setInputFiles(fixture('small.pdf'));
  await startPdf(page);
  const counter = page.getByRole('region', { name: 'Pickup Counter' });
  await expect(counter.getByText('ALREADY UNDER TARGET')).toBeVisible();
  await counter.getByRole('button', { name: 'PREVIEW PDF' }).click();
  const dialog = page.getByRole('dialog', { name: 'PDF PREVIEW' });
  await expect(dialog.getByText('PREVIEW UNAVAILABLE. YOU CAN STILL DOWNLOAD THE PDF.')).toBeVisible();
  await dialog.getByRole('button', { name: 'CLOSE PREVIEW' }).click();
  const downloadPromise = page.waitForEvent('download');
  await counter.getByRole('link', { name: 'DOWNLOAD ORIGINAL' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('small.pdf');
  expect(await readFile((await download.path())!)).toEqual(await readFile(fixture('small.pdf')));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('PDF shows the best valid result when the exact target is missed', async ({ page }) => {
  await page.goto('/');
  await page.locator(input).setInputFiles(fixture('scan.pdf'));
  const target = page.getByRole('textbox', { name: 'PDF target' });
  await target.fill('0.05');
  await startPdf(page);
  const counter = page.getByRole('region', { name: 'Pickup Counter' });
  await expect(counter.getByText('TARGET NOT MET', { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(counter.getByText(/72 DPI/)).toBeVisible();
  await expect(counter.getByText('52,428 bytes', { exact: true })).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await counter.getByRole('link', { name: 'DOWNLOAD PDF' }).click();
  const download = await downloadPromise;
  const output = await readFile((await download.path())!);
  expect(output.subarray(0, 5).toString()).toBe('%PDF-');
  expect(output.byteLength).toBeGreaterThan(52_428);
  expect(output.byteLength).toBeLessThan((await readFile(fixture('scan.pdf'))).length);
});
