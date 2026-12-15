import { expect, test } from '@playwright/test';

test('first-visit cues appear once, Care Guide opens/closes, and persistence survives reload', async ({
  page,
}) => {
  await page.goto('/');

  // First-visit cues are visible and non-blocking.
  await expect(page.getByText('NEW: PDF', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /First time\? Start 30s Tour/ })).toBeVisible();

  // Room controls remain directly interactive on first visit.
  await page.getByRole('button', { name: 'WASH BG AI' }).click();
  await expect(page.getByText('WASH // AI BG REMOVAL')).toBeVisible();

  // Opening Care Guide marks onboarding as seen.
  await page.getByRole('button', { name: 'Open Care Guide' }).click();
  const dialog = page.getByRole('dialog', { name: 'CARE GUIDE & WORKFLOWS' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('PDF SPIN • NEW')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'START 4-STEP TOUR' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  const stored = await page.evaluate(() => window.localStorage.getItem('kilowash:onboarding:v1'));
  expect(stored).toBe('seen');

  // Reloading keeps first-visit cues hidden, while Care Guide remains available.
  await page.reload();
  await expect(page.getByText('NEW: PDF', { exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: /First time\? Start 30s Tour/ })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open Care Guide' })).toBeVisible();
});

test('live contextual hints update on pod selection and PDF sample runs to Pickup Counter', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.getByText('IMG · GIF · VID · PDF')).toBeVisible();

  await page.getByRole('button', { name: 'WASH BG AI' }).click();
  await expect(page.getByText('WASH // AI BG REMOVAL')).toBeVisible();

  await page.getByRole('button', { name: 'SPIN MB' }).click();
  await expect(page.getByText('SPIN // TARGET-MB COMPRESS')).toBeVisible();

  await page.getByRole('button', { name: 'CLARIFY HD 4X' }).click();
  await expect(page.getByText('CLARIFY // STEAM DSP OR AI 4X')).toBeVisible();

  // Load synthetic sample PDF from basket tag.
  await page.getByRole('button', { name: 'PDF', exact: true }).click();
  await expect(page.getByText('kilowash-sample-brochure.pdf')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('2 PAGES')).toBeVisible();
  await expect(page.getByText('PDF SPIN // EXACT SIZE CAP')).toBeVisible();
  await expect(page.getByRole('button', { name: 'BYTES', exact: true })).toBeVisible();

  // Spin sample PDF to 0.2 MB and verify Pickup Counter result.
  await page.getByRole('button', { name: '0.2MB', exact: true }).click();
  await page.getByRole('button', { name: 'START', exact: true }).click();

  const counter = page.getByRole('region', { name: 'Pickup Counter' });
  await expect(counter).toBeVisible({ timeout: 60_000 });
  await expect(counter.getByText('TARGET MET', { exact: true })).toBeVisible();
  await expect(counter.getByRole('button', { name: 'PREVIEW PDF' })).toBeVisible();
  await expect(counter.getByRole('link', { name: 'DOWNLOAD PDF' })).toBeVisible();
});

test('4-step room spotlight tour steps cleanly on desktop and mobile without clipping', async ({
  page,
}) => {
  // Desktop viewport
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  await page.getByRole('button', { name: 'Open Care Guide' }).click();
  await page.getByRole('button', { name: 'START 4-STEP TOUR' }).click();

  const tour = page.getByRole('dialog', { name: 'Room Spotlight Tour' });
  await expect(tour).toBeVisible();

  for (const label of [
    'STEP 1 OF 4 // LAUNDRY BASKET',
    'STEP 2 OF 4 // WALL DISPENSER & SCALE',
    'STEP 3 OF 4 // WASHER DRUM & START',
    'STEP 4 OF 4 // DRYING LINE & PICKUP',
  ]) {
    await expect(tour.getByText(label)).toBeVisible();
    const box = await tour.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
    expect(box!.y + box!.height).toBeLessThanOrEqual(800);

    if (label.startsWith('STEP 4')) {
      await tour.getByRole('button', { name: 'DONE' }).click();
    } else {
      await tour.getByRole('button', { name: 'NEXT →' }).click();
    }
  }
  await expect(tour).toBeHidden();

  // Mobile viewport
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  await page.getByRole('button', { name: /First time\? Start 30s Tour/ }).click();
  await expect(tour).toBeVisible();
  const mobileBox = await tour.boundingBox();
  expect(mobileBox).not.toBeNull();
  expect(mobileBox!.x).toBeGreaterThanOrEqual(0);
  expect(mobileBox!.y).toBeGreaterThanOrEqual(0);
  expect(mobileBox!.x + mobileBox!.width).toBeLessThanOrEqual(390);
  expect(mobileBox!.y + mobileBox!.height).toBeLessThanOrEqual(844);

  await tour.getByRole('button', { name: 'SKIP TOUR' }).click();
  await expect(tour).toBeHidden();
});
