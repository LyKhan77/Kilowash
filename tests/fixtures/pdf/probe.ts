import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { loadPdfPreview, paintPdfPage } from '../../../src/services/pdfPreview';
import { inspectPdf, spinPdf } from '../../../src/services/pdfWorkerClient';

async function fixture(name: string) {
  const response = await fetch(new URL(name, window.location.href));
  if (!response.ok) throw new Error(`Could not read fixture ${name}`);
  return new File([await response.blob()], name, { type: 'application/pdf' });
}

async function documentFacts(file: Blob) {
  const loading = loadPdfPreview(new Uint8Array(await file.arrayBuffer()));
  try {
    const doc = await loading.promise;
    const pages = [];
    for (let index = 1; index <= doc.numPages; index += 1) {
      const page = await doc.getPage(index);
      const text = (await page.getTextContent()).items.flatMap((item) => 'str' in item ? [item.str] : []).join(' ');
      const links = (await page.getAnnotations()).flatMap((item) => item.url ? [item.url] : []);
      pages.push({ view: page.view, rotation: page.rotate, text, links });
    }
    return { pages, outline: (await doc.getOutline())?.map((item) => item.title) ?? [] };
  } finally {
    await loading.destroy();
  }
}

async function imageBytes(file: Blob) {
  const doc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
  return doc.context.enumerateIndirectObjects().flatMap(([, value]) =>
    value instanceof PDFRawStream && value.dict.lookup(PDFName.of('Subtype'))?.toString() === '/Image'
      ? [value.getContentsSize()] : []);
}

export async function spinFixture(name: string, cap: number) {
  const input = await fixture(name);
  const abort = new AbortController();
  const load = await inspectPdf(input, abort.signal);
  const result = await spinPdf(load, cap, abort.signal, () => {});
  const [original, output, originalImages, outputImages] = await Promise.all([
    documentFacts(input), documentFacts(result.output), imageBytes(input), imageBytes(result.output),
  ]);
  return { original, output, status: result.status, originalBytes: result.originalBytes, finalBytes: result.finalBytes,
    originalImageBytes: originalImages.reduce((sum, size) => sum + size, 0),
    outputImageBytes: outputImages.reduce((sum, size) => sum + size, 0) };
}

export async function paintFixture(name: string, cap?: number) {
  let input: Blob = await fixture(name);
  if (cap) {
    const signal = new AbortController().signal;
    const load = await inspectPdf(input as File, signal);
    input = (await spinPdf(load, cap, signal, () => {})).output;
  }
  const canvas = document.querySelector('canvas')!;
  const loading = loadPdfPreview(new Uint8Array(await input.arrayBuffer()));
  try {
    const doc = await loading.promise;
    await paintPdfPage(await doc.getPage(1), canvas, 1.5).promise;
    return canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data.filter(
      (color, index) => index % 4 !== 3 && color < 180,
    ).length;
  } finally {
    await loading.destroy();
  }
}

export async function inspectFixture(name: string) {
  try {
    return (await inspectPdf(await fixture(name), new AbortController().signal)).pageCount;
  } catch (error) {
    return (error as Error).message;
  }
}

export async function inspectSpecialPdf(kind: 'attachment' | 'form-action' | 'signed' | 'large-structure') {
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  if (kind === 'large-structure') {
    doc.context.register(doc.context.flateStream(' '.repeat(2 * 1024 * 1024 + 1), { Type: 'ObjStm', N: 0, First: 0 }));
  } else if (kind === 'signed') {
    const signature = doc.context.register(doc.context.obj({ Type: 'Sig', ByteRange: [0, 0, 0, 0] }));
    doc.catalog.set(PDFName.of('Perms'), doc.context.obj({ DocMDP: signature }));
  } else {
    const annotation = doc.context.obj(kind === 'attachment'
      ? { Type: 'Annot', Subtype: 'FileAttachment', Rect: [0, 0, 10, 10] }
      : { Type: 'Annot', Subtype: 'Link', Rect: [0, 0, 10, 10], A: { S: 'SubmitForm' } });
    page.node.set(PDFName.of('Annots'), doc.context.obj([doc.context.register(annotation)]));
  }
  const bytes = await doc.save({ useObjectStreams: false });
  try {
    return (await inspectPdf(new File([Uint8Array.from(bytes)], 'fixture.pdf'), new AbortController().signal)).pageCount;
  } catch (error) {
    return (error as Error).message;
  }
}

export async function paintStaticAnnotation() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([200, 200]);
  const box = [0, 0, 60, 40];
  const appearance = doc.context.register(doc.context.flateStream('1 0 0 rg 0 0 60 40 re f', {
    Type: 'XObject', Subtype: 'Form', BBox: box,
  }));
  const stamp = doc.context.register(doc.context.obj({
    Type: 'Annot', Subtype: 'Stamp', Rect: [40, 40, 100, 80], AP: { N: appearance },
  }));
  page.node.set(PDFName.of('Annots'), doc.context.obj([stamp]));
  const bytes = await doc.save();
  const task = loadPdfPreview(bytes);
  try {
    const canvas = document.querySelector('canvas')!;
    await paintPdfPage(await (await task.promise).getPage(1), canvas, 1).promise;
    return [...canvas.getContext('2d')!.getImageData(60, 140, 1, 1).data];
  } finally {
    await task.destroy();
  }
}

export async function cancelAndRetry() {
  const signal = new AbortController();
  const file = await fixture('scan.pdf');
  const load = await inspectPdf(file, signal.signal);
  let cancelled = false;
  try {
    await spinPdf(load, 2_000_000, signal.signal, () => signal.abort());
  } catch (error) {
    cancelled = (error as Error).name === 'AbortError';
  }
  return { cancelled, retry: await inspectFixture('small.pdf') };
}
