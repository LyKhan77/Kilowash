import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixtures/pdf/probe.html');
});

test('scan fits 2000000 bytes and reopens', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { spinFixture } = await import(path);
    return spinFixture('scan.pdf', 2_000_000);
  });
  expect(result.originalBytes).toBeGreaterThan(4_000_000);
  expect(result.originalBytes).toBeLessThan(8_100_000);
  expect(result.finalBytes).toBeLessThanOrEqual(2_000_000);
  expect(result.status).toBe('target-met');
  expect(result.output.pages).toEqual(result.original.pages);
});

test('digital image rewrite preserves document structure', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { spinFixture } = await import(path);
    return spinFixture('digital.pdf', 100_000);
  });
  expect(result.outputImageBytes).toBeLessThan(result.originalImageBytes);
  expect(result.output).toEqual(result.original);
  expect(result.output.pages[0].text).toContain('Existing OCR text 0987/Il1');
  expect(result.output.pages[0].links).toContain('https://example.com/kilowash');
  expect(result.output.outline).toEqual(['Proposal', 'Appendix']);
  expect(result.output.pages[1].rotation).toBe(90);
});

test('shared image compresses safely under 72 DPI floor while unsafe edges stay intact', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { spinFixture, spinUnsafeEdgePdf } = await import(path);
    return {
      shared: await spinFixture('shared-image.pdf', 54_000),
      formNoResources: await spinUnsafeEdgePdf('form-no-resources'),
      lowDpi: await spinUnsafeEdgePdf('low-dpi'),
      cmyk: await spinUnsafeEdgePdf('cmyk'),
    };
  });
  expect(result.shared.output.pages).toEqual(result.shared.original.pages);
  expect(result.shared.outputImageBytes).toBeLessThan(result.shared.originalImageBytes);

  expect(result.formNoResources.outputImageBytes).toEqual(result.formNoResources.originalImageBytes);
  expect(result.formNoResources.reason).toContain('FORM GRAPHICS');

  expect(result.lowDpi.outputImageBytes).toEqual(result.lowDpi.originalImageBytes);
  expect(result.lowDpi.reason).toContain('72 DPI');

  expect(result.cmyk.outputImageBytes).toEqual(result.cmyk.originalImageBytes);
  expect(result.cmyk.reason).toContain('UNSUPPORTED FORMATS');
});

test('FlateDecode RGB/Gray images, opaque/alpha SMasks, and Form XObjects with Resources compress safely', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { spinFlateAndFormPdf } = await import(path);
    return spinFlateAndFormPdf();
  });
  expect(result.status).toBe('target-met');
  expect(result.finalBytes).toBeLessThan(result.originalBytes * 0.5);
  expect(result.pagesMatch).toBe(true);
  expect(result.opaqueFilter).toBe('/DCTDecode');
  expect(result.opaqueHasSmask).toBe(false);
  expect(result.alphaFilter).toBe('/DCTDecode');
  expect(result.alphaHasSmask).toBe(true);
  expect(result.alphaDimsMatchMask).toBe(true);
  expect(result.grayFilter).toBe('/DCTDecode');
  expect(result.grayColorSpace).toBe('/DeviceRGB');
  expect(result.nestedFilter).toBe('/DCTDecode');
});

test('passive preview uses local assets', async ({ page }) => {
  const external: string[] = [];
  await page.context().route('**/*', (route) => {
    if (route.request().url().startsWith('http://127.0.0.1:5166/')) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  const painted = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { paintFixture } = await import(path);
    return paintFixture('digital.pdf');
  });
  expect(painted).toBeGreaterThan(0);
  expect(external).toEqual([]);
});

test('PDF worker classifies rejected intake and survives cancellation', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { inspectFixture, cancelAndRetry } = await import(path);
    return {
      fillable: await inspectFixture('fillable.pdf'),
      encrypted: await inspectFixture('encrypted.pdf'),
      cancel: await cancelAndRetry(),
    };
  });
  expect(result.fillable).toContain('FILLABLE');
  expect(result.encrypted).toContain('ENCRYPTED');
  expect(result.cancel).toEqual({ cancelled: true, retry: 1 });
});

test('PDF worker rejects unsupported attachment and form actions and signed PDFs', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { inspectSpecialPdf } = await import(path);
    return {
      attachment: await inspectSpecialPdf('attachment'),
      formAction: await inspectSpecialPdf('form-action'),
      signed: await inspectSpecialPdf('signed'),
    };
  });
  expect(result.attachment).toContain('UNSUPPORTED INTERACTIVE');
  expect(result.formAction).toContain('UNSUPPORTED INTERACTIVE');
  expect(result.signed).toContain('DIGITALLY SIGNED');
});

test('passive canvas paints a static PDF stamp', async ({ page }) => {
  const paintedPixel = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { paintStaticAnnotation } = await import(path);
    return paintStaticAnnotation();
  });
  expect(paintedPixel).toEqual([255, 0, 0, 255]);
});

test('PDF worker enforces the structural stream budget', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { inspectSpecialPdf } = await import(path);
    return inspectSpecialPdf('large-structure');
  });
  expect(result).toContain('DOCUMENT COMPLEXITY LIMIT');
});

test('FlateDecode PNG Predictor images and predictor SMasks compress cleanly', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const path = '/tests/fixtures/pdf/probe.ts';
    const { spinPngPredictorPdf } = await import(path);
    return spinPngPredictorPdf();
  });
  expect(result.status).toBe('target-met');
  expect(result.finalBytes).toBeLessThan(result.originalBytes * 0.5);
  expect(result.pagesMatch).toBe(true);
  expect(result.filter).toBe('/DCTDecode');
  expect(result.hasDecodeParms).toBe(false);
  expect(result.hasSmask).toBe(false);
});
