# PDF release fixtures

The fixtures contain synthetic content. They were authored independently of the runtime writer with Pillow and PyMuPDF. The image-bearing inputs use DeviceRGB JPEG XObjects. The shared-image case draws the same image on a larger second page so it falls below the allowed placement resolution there.

| File | Checks |
| --- | --- |
| `scan.pdf` | Four 612 × 792 point pages, 6,612,948 input bytes, and a 2,000,000-byte cap. Review the text and fine-line grid on page 1 and the serial at the bottom at the same zoom before and after Spin. |
| `digital.pdf` | A rewritten image, selectable proposal text, an existing searchable layer, one URL, two bookmarks, and a rotated second page with different dimensions. |
| `shared-image.pdf` | An image used at inconsistent placement resolutions stays intact. |
| `small.pdf` | A small original that can pass through without image recompression. |
| `fillable.pdf`, `encrypted.pdf` | Intake rejects fillable and encrypted documents. |

The writer uses pdf-lib 1.17.1 (MIT) and the renderer uses PDF.js 6.5.438 (Apache-2.0). The first release uses eligible DeviceRGB JPEG streams with inspectable page placement. Unsupported streams remain intact. The quality floor is 200 effective PPI with a minimum browser JPEG quality of 0.82. Workers enforce the limits defined in `src/workers/pdfEngine.ts` and `src/services/pdfWorkerClient.ts`. The image loop checks JPEG header dimensions before decoding and processes one image at a time. It caps aggregate decoded pixels per pass at 48 million.

Run the browser capability suite with `rtk npx playwright test --config tests/pdf-probe.config.ts`. Chromium and Edge passed the five cases each, including the exact scan target and passive rendering with external requests blocked.
