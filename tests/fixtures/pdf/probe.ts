import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from 'pdf-lib';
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
  return { original, output, status: result.status, reason: result.reason, originalBytes: result.originalBytes, finalBytes: result.finalBytes,
    originalImageBytes: originalImages.reduce((sum, size) => sum + size, 0),
    outputImageBytes: outputImages.reduce((sum, size) => sum + size, 0) };
}

function makePatternBytes(width: number, height: number, channels: number, seed: number): Uint8Array {
  const data = new Uint8Array(width * height * channels);
  let state = seed >>> 0;
  for (let i = 0; i < data.length; i += 1) {
    state = (state * 1664525 + 1013904223) >>> 0;
    data[i] = ((i * 7 + (state >>> 24)) & 0xff);
  }
  return data;
}

export async function spinFlateAndFormPdf() {
  const doc = await PDFDocument.create();
  const page1 = doc.addPage([612, 792]);
  const page2 = doc.addPage([612, 792]);

  const w = 600;
  const h = 600;
  const opaqueMask = new Uint8Array(w * h).fill(255);
  const opaqueMaskRef = doc.context.register(doc.context.flateStream(opaqueMask, {
    Type: 'XObject', Subtype: 'Image', Width: w, Height: h, ColorSpace: 'DeviceGray', BitsPerComponent: 8,
  }));
  const opaqueImgRef = doc.context.register(doc.context.flateStream(makePatternBytes(w, h, 3, 11), {
    Type: 'XObject', Subtype: 'Image', Width: w, Height: h, ColorSpace: 'DeviceRGB', BitsPerComponent: 8, SMask: opaqueMaskRef,
  }));

  const alphaMask = new Uint8Array(w * h);
  for (let i = 0; i < alphaMask.length; i += 1) alphaMask[i] = i < alphaMask.length / 2 ? 0 : 255;
  const alphaMaskRef = doc.context.register(doc.context.flateStream(alphaMask, {
    Type: 'XObject', Subtype: 'Image', Width: w, Height: h, ColorSpace: 'DeviceGray', BitsPerComponent: 8,
  }));
  const alphaImgRef = doc.context.register(doc.context.flateStream(makePatternBytes(w, h, 3, 29), {
    Type: 'XObject', Subtype: 'Image', Width: w, Height: h, ColorSpace: 'DeviceRGB', BitsPerComponent: 8, SMask: alphaMaskRef,
  }));

  const grayW = 400;
  const grayH = 400;
  const grayImgRef = doc.context.register(doc.context.flateStream(makePatternBytes(grayW, grayH, 1, 47), {
    Type: 'XObject', Subtype: 'Image', Width: grayW, Height: grayH, ColorSpace: 'DeviceGray', BitsPerComponent: 8,
  }));
  const nestedW = 500;
  const nestedH = 500;
  const nestedImgRef = doc.context.register(doc.context.flateStream(makePatternBytes(nestedW, nestedH, 3, 63), {
    Type: 'XObject', Subtype: 'Image', Width: nestedW, Height: nestedH, ColorSpace: 'DeviceRGB', BitsPerComponent: 8,
  }));
  const formRef = doc.context.register(doc.context.flateStream('q 250 0 0 250 0 0 cm /ImNested Do Q\n', {
    Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 250, 250], Resources: { XObject: { ImNested: nestedImgRef } },
  }));

  page1.node.set(PDFName.of('Resources'), doc.context.obj({
    Font: { F1: { Type: 'Font', Subtype: 'Type1', BaseFont: 'Helvetica' } },
    XObject: { ImOpaque: opaqueImgRef, ImAlpha: alphaImgRef },
  }));
  page1.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(
    'BT /F1 10 Tf 20 750 Td (Figure (1) caption) Tj ET\nq 300 0 0 300 20 400 cm /ImOpaque Do Q\nq 300 0 0 300 20 50 cm /ImAlpha Do Q\n',
  )));

  page2.node.set(PDFName.of('Resources'), doc.context.obj({
    XObject: { ImGray: grayImgRef, Fm1: formRef },
  }));
  page2.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(
    'q 200 0 0 200 50 500 cm /ImGray Do Q\nq 1 0 0 1 50 50 cm /Fm1 Do Q\n',
  )));

  const rawBytes = await doc.save({ useObjectStreams: false });
  const input = new File([Uint8Array.from(rawBytes)], 'flate-form.pdf', { type: 'application/pdf' });
  const abort = new AbortController();
  const load = await inspectPdf(input, abort.signal);
  const result = await spinPdf(load, Math.floor(rawBytes.byteLength * 0.4), abort.signal, () => {});
  const [original, output] = await Promise.all([documentFacts(input), documentFacts(result.output)]);

  const outDoc = await PDFDocument.load(await result.output.arrayBuffer(), { updateMetadata: false });
  const p1Res = outDoc.getPage(0).node.Resources()?.lookup(PDFName.of('XObject')) as { lookup: (k: PDFName) => unknown };
  const p2Res = outDoc.getPage(1).node.Resources()?.lookup(PDFName.of('XObject')) as { lookup: (k: PDFName) => unknown };
  const outOpaque = p1Res.lookup(PDFName.of('ImOpaque')) as PDFRawStream;
  const outAlpha = p1Res.lookup(PDFName.of('ImAlpha')) as PDFRawStream;
  const outGray = p2Res.lookup(PDFName.of('ImGray')) as PDFRawStream;
  const outForm = p2Res.lookup(PDFName.of('Fm1')) as PDFRawStream;
  const formRes = (outForm.dict.lookup(PDFName.of('Resources')) as { lookup: (k: PDFName) => unknown })
    .lookup(PDFName.of('XObject')) as { lookup: (k: PDFName) => unknown };
  const outNested = formRes.lookup(PDFName.of('ImNested')) as PDFRawStream;
  const outAlphaMask = outAlpha.dict.lookup(PDFName.of('SMask')) as PDFRawStream | undefined;

  return {
    status: result.status,
    originalBytes: result.originalBytes,
    finalBytes: result.finalBytes,
    pagesMatch: JSON.stringify(output.pages) === JSON.stringify(original.pages),
    opaqueFilter: outOpaque.dict.lookup(PDFName.of('Filter'))?.toString(),
    opaqueHasSmask: outOpaque.dict.has(PDFName.of('SMask')),
    alphaFilter: outAlpha.dict.lookup(PDFName.of('Filter'))?.toString(),
    alphaHasSmask: outAlpha.dict.has(PDFName.of('SMask')),
    alphaDimsMatchMask: !!outAlphaMask
      && (outAlpha.dict.lookup(PDFName.of('Width')) as PDFNumber).asNumber()
        === (outAlphaMask.dict.lookup(PDFName.of('Width')) as PDFNumber).asNumber(),
    grayFilter: outGray.dict.lookup(PDFName.of('Filter'))?.toString(),
    grayColorSpace: outGray.dict.lookup(PDFName.of('ColorSpace'))?.toString(),
    nestedFilter: outNested.dict.lookup(PDFName.of('Filter'))?.toString(),
  };
}

export async function spinUnsafeEdgePdf(kind: 'form-no-resources' | 'low-dpi' | 'cmyk') {
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const w = kind === 'low-dpi' ? 300 : 500;
  const h = kind === 'low-dpi' ? 300 : 500;
  const channels = kind === 'cmyk' ? 4 : 3;
  const cs = kind === 'cmyk' ? 'DeviceCMYK' : 'DeviceRGB';
  const imgRef = doc.context.register(doc.context.flateStream(makePatternBytes(w, h, channels, 91), {
    Type: 'XObject', Subtype: 'Image', Width: w, Height: h, ColorSpace: cs, BitsPerComponent: 8,
  }));
  const xobj: Record<string, unknown> = { Im1: imgRef };
  let content = kind === 'low-dpi'
    ? 'q 600 0 0 600 6 100 cm /Im1 Do Q\n'
    : 'q 200 0 0 200 50 400 cm /Im1 Do Q\n';
  if (kind === 'form-no-resources') {
    xobj.FmNoRes = doc.context.register(doc.context.flateStream('q 100 0 0 100 0 0 cm /Im1 Do Q', {
      Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 100, 100],
    }));
    content += 'q /FmNoRes Do Q\n';
  }
  page.node.set(PDFName.of('Resources'), doc.context.obj({ XObject: xobj }));
  page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(content)));

  const rawBytes = await doc.save({ useObjectStreams: false });
  const input = new File([Uint8Array.from(rawBytes)], `${kind}.pdf`, { type: 'application/pdf' });
  const abort = new AbortController();
  const load = await inspectPdf(input, abort.signal);
  const result = await spinPdf(load, 55_000, abort.signal, () => {});
  const [originalImages, outputImages] = await Promise.all([imageBytes(input), imageBytes(result.output)]);
  return {
    status: result.status,
    reason: result.reason,
    originalImageBytes: originalImages.reduce((sum, size) => sum + size, 0),
    outputImageBytes: outputImages.reduce((sum, size) => sum + size, 0),
  };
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

function encodePngPredictorRows(raw: Uint8Array, width: number, height: number, channels: number): Uint8Array {
  const rowBytes = width * channels;
  const out = new Uint8Array(height * (rowBytes + 1));
  for (let y = 0; y < height; y += 1) {
    const src = y * rowBytes;
    const dst = y * (rowBytes + 1);
    const filter = y % 2 === 0 ? 2 : 4;
    out[dst] = filter;
    for (let x = 0; x < rowBytes; x += 1) {
      let pred = 0;
      if (filter === 2) {
        pred = y > 0 ? raw[src - rowBytes + x] : 0;
      } else {
        const a = x >= channels ? raw[src + x - channels] : 0;
        const b = y > 0 ? raw[src - rowBytes + x] : 0;
        const c = x >= channels && y > 0 ? raw[src - rowBytes + x - channels] : 0;
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        pred = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[dst + 1 + x] = (raw[src + x] - pred) & 0xff;
    }
  }
  return out;
}

export async function spinPngPredictorPdf() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const w = 500;
  const h = 500;
  const maskRaw = new Uint8Array(w * h).fill(255);
  const maskPred = encodePngPredictorRows(maskRaw, w, h, 1);
  const maskRef = doc.context.register(doc.context.flateStream(maskPred, {
    Type: 'XObject', Subtype: 'Image', Width: w, Height: h, ColorSpace: 'DeviceGray', BitsPerComponent: 8,
    DecodeParms: { Predictor: 12, Colors: 1, BitsPerComponent: 8, Columns: w },
  }));
  const imgRaw = makePatternBytes(w, h, 3, 73);
  const imgPred = encodePngPredictorRows(imgRaw, w, h, 3);
  const imgRef = doc.context.register(doc.context.flateStream(imgPred, {
    Type: 'XObject', Subtype: 'Image', Width: w, Height: h, ColorSpace: 'DeviceRGB', BitsPerComponent: 8,
    SMask: maskRef,
    DecodeParms: { Predictor: 15, Colors: 3, BitsPerComponent: 8, Columns: w },
  }));
  page.node.set(PDFName.of('Resources'), doc.context.obj({ XObject: { ImPred: imgRef } }));
  page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(
    'q 250 0 0 250 50 400 cm /ImPred Do Q\n',
  )));

  const rawBytes = await doc.save({ useObjectStreams: false });
  const input = new File([Uint8Array.from(rawBytes)], 'predictor.pdf', { type: 'application/pdf' });
  const abort = new AbortController();
  const load = await inspectPdf(input, abort.signal);
  const result = await spinPdf(load, Math.floor(rawBytes.byteLength * 0.4), abort.signal, () => {});
  const [original, output] = await Promise.all([documentFacts(input), documentFacts(result.output)]);

  const outDoc = await PDFDocument.load(await result.output.arrayBuffer(), { updateMetadata: false });
  const xobj = outDoc.getPage(0).node.Resources()?.lookup(PDFName.of('XObject')) as { lookup: (k: PDFName) => unknown };
  const outImg = xobj.lookup(PDFName.of('ImPred')) as PDFRawStream;

  return {
    status: result.status,
    originalBytes: result.originalBytes,
    finalBytes: result.finalBytes,
    pagesMatch: JSON.stringify(output.pages) === JSON.stringify(original.pages),
    filter: outImg.dict.lookup(PDFName.of('Filter'))?.toString(),
    hasDecodeParms: outImg.dict.has(PDFName.of('DecodeParms')),
    hasSmask: outImg.dict.has(PDFName.of('SMask')),
  };
}
