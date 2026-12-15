async function renderSpecimenJpeg(pageNum: 1 | 2): Promise<Uint8Array> {
  const width = 1200;
  const height = 900;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable for sample PDF.');

  // Gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, width, height);
  if (pageNum === 1) {
    grad.addColorStop(0, '#00E5FF');
    grad.addColorStop(0.55, '#FFE600');
    grad.addColorStop(1, '#FF5416');
  } else {
    grad.addColorStop(0, '#111827');
    grad.addColorStop(0.5, '#0F766E');
    grad.addColorStop(1, '#22C55E');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Deterministic textured grain band so JPEG bytes (~250-350 KB) compress cleanly under 0.2 MB
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  let seed = pageNum === 1 ? 1337 : 7331;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const delta = ((seed >>> 24) & 63) - 32;
    data[i] = Math.max(0, Math.min(255, data[i] + delta));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + delta));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + delta));
  }
  ctx.putImageData(imgData, 0, 0);

  // Swiss grid overlay
  ctx.strokeStyle = pageNum === 1 ? 'rgba(17, 17, 17, 0.22)' : 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 3;
  for (let x = 100; x < width; x += 100) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 100; y < height; y += 100) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Bold neo-brutalist card + laundromat drum motif
  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 10;
  ctx.fillRect(140, 140, 920, 620);
  ctx.strokeRect(140, 140, 920, 620);

  ctx.fillStyle = pageNum === 1 ? '#00E5FF' : '#FF5416';
  ctx.beginPath();
  ctx.arc(410, 450, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#111111';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText(pageNum === 1 ? 'CARE POSTER' : 'SPIN CHECK', 620, 390);
  ctx.font = 'bold 34px monospace';
  ctx.fillText(pageNum === 1 ? 'PAGE 01 // STATIC PDF' : 'PAGE 02 // TARGET MB', 620, 455);
  ctx.font = '28px monospace';
  ctx.fillText('KILOWASH // SYS-24H', 620, 520);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode sample PDF image.'))),
      'image/jpeg',
      0.94
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

/** Lazily generates a 2-page static PDF specimen so pdf-lib stays out of the main bundle. */
export async function createSamplePdfFile(): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const [jpg1Bytes, jpg2Bytes] = await Promise.all([
    renderSpecimenJpeg(1),
    renderSpecimenJpeg(2),
  ]);

  const pdfDoc = await PDFDocument.create();
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const bodyFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const jpg1 = await pdfDoc.embedJpg(jpg1Bytes);
  const jpg2 = await pdfDoc.embedJpg(jpg2Bytes);

  const pages: Array<{
    heading: string;
    sub: string;
    body: string;
    image: typeof jpg1;
  }> = [
    {
      heading: 'KILOWASH // SAMPLE PDF SPECIMEN',
      sub: 'PAGE 1 OF 2 — FRONT CARE POSTER',
      body: 'Browser-local PDF Spin compresses embedded raster graphics while keeping selectable text intact.',
      image: jpg1,
    },
    {
      heading: 'KILOWASH // SAMPLE PDF SPECIMEN',
      sub: 'PAGE 2 OF 2 — SPIN COMPRESSION CHECK',
      body: 'Set an MB preset or exact byte cap, run START, then inspect pages and Care Tag at Pickup Counter.',
      image: jpg2,
    },
  ];

  for (const spec of pages) {
    const page = pdfDoc.addPage([612, 792]);
    page.drawText(spec.heading, {
      x: 48,
      y: 730,
      size: 18,
      font: boldFont,
      color: rgb(0.07, 0.07, 0.07),
    });
    page.drawText(spec.sub, {
      x: 48,
      y: 704,
      size: 12,
      font: boldFont,
      color: rgb(0.95, 0.33, 0.09),
    });
    page.drawText(spec.body, {
      x: 48,
      y: 678,
      size: 10.5,
      font: bodyFont,
      color: rgb(0.2, 0.2, 0.2),
    });
    page.drawImage(spec.image, {
      x: 48,
      y: 230,
      width: 516,
      height: 387,
    });
    page.drawText('100% CLIENT-SIDE • ZERO UPLOAD • KILOWASH', {
      x: 48,
      y: 196,
      size: 9.5,
      font: bodyFont,
      color: rgb(0.35, 0.35, 0.35),
    });
  }

  const saved = await pdfDoc.save();
  const copy = new Uint8Array(saved);
  return new File([copy], 'kilowash-sample-brochure.pdf', { type: 'application/pdf' });
}
