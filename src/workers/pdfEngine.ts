import {
  EncryptedPDFError, PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef,
} from 'pdf-lib';
import { PDF_SOURCE_LIMIT, type PdfSpinPhase } from '../types/pdf';
import { openBoundedPdf, PDF_OBJECT_LIMIT, PdfStructureError } from './pdfStructure';

const PAGE_LIMIT = 100;
const PIXELS_PER_IMAGE = 16_000_000;
const PIXELS_PER_PASS = 48_000_000;
const CONTENT_LIMIT = 2 * 1024 * 1024;
const MIN_DPI = 200;
const unsupportedActions = new Set([
  '/GoToR', '/GoToE', '/Launch', '/Thread', '/Sound', '/Movie', '/Hide', '/SubmitForm', '/ResetForm',
  '/ImportData', '/JavaScript', '/SetOCGState', '/Rendition', '/Trans', '/GoTo3DView', '/RichMediaExecute',
]);
const unsupportedAnnotations = new Set(['/FileAttachment', '/Sound', '/RichMedia', '/Movie', '/Screen', '/3D']);
const passes = [
  { quality: 0.94, scale: 1 },
  { quality: 0.90, scale: 0.92 },
  { quality: 0.85, scale: 0.86 },
  { quality: 0.82, scale: 0 },
];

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
  const filter = stream.dict.lookup(name('Filter'));
  if (stream.dict.has(name('DecodeParms')) || data.byteLength > CONTENT_LIMIT) throw new Error('Unsupported content');
  if (!filter) return new TextDecoder('latin1').decode(data);
  if (!(filter instanceof PDFName) || filter.asString() !== '/FlateDecode') throw new Error('Unsupported filter');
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

interface PlacementSize { width: number; height: number }

function findPlacements(source: string, userUnit: number): Map<string, PlacementSize> {
  const tokenPattern = /%[^\r\n]*|\((?:\\[\s\S]|[^()\\])*\)|<[^<>]*>|\/[^\s()[\]<>/%]+|[-+]?(?:\d+(?:\.\d*)?|\.\d+)|[A-Za-z][A-Za-z0-9*]*|[^\s\x00]/g;
  const placements = new Map<string, PlacementSize>();
  const stack: DOMMatrix[] = [];
  let matrix = new DOMMatrix();
  let operands: string[] = [];
  for (const { 0: token } of source.matchAll(tokenPattern)) {
    if (token.startsWith('%')) continue;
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
      const previous = placements.get(resource);
      placements.set(resource, {
        width: Math.max(previous?.width ?? 0, Math.hypot(matrix.a, matrix.b) * userUnit),
        height: Math.max(previous?.height ?? 0, Math.hypot(matrix.c, matrix.d) * userUnit),
      });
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

async function listPlacedImages(doc: PDFDocument): Promise<PlacedImage[]> {
  const placed = new Map<PDFRef, PlacedImage>();
  const unsafe = new Set<PDFRef>();
  const resourceDictionaries = new Set<PDFDict>();
  let complexGraphics = false;
  visitDictionaries(doc, (dict) => {
    complexGraphics ||= dictName(dict, 'Subtype') === '/Form' || dict.has(name('PatternType'));
  });
  if (complexGraphics) return [];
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
      for (const [key, bounds] of findPlacements(source, unit)) {
        const ref = resources.get(name(key.slice(1)));
        if (!(ref instanceof PDFRef)) continue;
        const previous = placed.get(ref);
        placed.set(ref, {
          ref,
          width: Math.max(previous?.width ?? 0, bounds.width),
          height: Math.max(previous?.height ?? 0, bounds.height),
        });
      }
    } catch {
      for (const ref of resources.values()) if (ref instanceof PDFRef) unsafe.add(ref);
    }
  }
  visitDictionaries(doc, (dict) => {
    if (resourceDictionaries.has(dict)) return;
    for (const value of dict.values()) if (value instanceof PDFRef && placed.has(value)) unsafe.add(value);
  });
  return [...placed.values()].filter(({ ref }) => !unsafe.has(ref));
}

async function compressImages(doc: PDFDocument, pass: (typeof passes)[number]): Promise<boolean> {
  let decoded = 0;
  let changed = false;
  for (const { ref, width: pointsWidth, height: pointsHeight } of await listPlacedImages(doc)) {
    const stream = doc.context.lookup(ref);
    if (!(stream instanceof PDFRawStream) || dictName(stream.dict, 'Subtype') !== '/Image'
      || dictName(stream.dict, 'Filter') !== '/DCTDecode' || dictName(stream.dict, 'ColorSpace') !== '/DeviceRGB'
      || dictNumber(stream.dict, 'BitsPerComponent') !== 8
      || ['Decode', 'DecodeParms', 'Mask', 'SMask', 'ImageMask', 'Alternates', 'SMaskInData'].some((key) => stream.dict.has(name(key)))) continue;
    const width = dictNumber(stream.dict, 'Width') ?? 0;
    const height = dictNumber(stream.dict, 'Height') ?? 0;
    const pixels = width * height;
    const floor = Math.max(pointsWidth * MIN_DPI / (72 * width), pointsHeight * MIN_DPI / (72 * height));
    if (!Number.isSafeInteger(pixels) || pixels <= 0 || pixels > PIXELS_PER_IMAGE || !Number.isFinite(floor) || floor <= 0 || floor > 1) continue;
    const jpeg = stream.getContents();
    if (!jpegMatchesDimensions(jpeg, width, height)) continue;
    if (decoded + pixels > PIXELS_PER_PASS) break;
    decoded += pixels;
    const scale = Math.max(floor, pass.scale);
    try {
      const bitmap = await createImageBitmap(new Blob([Uint8Array.from(jpeg)], { type: 'image/jpeg' }), { imageOrientation: 'none' });
      try {
        if (bitmap.width !== width || bitmap.height !== height) continue;
        const canvas = new OffscreenCanvas(Math.ceil(width * scale), Math.ceil(height * scale));
        const context = canvas.getContext('2d', { alpha: false });
        if (!context) throw new Error('Could not create image canvas');
        context.imageSmoothingQuality = 'high';
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const encoded = await canvas.convertToBlob({ type: 'image/jpeg', quality: pass.quality });
        if (encoded.type !== 'image/jpeg' || encoded.size >= jpeg.byteLength) continue;
        const attributes = stream.dict.clone();
        attributes.set(name('Width'), PDFNumber.of(canvas.width));
        attributes.set(name('Height'), PDFNumber.of(canvas.height));
        doc.context.assign(ref, PDFRawStream.of(attributes, new Uint8Array(await encoded.arrayBuffer())));
        changed = true;
      } finally {
        bitmap.close();
      }
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== 'InvalidStateError') throw error;
    }
  }
  return changed;
}

function geometry(doc: PDFDocument): string {
  return JSON.stringify(doc.getPages().map((page) => [page.getMediaBox(), page.getCropBox(), page.getRotation().angle]));
}

export async function* validatedPdfCandidates(
  bytes: Uint8Array,
  budgetBytes: number,
  onProgress: (phase: PdfSpinPhase) => void,
): AsyncIterable<Blob> {
  const original = await loadPdf(bytes);
  const originalGeometry = geometry(original);
  let rejected = false;
  let validated = false;
  for (const pass of [null, ...passes]) {
    onProgress('compressing');
    const doc = pass ? await loadPdf(bytes) : original;
    if (pass && !(await compressImages(doc, pass))) continue;
    const candidate = await doc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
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
}
