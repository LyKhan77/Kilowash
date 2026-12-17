# PDF release fixtures

The fixtures contain synthetic content. They were authored independently of the runtime writer with Pillow and PyMuPDF. The image-bearing inputs use DeviceRGB JPEG XObjects. The shared-image case draws the same image on a larger second page so it falls below the allowed placement resolution there.

| File | Checks |
| --- | --- |
| `scan.pdf` | Four 612 × 792 point pages, 6,612,948 input bytes, and a 2,000,000-byte cap. Review the text and fine-line grid on page 1 and the serial at the bottom at the same zoom before and after Spin. |
| `digital.pdf` | A rewritten image, selectable proposal text, an existing searchable layer, one URL, two bookmarks, and a rotated second page with different dimensions. |
| `shared-image.pdf` | An image placed at two page sizes (250 PPI and 153 PPI) compresses safely within the 72 PPI readability floor while preserving page geometry. |
| `small.pdf` | A small original that can pass through without image recompression. |
| `fillable.pdf`, `encrypted.pdf` | Intake rejects fillable and encrypted documents. |

The writer uses pdf-lib 1.17.1 (MIT) and the renderer uses PDF.js 6.5.438 (Apache-2.0). The worker compresses eligible 8-bit `/DCTDecode`, `/FlateDecode` (including PNG Predictor `DecodeParms` 10–15), and uncompressed raster streams (`/DeviceRGB`, `/DeviceGray`, and 1/3-channel `/ICCBased`), strips opaque `SMask` streams, downsamples transparent `SMask` streams when resized, and recursively traverses Form XObjects that declare `/Resources` while keeping unsupported or unsafe streams intact. It uses a 5-tier progressive ladder down to a 72 effective PPI readability floor (minimum JPEG quality 0.45), processing up to 36 million pixels per image and 300 million pixels per pass. It checks object and xref streams against a 2 MiB individual and 8 MiB aggregate decoded budget before handing them to the writer's stream parsers.

### Frozen input hashes

- `scan.pdf` `0983fce11cbfb0273a8e39d93119ad5b006b4b6e3134137a61902c47df5d19d0`
- `digital.pdf` `ef2b1ff0dde6a89d3da7d90fe75e16895548d9f0058cf2aeca40247635bdb6a5`

Run the browser capability suite with `rtk npx playwright test --config tests/pdf-probe.config.ts`. It covers the exact scan target, worker cancellation, input classification, parser limits, static annotation rendering, and passive rendering with external requests blocked in Chromium and Edge.

The built-bundle visual run downloaded a 1,532,533-byte scan result. An independent renderer reopened it at the original page geometry. At 3× zoom, the selected bottom-row serial, small text, and fine lines on page 1 remained readable. The browser visual pass exercised the washer, Pickup Counter, and existing Drying Line in both shifts.
