import {
  EncryptedPDFError, PDFArray, PDFDict, PDFDocument, PDFName, PDFNull, PDFNumber, PDFRawStream, PDFRef,
} from 'pdf-lib';
import { PDF_SOURCE_LIMIT, type PdfSpinPhase } from '../types/pdf';
import { openBoundedPdf, PDF_OBJECT_LIMIT, PdfStructureError } from './pdfStructure';

const PAGE_LIMIT = 100;
const PIXELS_PER_IMAGE = 36_000_000;
const PIXELS_PER_PASS = 300_000_000;
const CONTENT_LIMIT = 2 * 1024 * 1024;
const MIN_DPI = 72;
const unsupportedActions = new Set([
  '/GoToR', '/GoToE', '/Launch', '/Thread', '/Sound', '/Movie', '/Hide', '/SubmitForm', '/ResetForm',
  '/ImportData', '/JavaScript', '/SetOCGState', '/Rendition', '/Trans', '/GoTo3DView', '/RichMediaExecute',
]);
const unsupportedAnnotations = new Set(['/FileAttachment', '/Sound', '/RichMedia', '/Movie', '/Screen', '/3D']);
const passes = [
  { quality: 0.90, maxDpi: 220 },
  { quality: 0.82, maxDpi: 180 },
  { quality: 0.72, maxDpi: 150 },
  { quality: 0.60, maxDpi: 110 },
  { quality: 0.45, maxDpi: 72 },
];

const UNSUPPORTED_IMAGE_KEYS = ['Decode', 'Mask', 'ImageMask', 'Alternates', 'SMaskInData'];
const UNSUPPORTED_SMASK_KEYS = ['Decode', 'Mask', 'SMask', 'ImageMask'];

function name(value: string): PDFName {
  return PDFName.of(value);
}

function dictName(dict: PDFDict, key: string): string | undefined {
  const value = dict.lookup(name(key));
  return value instanceof PDFName ? value.asString() : undefined;
}

function dictNumber(dict: PDFDict, key: string): number | undefined {
  const value = dict.lookup(name(key));
  return value instanceof PDFNumber ? value.asNumber() : undefined;
}

function singleFilterName(dict: PDFDict): string | null {
  const filter = dict.lookup(name('Filter'));
  if (!filter) return '';
  const active = filter instanceof PDFArray && filter.size() === 1 ? filter.lookup(0) : filter;
  return active instanceof PDFName ? active.asString() : null;
}

function imageColorInfo(dict: PDFDict): { channels: 1 | 3; keepColorSpace: boolean } | null {
  const colorSpace = dict.lookup(name('ColorSpace'));
  if (colorSpace instanceof PDFName) {
    const value = colorSpace.asString();
    if (value === '/DeviceRGB') return { channels: 3, keepColorSpace: true };
    if (value === '/DeviceGray') return { channels: 1, keepColorSpace: false };
    return null;
  }
  if (colorSpace instanceof PDFArray && colorSpace.size() >= 2) {
    const kind = colorSpace.lookup(0);
    const icc = colorSpace.lookup(1);
    if (kind instanceof PDFName && kind.asString() === '/ICCBased' && icc instanceof PDFRawStream) {
      const channels = dictNumber(icc.dict, 'N');
      if (channels === 3) return { channels: 3, keepColorSpace: true };
      if (channels === 1) return { channels: 1, keepColorSpace: false };
    }
  }
  return null;
}

async function loadPdf(bytes: Uint8Array): Promise<PDFDocument> {
  if (bytes.byteLength > PDF_SOURCE_LIMIT) throw new Error('PDF EXCEEDS THE 50 MB INPUT LIMIT.');
  if (!/%PDF-\d\.\d/.test(new TextDecoder().decode(bytes.subarray(0, 1024)))) {
    throw new Error('THIS FILE COULD NOT BE READ AS A PDF.');
  }
  try {
    return await openBoundedPdf(bytes);
  } catch (error) {
    if (error instanceof PdfStructureError) throw error;
    if (error instanceof EncryptedPDFError || (error instanceof Error && error.message.startsWith('Input document to `PDFDocument.load` is encrypted.'))) {
      throw new Error('ENCRYPTED PDFS ARE NOT SUPPORTED. LOAD AN UNLOCKED COPY.');
    }
    throw new Error('THIS FILE COULD NOT BE READ AS A PDF.');
  }
}

function visitDictionaries(doc: PDFDocument, visit: (dict: PDFDict) => void): void {
  const seen = new Set<PDFDict | PDFArray>();
  const pending: unknown[] = doc.context.enumerateIndirectObjects().map(([, value]) => value);
  while (pending.length) {
    const object = pending.pop();
    const value = object instanceof PDFRawStream ? object.dict : object;
    if (!(value instanceof PDFDict || value instanceof PDFArray) || seen.has(value)) continue;
    seen.add(value);
    if (seen.size > PDF_OBJECT_LIMIT) throw new PdfStructureError();
    if (value instanceof PDFDict) {
      visit(value);
      pending.push(...value.values());
    } else {
      pending.push(...value.asArray());
    }
  }
}

function collectReferencedRefs(doc: PDFDocument, excludedRefs: Set<PDFRef>): Set<PDFRef> {
  const referenced = new Set<PDFRef>();
  const seen = new Set<PDFDict | PDFArray>();
  const pending: unknown[] = doc.context
    .enumerateIndirectObjects()
    .filter(([ref]) => !excludedRefs.has(ref))
    .map(([, value]) => value);
  while (pending.length) {
    const object = pending.pop();
    const value = object instanceof PDFRawStream ? object.dict : object;
    if (!(value instanceof PDFDict || value instanceof PDFArray) || seen.has(value)) continue;
    seen.add(value);
    const children = value instanceof PDFDict ? [...value.values()] : value.asArray();
    for (const child of children) {
      if (child instanceof PDFRef) referenced.add(child);
      else pending.push(child);
    }
  }
  return referenced;
}

function checkInput(doc: PDFDocument): void {
  const count = doc.getPageCount();
  if (count === 0) throw new Error('THIS PDF HAS NO PAGES.');
  if (count > PAGE_LIMIT) throw new Error('PDF EXCEEDS THE 100 PAGE LIMIT.');
  let interactive = false;
  visitDictionaries(doc, (dict) => {
    if (dictName(dict, 'Type') === '/Sig' || dict.has(name('ByteRange'))) {
      throw new Error('DIGITALLY SIGNED PDFS ARE NOT SUPPORTED. LOAD AN UNSIGNED COPY.');
    }
    const action = dictName(dict, 'S') ?? '';
    const subtype = dictName(dict, 'Subtype') ?? '';
    const type = dictName(dict, 'Type');
    const isAction = type === '/Action' || action === '/URI' || action === '/GoTo' || action === '/Named';
    const openAction = type === '/Catalog' ? dict.lookup(name('OpenAction')) : undefined;
    const namedNavigation = action === '/Named'
      && ['/NextPage', '/PrevPage', '/FirstPage', '/LastPage'].includes(dictName(dict, 'N') ?? '');
    interactive ||= unsupportedActions.has(action) || unsupportedAnnotations.has(subtype)
      || dict.has(name('EmbeddedFiles')) || dict.has(name('AA'))
      || (openAction instanceof PDFDict && dictName(openAction, 'S') !== '/GoTo')
      || (isAction && (dict.has(name('Next')) || (!namedNavigation && action !== '/URI' && action !== '/GoTo')));
  });
  const forms = doc.catalog.lookup(name('AcroForm'));
  if (forms instanceof PDFDict) {
    const fields = forms.lookup(name('Fields'));
    if (forms.has(name('XFA')) || (fields instanceof PDFArray && fields.size() > 0)) {
      throw new Error('FILLABLE PDF FORMS ARE NOT SUPPORTED. LOAD A FLATTENED COPY.');
    }
  }
  if (interactive) throw new Error('THIS PDF CONTAINS UNSUPPORTED INTERACTIVE CONTENT.');
  if (doc.getPages().some((page) => {
    const { width, height } = page.getSize();
    return !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0;
  })) throw new Error('THIS PDF HAS INVALID PAGE DIMENSIONS.');
}

export async function inspectPdfBytes(bytes: Uint8Array): Promise<{ pageCount: number }> {
  const doc = await loadPdf(bytes);
  checkInput(doc);
  return { pageCount: doc.getPageCount() };
}

async function readContent(stream: PDFRawStream): Promise<string> {
  const data = stream.getContents();
  const filter = singleFilterName(stream.dict);
  if (stream.dict.has(name('DecodeParms')) || data.byteLength > CONTENT_LIMIT) throw new Error('Unsupported content');
  if (filter === '') return new TextDecoder('latin1').decode(data);
  if (filter !== '/FlateDecode') throw new Error('Unsupported filter');
  const reader = new Blob([Uint8Array.from(data)]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const decoder = new TextDecoder('latin1');
  let total = 0;
  let source = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return source + decoder.decode();
      total += value.byteLength;
      if (total > CONTENT_LIMIT) throw new Error('Page content too large');
      source += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel();
  }
}

async function inflateBytes(data: Uint8Array, expectedBytes: number): Promise<Uint8Array | null> {
  const reader = new Blob([Uint8Array.from(data)]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const output = new Uint8Array(expectedBytes);
  let offset = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return offset === expectedBytes ? output : null;
      if (offset + value.byteLength > expectedBytes) return null;
      output.set(value, offset);
      offset += value.byteLength;
    }
  } catch {
    return null;
  } finally {
    await reader.cancel().catch(() => {});
  }
}

async function deflateBytes(data: Uint8Array): Promise<Uint8Array> {
  const buffer = await new Response(
    new Blob([Uint8Array.from(data)]).stream().pipeThrough(new CompressionStream('deflate')),
  ).arrayBuffer();
  return new Uint8Array(buffer);
}

function parseFlatePredictor(dict: PDFDict, width: number, channels: number): { predictor: number } | null {
  const raw = dict.lookup(name('DecodeParms'));
  if (!raw || raw === PDFNull) return { predictor: 1 };
  const parms = raw instanceof PDFArray && raw.size() === 1 ? raw.lookup(0) : raw;
  if (parms === PDFNull) return { predictor: 1 };
  if (!(parms instanceof PDFDict)) return null;
  const predictor = dictNumber(parms, 'Predictor') ?? 1;
  if (predictor === 1) return { predictor: 1 };
  if (predictor < 10 || predictor > 15) return null;
  const colors = dictNumber(parms, 'Colors') ?? 1;
  const bpc = dictNumber(parms, 'BitsPerComponent') ?? 8;
  const columns = dictNumber(parms, 'Columns') ?? 1;
  if (bpc !== 8 || colors !== channels || columns !== width) return null;
  return { predictor };
}

function unfilterPngRows(encoded: Uint8Array, width: number, height: number, channels: number): Uint8Array | null {
  const rowBytes = width * channels;
  if (encoded.byteLength !== height * (rowBytes + 1)) return null;
  const out = new Uint8Array(height * rowBytes);
  for (let y = 0; y < height; y += 1) {
    const srcStart = y * (rowBytes + 1);
    const dstStart = y * rowBytes;
    const filterType = encoded[srcStart];
    const src = srcStart + 1;
    if (filterType === 0) {
      out.set(encoded.subarray(src, src + rowBytes), dstStart);
    } else if (filterType === 1) {
      for (let x = 0; x < rowBytes; x += 1) {
        const left = x >= channels ? out[dstStart + x - channels] : 0;
        out[dstStart + x] = (encoded[src + x] + left) & 0xff;
      }
    } else if (filterType === 2) {
      for (let x = 0; x < rowBytes; x += 1) {
        const up = y > 0 ? out[dstStart - rowBytes + x] : 0;
        out[dstStart + x] = (encoded[src + x] + up) & 0xff;
      }
    } else if (filterType === 3) {
      for (let x = 0; x < rowBytes; x += 1) {
        const left = x >= channels ? out[dstStart + x - channels] : 0;
        const up = y > 0 ? out[dstStart - rowBytes + x] : 0;
        out[dstStart + x] = (encoded[src + x] + ((left + up) >> 1)) & 0xff;
      }
    } else if (filterType === 4) {
      for (let x = 0; x < rowBytes; x += 1) {
        const a = x >= channels ? out[dstStart + x - channels] : 0;
        const b = y > 0 ? out[dstStart - rowBytes + x] : 0;
        const c = x >= channels && y > 0 ? out[dstStart - rowBytes + x - channels] : 0;
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        out[dstStart + x] = (encoded[src + x] + pr) & 0xff;
      }
    } else {
      return null;
    }
  }
  return out;
}

async function decodeFlatePixels(
  data: Uint8Array,
  dict: PDFDict,
  width: number,
  height: number,
  channels: number,
): Promise<Uint8Array | null> {
  const info = parseFlatePredictor(dict, width, channels);
  if (!info) return null;
  if (info.predictor === 1) return inflateBytes(data, width * height * channels);
  const inflated = await inflateBytes(data, height * (width * channels + 1));
  return inflated ? unfilterPngRows(inflated, width, height, channels) : null;
}

interface DoPlacement { resource: string; matrix: DOMMatrix }

function stripPdfCommentsAndStrings(source: string): string {
  const out: string[] = [];
  let i = 0;
  let chunkStart = 0;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '%') {
      if (i > chunkStart) out.push(source.slice(chunkStart, i));
      while (i < source.length && source[i] !== '\r' && source[i] !== '\n') i += 1;
      out.push(' ');
      chunkStart = i;
      continue;
    }
    if (ch === '(') {
      if (i > chunkStart) out.push(source.slice(chunkStart, i));
      let depth = 1;
      i += 1;
      while (i < source.length && depth > 0) {
        const inner = source[i];
        if (inner === '\\') {
          i += 2;
          continue;
        }
        if (inner === '(') depth += 1;
        else if (inner === ')') depth -= 1;
        i += 1;
      }
      if (depth !== 0) throw new Error('Unterminated literal string');
      out.push(' () ');
      chunkStart = i;
      continue;
    }
    i += 1;
  }
  if (chunkStart < source.length) out.push(source.slice(chunkStart));
  return out.join('');
}

function findPlacements(source: string, baseMatrix = new DOMMatrix()): DoPlacement[] {
  const cleaned = stripPdfCommentsAndStrings(source);
  const tokenPattern = /\(\)|<[^<>]*>|\/[^\s()[\]<>/%]+|[-+]?(?:\d+(?:\.\d*)?|\.\d+)|[A-Za-z][A-Za-z0-9*]*|[^\s\x00]/g;
  const placements: DoPlacement[] = [];
  const stack: DOMMatrix[] = [];
  let matrix = baseMatrix;
  let operands: string[] = [];
  for (const { 0: token } of cleaned.matchAll(tokenPattern)) {
    if (token === '(' || token === ')' || token === 'BI') throw new Error('Unsupported page content');
    if (token === 'q') stack.push(matrix);
    else if (token === 'Q') {
      const restored = stack.pop();
      if (!restored) throw new Error('Unbalanced graphics state');
      matrix = restored;
    } else if (token === 'cm') {
      if (operands.length !== 6 || operands.some((value) => !Number.isFinite(Number(value)))) {
        throw new Error('Invalid image transform');
      }
      matrix = matrix.multiply(new DOMMatrix(operands.map(Number)));
    } else if (token === 'Do') {
      const resource = operands[0];
      if (operands.length !== 1 || !resource.startsWith('/') || resource.includes('#')) {
        throw new Error('Unsupported image reference');
      }
      placements.push({ resource, matrix });
    } else if (!/^[A-Za-z]/.test(token)) {
      if (operands.length >= 1000) throw new Error('Unsupported operands');
      operands.push(token);
      continue;
    }
    operands = [];
  }
  if (stack.length) throw new Error('Unbalanced graphics state');
  return placements;
}

interface PlacedImage { ref: PDFRef; width: number; height: number }
interface PlacedListResult { images: PlacedImage[]; blockedByForm: boolean }

function jpegMatchesDimensions(bytes: Uint8Array, width: number, height: number): boolean {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let index = 2; index + 4 <= bytes.length;) {
    if (bytes[index++] !== 0xff) return false;
    while (bytes[index] === 0xff) index += 1;
    const marker = bytes[index++];
    if (marker === 0xda || marker === 0xd9 || index + 2 > bytes.length) return false;
    const length = view.getUint16(index);
    if (length < 2 || index + length > bytes.length) return false;
    const isFrame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isFrame) {
      return length >= 8 && view.getUint16(index + 3) === height && view.getUint16(index + 5) === width;
    }
    index += length;
  }
  return false;
}

function formTransform(dict: PDFDict): DOMMatrix {
  const entry = dict.lookup(name('Matrix'));
  if (!(entry instanceof PDFArray) || entry.size() !== 6) return new DOMMatrix();
  const values: number[] = [];
  for (let i = 0; i < 6; i += 1) {
    const item = entry.lookup(i);
    if (!(item instanceof PDFNumber) || !Number.isFinite(item.asNumber())) throw new Error('Invalid form matrix');
    values.push(item.asNumber());
  }
  return new DOMMatrix(values);
}

async function listPlacedImages(doc: PDFDocument): Promise<PlacedListResult> {
  const placed = new Map<PDFRef, PlacedImage>();
  const unsafe = new Set<PDFRef>();
  const resourceDictionaries = new Set<PDFDict>();
  let blockedByForm = false;
  visitDictionaries(doc, (dict) => {
    // Forms without their own /Resources inherit page resources under unknown transforms.
    if (dictName(dict, 'Subtype') === '/Form' && !dict.has(name('Resources'))) {
      blockedByForm = true;
    }
  });
  if (blockedByForm) return { images: [], blockedByForm: true };

  const walkContent = async (
    source: string,
    xobjects: PDFDict,
    baseMatrix: DOMMatrix,
    userUnit: number,
    depth: number,
    visiting: Set<PDFRef>,
  ): Promise<void> => {
    if (depth > 8) throw new Error('Form nesting too deep');
    for (const { resource, matrix } of findPlacements(source, baseMatrix)) {
      const ref = xobjects.get(name(resource.slice(1)));
      if (!(ref instanceof PDFRef)) continue;
      const target = doc.context.lookup(ref);
      if (!(target instanceof PDFRawStream)) continue;
      const subtype = dictName(target.dict, 'Subtype');
      if (subtype === '/Image') {
        const previous = placed.get(ref);
        placed.set(ref, {
          ref,
          width: Math.max(previous?.width ?? 0, Math.hypot(matrix.a, matrix.b) * userUnit),
          height: Math.max(previous?.height ?? 0, Math.hypot(matrix.c, matrix.d) * userUnit),
        });
      } else if (subtype === '/Form') {
        if (visiting.has(ref)) throw new Error('Cyclic form XObject');
        const formResources = target.dict.lookup(name('Resources'));
        const formXObjects = formResources instanceof PDFDict ? formResources.lookup(name('XObject')) : undefined;
        if (!(formXObjects instanceof PDFDict)) continue;
        resourceDictionaries.add(formXObjects);
        const childMatrix = matrix.multiply(formTransform(target.dict));
        visiting.add(ref);
        try {
          const formSource = await readContent(target);
          await walkContent(formSource, formXObjects, childMatrix, userUnit, depth + 1, visiting);
        } catch {
          for (const nestedRef of formXObjects.values()) if (nestedRef instanceof PDFRef) unsafe.add(nestedRef);
        } finally {
          visiting.delete(ref);
        }
      }
    }
  };

  for (const page of doc.getPages()) {
    const resources = page.node.Resources()?.lookup(name('XObject'));
    if (!(resources instanceof PDFDict)) continue;
    resourceDictionaries.add(resources);
    try {
      const contents = page.node.Contents();
      const refs = contents instanceof PDFArray ? contents.asArray() : [contents];
      let source = '';
      for (const ref of refs) {
        const stream = doc.context.lookup(ref);
        if (!(stream instanceof PDFRawStream)) throw new Error('Unsupported contents');
        source += ` ${await readContent(stream)}`;
        if (source.length > CONTENT_LIMIT) throw new Error('Page content too large');
      }
      const unit = dictNumber(page.node, 'UserUnit') ?? 1;
      if (!Number.isFinite(unit) || unit <= 0) throw new Error('Invalid page unit');
      await walkContent(source, resources, new DOMMatrix(), unit, 0, new Set());
    } catch {
      for (const ref of resources.values()) if (ref instanceof PDFRef) unsafe.add(ref);
    }
  }
  visitDictionaries(doc, (dict) => {
    if (resourceDictionaries.has(dict)) return;
    for (const value of dict.values()) if (value instanceof PDFRef && placed.has(value)) unsafe.add(value);
  });
  const streamSize = (ref: PDFRef) => {
    const obj = doc.context.lookup(ref);
    return obj instanceof PDFRawStream ? obj.getContentsSize() : 0;
  };
  const images = [...placed.values()]
    .filter(({ ref }) => !unsafe.has(ref))
    .sort((a, b) => streamSize(b.ref) - streamSize(a.ref));
  return { images, blockedByForm: false };
}

interface PassStats {
  changed: boolean;
  compressedCount: number;
  skippedUnsupported: number;
  skippedPixelLimit: number;
  skippedLowRes: number;
  blockedByForm: boolean;
}

async function encodeJpegFromRaw(
  raw: Uint8Array,
  width: number,
  height: number,
  channels: 1 | 3,
  targetW: number,
  targetH: number,
  quality: number,
): Promise<Blob> {
  const pixels = width * height;
  const rgba = new Uint8ClampedArray(pixels * 4);
  if (channels === 3) {
    for (let i = 0, s = 0, d = 0; i < pixels; i += 1, s += 3, d += 4) {
      rgba[d] = raw[s];
      rgba[d + 1] = raw[s + 1];
      rgba[d + 2] = raw[s + 2];
      rgba[d + 3] = 255;
    }
  } else {
    for (let i = 0, d = 0; i < pixels; i += 1, d += 4) {
      const v = raw[i];
      rgba[d] = v;
      rgba[d + 1] = v;
      rgba[d + 2] = v;
      rgba[d + 3] = 255;
    }
  }
  const sourceCanvas = new OffscreenCanvas(width, height);
  let targetCanvas: OffscreenCanvas | null = null;
  try {
    const sourceCtx = sourceCanvas.getContext('2d', { alpha: false });
    if (!sourceCtx) throw new Error('Could not create image canvas');
    sourceCtx.putImageData(new ImageData(rgba, width, height), 0, 0);
    if (targetW === width && targetH === height) {
      return await sourceCanvas.convertToBlob({ type: 'image/jpeg', quality });
    }
    targetCanvas = new OffscreenCanvas(targetW, targetH);
    const targetCtx = targetCanvas.getContext('2d', { alpha: false });
    if (!targetCtx) throw new Error('Could not create image canvas');
    targetCtx.imageSmoothingQuality = 'high';
    targetCtx.drawImage(sourceCanvas, 0, 0, targetW, targetH);
    return await targetCanvas.convertToBlob({ type: 'image/jpeg', quality });
  } finally {
    sourceCanvas.width = 0;
    sourceCanvas.height = 0;
    if (targetCanvas) {
      targetCanvas.width = 0;
      targetCanvas.height = 0;
    }
  }
}

async function resizeGrayMask(
  maskBytes: Uint8Array,
  width: number,
  height: number,
  targetW: number,
  targetH: number,
): Promise<Uint8Array> {
  const pixels = width * height;
  const rgba = new Uint8ClampedArray(pixels * 4);
  for (let i = 0, d = 0; i < pixels; i += 1, d += 4) {
    const v = maskBytes[i];
    rgba[d] = v;
    rgba[d + 1] = v;
    rgba[d + 2] = v;
    rgba[d + 3] = 255;
  }
  const sourceCanvas = new OffscreenCanvas(width, height);
  const targetCanvas = new OffscreenCanvas(targetW, targetH);
  try {
    const sourceCtx = sourceCanvas.getContext('2d', { alpha: false });
    const targetCtx = targetCanvas.getContext('2d', { alpha: false });
    if (!sourceCtx || !targetCtx) throw new Error('Could not create image canvas');
    sourceCtx.putImageData(new ImageData(rgba, width, height), 0, 0);
    targetCtx.imageSmoothingQuality = 'high';
    targetCtx.drawImage(sourceCanvas, 0, 0, targetW, targetH);
    const scaledRgba = targetCtx.getImageData(0, 0, targetW, targetH).data;
    const gray = new Uint8Array(targetW * targetH);
    for (let i = 0, s = 0; i < gray.length; i += 1, s += 4) {
      gray[i] = scaledRgba[s];
    }
    return await deflateBytes(gray);
  } finally {
    sourceCanvas.width = 0;
    sourceCanvas.height = 0;
    targetCanvas.width = 0;
    targetCanvas.height = 0;
  }
}

async function compressImages(doc: PDFDocument, pass: (typeof passes)[number]): Promise<PassStats> {
  const { images, blockedByForm } = await listPlacedImages(doc);
  const stats: PassStats = {
    changed: false,
    compressedCount: 0,
    skippedUnsupported: 0,
    skippedPixelLimit: 0,
    skippedLowRes: 0,
    blockedByForm,
  };
  if (blockedByForm) return stats;

  let decoded = 0;
  const removedSmaskRefs = new Set<PDFRef>();

  for (const { ref, width: pointsWidth, height: pointsHeight } of images) {
    const stream = doc.context.lookup(ref);
    if (!(stream instanceof PDFRawStream) || dictName(stream.dict, 'Subtype') !== '/Image') continue;

    const filter = singleFilterName(stream.dict);
    const colorInfo = imageColorInfo(stream.dict);
    const bpc = dictNumber(stream.dict, 'BitsPerComponent');
    const hasUnsupportedKey = UNSUPPORTED_IMAGE_KEYS.some((key) => stream.dict.has(name(key)));
    const supportedFilter = filter === '/DCTDecode' || filter === '/FlateDecode' || filter === '';
    if (!supportedFilter || !colorInfo || bpc !== 8 || hasUnsupportedKey) {
      stats.skippedUnsupported += 1;
      continue;
    }

    const width = dictNumber(stream.dict, 'Width') ?? 0;
    const height = dictNumber(stream.dict, 'Height') ?? 0;
    const pixels = width * height;
    const currentDpi = Math.min((width * 72) / pointsWidth, (height * 72) / pointsHeight);
    if (!Number.isSafeInteger(pixels) || pixels <= 0 || !Number.isFinite(currentDpi) || currentDpi <= 0) {
      stats.skippedUnsupported += 1;
      continue;
    }
    const validDecodeParms = filter === '/FlateDecode'
      ? parseFlatePredictor(stream.dict, width, colorInfo.channels) !== null
      : !stream.dict.has(name('DecodeParms'));
    if (!validDecodeParms) {
      stats.skippedUnsupported += 1;
      continue;
    }
    if (currentDpi < MIN_DPI) {
      stats.skippedLowRes += 1;
      continue;
    }
    if (pixels > PIXELS_PER_IMAGE || decoded + pixels > PIXELS_PER_PASS) {
      stats.skippedPixelLimit += 1;
      continue;
    }

    // Validate SMask (if present) before decoding the main image.
    const hasSmask = stream.dict.has(name('SMask'));
    let smaskRef: PDFRef | null = null;
    let smaskObj: PDFRawStream | null = null;
    let smaskRawBytes = 0;
    let smaskBytes: Uint8Array | null = null;
    let smaskOpaque = false;

    if (hasSmask) {
      const rawRef = stream.dict.get(name('SMask'));
      const lookedUp = stream.dict.lookup(name('SMask'));
      const smaskFilter = lookedUp instanceof PDFRawStream ? singleFilterName(lookedUp.dict) : null;
      const validSmaskParms = lookedUp instanceof PDFRawStream && (
        smaskFilter === '/FlateDecode'
          ? parseFlatePredictor(lookedUp.dict, width, 1) !== null
          : !lookedUp.dict.has(name('DecodeParms'))
      );
      const validSmask = lookedUp instanceof PDFRawStream
        && dictName(lookedUp.dict, 'Subtype') === '/Image'
        && dictName(lookedUp.dict, 'ColorSpace') === '/DeviceGray'
        && dictNumber(lookedUp.dict, 'BitsPerComponent') === 8
        && dictNumber(lookedUp.dict, 'Width') === width
        && dictNumber(lookedUp.dict, 'Height') === height
        && (smaskFilter === '/FlateDecode' || smaskFilter === '')
        && validSmaskParms
        && !UNSUPPORTED_SMASK_KEYS.some((key) => lookedUp.dict.has(name(key)));
      if (!validSmask) {
        stats.skippedUnsupported += 1;
        continue;
      }
      smaskRef = rawRef instanceof PDFRef ? rawRef : null;
      smaskObj = lookedUp;
      const smaskRaw = lookedUp.getContents();
      smaskRawBytes = smaskRaw.byteLength;
      smaskBytes = smaskFilter === '/FlateDecode'
        ? await decodeFlatePixels(smaskRaw, lookedUp.dict, width, height, 1)
        : (smaskRaw.byteLength === pixels ? smaskRaw : null);
      if (!smaskBytes) {
        stats.skippedUnsupported += 1;
        continue;
      }
      smaskOpaque = true;
      for (let i = 0; i < smaskBytes.length; i += 1) {
        if (smaskBytes[i] !== 255) {
          smaskOpaque = false;
          break;
        }
      }
    }

    const rawBytes = stream.getContents();
    if (filter === '/DCTDecode' && !jpegMatchesDimensions(rawBytes, width, height)) {
      stats.skippedUnsupported += 1;
      continue;
    }

    const scale = Math.min(
      1,
      Math.max((pointsWidth * pass.maxDpi) / (72 * width), (pointsHeight * pass.maxDpi) / (72 * height)),
    );
    const targetW = Math.max(1, Math.ceil(width * scale));
    const targetH = Math.max(1, Math.ceil(height * scale));
    decoded += pixels;

    let encoded: Blob;
    try {
      if (filter === '/DCTDecode') {
        const bitmap = await createImageBitmap(
          new Blob([Uint8Array.from(rawBytes)], { type: 'image/jpeg' }),
          { imageOrientation: 'none' },
        );
        const canvas = new OffscreenCanvas(targetW, targetH);
        try {
          if (bitmap.width !== width || bitmap.height !== height) {
            stats.skippedUnsupported += 1;
            continue;
          }
          const context = canvas.getContext('2d', { alpha: false });
          if (!context) throw new Error('Could not create image canvas');
          context.imageSmoothingQuality = 'high';
          context.drawImage(bitmap, 0, 0, targetW, targetH);
          encoded = await canvas.convertToBlob({ type: 'image/jpeg', quality: pass.quality });
        } finally {
          bitmap.close();
          canvas.width = 0;
          canvas.height = 0;
        }
      } else {
        const expected = pixels * colorInfo.channels;
        const decodedRaw = filter === '/FlateDecode'
          ? await decodeFlatePixels(rawBytes, stream.dict, width, height, colorInfo.channels)
          : (rawBytes.byteLength === expected ? rawBytes : null);
        if (!decodedRaw) {
          stats.skippedUnsupported += 1;
          continue;
        }
        encoded = await encodeJpegFromRaw(
          decodedRaw,
          width,
          height,
          colorInfo.channels,
          targetW,
          targetH,
          pass.quality,
        );
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'InvalidStateError') {
        stats.skippedUnsupported += 1;
        continue;
      }
      throw error;
    }

    if (encoded.type !== 'image/jpeg') {
      stats.skippedUnsupported += 1;
      continue;
    }

    const attributes = stream.dict.clone();
    attributes.set(name('Filter'), name('DCTDecode'));
    attributes.delete(name('DecodeParms'));
    // OffscreenCanvas JPEG export is always 3-channel YCbCr/RGB; update 1-channel color spaces to match.
    if (!colorInfo.keepColorSpace) {
      attributes.set(name('ColorSpace'), name('DeviceRGB'));
    }
    attributes.set(name('Width'), PDFNumber.of(targetW));
    attributes.set(name('Height'), PDFNumber.of(targetH));

    if (!hasSmask) {
      if (encoded.size >= rawBytes.byteLength) continue;
    } else if (smaskOpaque) {
      if (encoded.size >= rawBytes.byteLength + smaskRawBytes) continue;
      attributes.delete(name('SMask'));
      if (smaskRef) removedSmaskRefs.add(smaskRef);
    } else if (smaskObj && smaskBytes) {
      const dimensionsChanged = targetW !== width || targetH !== height;
      const nextSmaskRaw = dimensionsChanged
        ? await resizeGrayMask(smaskBytes, width, height, targetW, targetH)
        : null;
      const nextSmaskSize = nextSmaskRaw ? nextSmaskRaw.byteLength : smaskRawBytes;
      if (encoded.size + nextSmaskSize >= rawBytes.byteLength + smaskRawBytes) continue;
      if (nextSmaskRaw) {
        const smaskDict = smaskObj.dict.clone();
        smaskDict.set(name('Filter'), name('FlateDecode'));
        smaskDict.delete(name('DecodeParms'));
        smaskDict.set(name('Width'), PDFNumber.of(targetW));
        smaskDict.set(name('Height'), PDFNumber.of(targetH));
        const newSmaskRef = doc.context.register(PDFRawStream.of(smaskDict, nextSmaskRaw));
        attributes.set(name('SMask'), newSmaskRef);
        if (smaskRef) removedSmaskRefs.add(smaskRef);
      }
    }

    doc.context.assign(ref, PDFRawStream.of(attributes, new Uint8Array(await encoded.arrayBuffer())));
    stats.changed = true;
    stats.compressedCount += 1;
  }

  if (removedSmaskRefs.size > 0) {
    const stillReferenced = collectReferencedRefs(doc, removedSmaskRefs);
    for (const ref of removedSmaskRefs) {
      if (!stillReferenced.has(ref)) doc.context.delete(ref);
    }
  }

  return stats;
}

function measureImageStreams(doc: PDFDocument): { count: number; bytes: number } {
  let count = 0;
  let bytes = 0;
  for (const [, value] of doc.context.enumerateIndirectObjects()) {
    if (value instanceof PDFRawStream && dictName(value.dict, 'Subtype') === '/Image') {
      count += 1;
      bytes += value.getContentsSize();
    }
  }
  return { count, bytes };
}

function buildMissReason(
  nonImageBytes: number,
  capBytes: number,
  totalImageCount: number,
  stats: PassStats | null,
): string {
  if (nonImageBytes > capBytes) {
    return 'TEXT, FONTS, AND VECTORS ALONE EXCEED THIS TARGET. RAISE THE TARGET SIZE.';
  }
  if (totalImageCount === 0) {
    return 'THIS PDF HAS NO COMPRESSIBLE IMAGES (TEXT/VECTOR ONLY). RAISE THE TARGET SIZE.';
  }
  if (stats?.blockedByForm) {
    return 'EMBEDDED FORM GRAPHICS PREVENT SAFE IMAGE RESIZING. RAISE THE TARGET OR EXPORT A FLATTENED PDF.';
  }
  if (stats && stats.skippedPixelLimit > 0 && stats.compressedCount === 0) {
    return 'IMAGES EXCEED THE 36 MP BROWSER MEMORY LIMIT AND WERE KEPT INTACT. RAISE THE TARGET SIZE.';
  }
  if (stats && stats.skippedUnsupported > 0 && stats.compressedCount === 0) {
    return 'IMAGES USE UNSUPPORTED FORMATS (E.G. CMYK OR COMPLEX MASKS) AND WERE KEPT INTACT TO PRESERVE LAYOUT.';
  }
  if (stats && stats.skippedLowRes > 0 && stats.compressedCount === 0) {
    return 'IMAGES ARE ALREADY AT OR BELOW THE 72 DPI READABILITY FLOOR. RAISE THE TARGET SIZE.';
  }
  if (stats && (stats.skippedUnsupported > 0 || stats.skippedPixelLimit > 0)) {
    return 'REACHED THE 72 DPI READABILITY FLOOR; SOME UNSUPPORTED OR OVERSIZED IMAGES WERE KEPT INTACT. RAISE THE TARGET SIZE.';
  }
  return 'REACHED THE 72 DPI READABILITY FLOOR WHILE PRESERVING TEXT AND VECTORS. RAISE THE TARGET SIZE.';
}

function geometry(doc: PDFDocument): string {
  return JSON.stringify(doc.getPages().map((page) => [page.getMediaBox(), page.getCropBox(), page.getRotation().angle]));
}

export async function* validatedPdfCandidates(
  bytes: Uint8Array,
  budgetBytes: number,
  onProgress: (phase: PdfSpinPhase) => void,
  capBytes = budgetBytes,
  diagnostics?: { reason?: string },
): AsyncIterable<Blob> {
  const original = await loadPdf(bytes);
  const originalGeometry = geometry(original);
  const { count: totalImageCount, bytes: totalImageBytes } = measureImageStreams(original);
  let structuralBytes = bytes.byteLength;
  let lastStats: PassStats | null = null;
  let rejected = false;
  let validated = false;

  for (const pass of [null, ...passes]) {
    onProgress('compressing');
    const doc = pass ? await loadPdf(bytes) : original;
    if (pass) {
      const stats = await compressImages(doc, pass);
      lastStats = stats;
      if (!stats.changed) continue;
    }
    const candidate = await doc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
    if (!pass) structuralBytes = Math.min(bytes.byteLength, candidate.byteLength);
    if (candidate.byteLength >= bytes.byteLength) continue;
    onProgress('checking');
    try {
      if (geometry(await loadPdf(candidate)) !== originalGeometry) {
        rejected = true;
        continue;
      }
    } catch {
      rejected = true;
      continue;
    }
    validated = true;
    yield new Blob([Uint8Array.from(candidate)], { type: 'application/pdf' });
    if (candidate.byteLength <= budgetBytes) return;
  }

  if (rejected && !validated) throw new Error('THE COMPRESSED PDF COULD NOT BE VERIFIED.');
  if (diagnostics) {
    const nonImageBytes = Math.max(0, structuralBytes - totalImageBytes);
    diagnostics.reason = buildMissReason(nonImageBytes, capBytes, totalImageCount, lastStats);
  }
}
