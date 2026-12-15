import { PDFArray, PDFDocument, PDFName, PDFNumber, PDFParser, PDFRawStream, type PDFContext, type PDFRef } from 'pdf-lib';

export const PDF_OBJECT_LIMIT = 40_000;
const STREAM_LIMIT = 2 * 1024 * 1024;
const TOTAL_STREAM_LIMIT = 8 * 1024 * 1024;

export class PdfStructureError extends Error {
  constructor(message = 'PDF EXCEEDS THE DOCUMENT COMPLEXITY LIMIT.') { super(message); }
}

function boundedInteger(value: unknown): number {
  const number = value instanceof PDFNumber ? value.asNumber() : NaN;
  if (!Number.isSafeInteger(number) || number < 0 || number > PDF_OBJECT_LIMIT) throw new PdfStructureError();
  return number;
}

async function measureStream(stream: PDFRawStream, remaining: number): Promise<number> {
  const max = Math.min(remaining, STREAM_LIMIT);
  const data = stream.getContents();
  const filter = stream.dict.lookup(PDFName.of('Filter'));
  if (!filter) {
    if (data.byteLength > max) throw new PdfStructureError();
    return data.byteLength;
  }
  const active = filter instanceof PDFArray && filter.size() === 1 ? filter.lookup(0) : filter;
  if (!(active instanceof PDFName) || active.asString() !== '/FlateDecode') {
    throw new PdfStructureError('PDF USES AN UNSUPPORTED STRUCTURAL STREAM.');
  }
  const reader = new Blob([Uint8Array.from(data)]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return total;
      total += value.byteLength;
      if (total > max) throw new PdfStructureError();
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

function checkXref(stream: PDFRawStream): void {
  const size = boundedInteger(stream.dict.lookup(PDFName.of('Size')));
  const index = stream.dict.lookup(PDFName.of('Index'));
  if (index instanceof PDFArray) {
    if (index.size() % 2 !== 0 || index.size() > PDF_OBJECT_LIMIT) throw new PdfStructureError();
    let count = 0;
    for (let offset = 0; offset < index.size(); offset += 2) {
      const start = boundedInteger(index.lookup(offset));
      const length = boundedInteger(index.lookup(offset + 1));
      count += length;
      if (start + length > size || count > size) throw new PdfStructureError();
    }
  }
}

export async function openBoundedPdf(bytes: Uint8Array): Promise<PDFDocument> {
  const parser = PDFParser.forBytesWithOptions(bytes, Infinity, true, false);
  // pdf-lib 1.17.1 expands object and xref streams inside this parser method.
  const internals = parser as unknown as {
    bytes: { offset: () => number; moveTo: (offset: number) => void };
    parseIndirectObjectHeader: () => PDFRef;
    parseIndirectObject: () => Promise<PDFRef>;
  };
  const parseIndirectObject = internals.parseIndirectObject.bind(parser);
  let objects = 0;
  let remaining = TOTAL_STREAM_LIMIT;
  let failure: PdfStructureError | undefined;
  internals.parseIndirectObject = async () => {
    const offset = internals.bytes.offset();
    try {
      if (++objects > PDF_OBJECT_LIMIT) throw new PdfStructureError();
      internals.parseIndirectObjectHeader();
      const object = parser.parseObject();
      if (object instanceof PDFRawStream) {
        const type = object.dict.lookup(PDFName.of('Type'));
        if (type === PDFName.of('ObjStm') || type === PDFName.of('XRef')) {
          if (type === PDFName.of('ObjStm')) {
            objects += boundedInteger(object.dict.lookup(PDFName.of('N')));
            boundedInteger(object.dict.lookup(PDFName.of('First')));
            if (objects > PDF_OBJECT_LIMIT) throw new PdfStructureError();
          } else {
            checkXref(object);
          }
          remaining -= await measureStream(object, remaining);
        }
      }
    } catch (error) {
      if (error instanceof PdfStructureError) failure = error;
      throw error;
    } finally {
      internals.bytes.moveTo(offset);
    }
    return parseIndirectObject();
  };

  try {
    const context = await parser.parseDocument();
    // The pinned writer's constructor accepts the already checked parser context.
    const ParsedDocument = PDFDocument as unknown as new (context: PDFContext, ignoreEncryption: boolean, updateMetadata: boolean) => PDFDocument;
    return new ParsedDocument(context, false, false);
  } catch (error) {
    throw failure ?? error;
  }
}
