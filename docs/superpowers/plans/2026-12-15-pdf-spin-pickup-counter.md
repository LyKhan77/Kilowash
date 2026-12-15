# PDF Spin and Pickup Counter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** Compress one static PDF in the browser and deliver the result in the laundromat's Pickup Counter.

**Architecture** Keep PDF work in a dedicated, lazy-loaded worker. Give PDF loads and receipts a separate path in `App.tsx` so PDF cancellation and retry follow their own lifecycle. The Pickup Counter reads one completed receipt for its Care Tag, preview, and download.

**Tech Stack** React, TypeScript, Vite module workers, Canvas/OffscreenCanvas, and Playwright. Task 1 qualifies the PDF writer and canvas preview renderer before adding a production dependency.

**Spec** [Approved PDF Spin and Pickup Counter design](../specs/2026-12-15-pdf-spin-pickup-counter-design.md), finalized in commit `e1903f8`.

## Global Constraints

- File bytes, names, and rendered pages stay in the browser tab. Bundle required worker and renderer assets with the app and allow local operation without third-party requests.
- Accept one unencrypted, unsigned static PDF. Accept scanned and flattened forms. Reject fillable forms, including files already below the target. Preserve the supported document features listed in the spec.
- Keep integer `capBytes` as the target. Use `floor(capBytes × 0.98)` internally and the exact cap for status and stopping. Preserve readability and report a miss when needed.
- Use the existing Spin cycle and `#FF5416` accent. Place controls in the existing fixtures. Apply the Day/Night tokens and use English UI copy.
- PDF v1 includes one output preview with page navigation and zoom. Batch PDF, OCR generation, page editing, original/output comparison, full-page rasterization, and aggressive retry are outside the approved feature.

## Review Focus

1. `2000000` bytes must survive repeated unit changes and Start, even when MB display rounds. Tasks 2 and 4 cover conversion and UI behavior.
2. A PDF with an empty MIME type or renamed extension must reach the correct parser. A mixed drop must leave the current load and result intact. Task 4 covers both entry paths.
3. A shared image drawn at different scales can lose detail on one page. Task 1 checks the images a candidate may safely rewrite and Task 3 verifies the skip rule.
4. A cancelled job or rejected intake must leave the prior download intact. Task 4 covers stale completion, rerun failure, and replacement.
5. Preview can fail or resolve after a newer page request. Task 5 checks that the newer page wins and that a render failure leaves the receipt's download available.

## File Map

| Path | Responsibility |
| --- | --- |
| `tests/fixtures/pdf/` | Frozen synthetic and digital release inputs, small rejection fixtures, browser probe fixture, and a README recording expected content and engine evidence. |
| `tests/pdf-probe.config.ts`, `tests/pdf-engine.gate.ts` | Development-browser harness for engine qualification and real-worker verification. Keep this probe outside the production entry and default smoke selection. |
| `src/types/pdf.ts` | PDF load, byte-based result and receipt, worker progress, and intake errors. Extend `RoomScene` in `src/types/laundry.ts` with `pickup`. |
| `src/services/pdfSpinPolicy.ts`, `tests/pdf-spin-policy.spec.ts` | Pure unit conversion, budget, candidate selection, and output status, with deterministic tests. |
| `src/workers/pdfWorker.ts`, `src/workers/pdfEngine.ts`, `src/services/pdfWorkerClient.ts` | Worker dispatch, qualified PDF engine adapter, and per-operation worker lifetime and transfer. |
| `src/App.tsx`, `src/components/RoomFixtures.tsx`, `src/components/LaundryMachine.tsx` | Select or drop, lock Spin, route results, run and cancel jobs, and keep the previous PDF receipt for the current load. |
| `src/components/PdfTargetField.tsx`, `src/components/PdfPickupCounter.tsx`, `src/components/PdfPagePreview.tsx`, `src/index.css` | Exact target editor, Pickup Counter and Care Tag, passive page preview, and responsive theme styling. |
| `tests/pdf-spin.spec.ts` | Built-bundle intake, exact cap, result lifecycle, preview, download, and room regression coverage. |

### Task 1. Qualify an engine in a browser worker

**Files** Create `tests/fixtures/pdf/README.md`, `tests/fixtures/pdf/scan.pdf`, `tests/fixtures/pdf/digital.pdf`, `tests/fixtures/pdf/probe.html`, `tests/fixtures/pdf/probe.ts`, `tests/pdf-engine.gate.ts`, and `tests/pdf-probe.config.ts`. Add the small input and rejection fixtures used by later tasks in the same directory. Update `package.json` and `package-lock.json` with the dependencies that pass the checks.

**Interfaces** Produces two frozen release fixtures, a documented quality floor and tested resource limits, and a worker-compatible PDF writer/renderer decision. Use `scan.pdf` and `digital.pdf` by those names in all later tests.

- [ ] **Freeze the fixtures and quality floor before comparing engines.** Author the PDFs independently of the compression path and use synthetic content only. Record input hashes, page geometry and rotation, expected text including an OCR-like searchable layer, one link destination, one bookmark, and the visual crops and zoom. Use a scan of approximately 4–8 MB with small text, thin lines, and visible scan artifacts. The digital fixture must include an eligible raster image, selectable text, and mixed page layout. Use 200 effective PPI and JPEG quality 0.82 on the browser encoder as initial conservative floors to validate on the fixtures. Set the rule once from readability checks before comparing candidates. Keep images already below the floor unchanged. Allow lossy rewriting of an image used at more than one scale only when all placements satisfy the floor. Skip streams when placement, filters, color, masks, or rendering semantics cannot be determined safely.
- [ ] **Write the capability tests.** `scan fits 2000000 bytes and reopens` asserts the cap, page geometry, and documented visual review points. `digital image rewrite preserves document structure` asserts a real image stream change plus the documented geometry, text, link, and bookmark. `unsafe image usage is preserved` compares the relevant shared or unsupported image stream before and after. `passive preview uses local assets` renders an output page with third-party requests blocked. The first run without a candidate adapter should fail at the relevant capability.
- [ ] **Run the smallest browser probe.** Configure `tests/pdf-probe.config.ts` to match `pdf-engine.gate.ts` and use a Vite server on port 5156 with `reuseExistingServer: false`. Use temporary dependency trials and pin only verified packages. Start with `pdf-lib` for in-place indirect image stream replacement and PDF.js for canvas rendering. Verify the **full** output with an independent reader, including page dimensions, rotation, searchable text, links, bookmark, and visual crops. For `pdf-lib`, check whether the raw stream replacement keeps the original reference and compatible dictionary entries. Verify encrypted and signed classification before trying to write. A fallback writer must pass the same tests with the same floor. Plain qpdf recompression is an optional comparison and the docs state that it does not resample images. [pdf-lib PDFContext source](https://github.com/Hopding/pdf-lib/blob/master/src/core/PDFContext.ts), [PDF.js browser examples](https://mozilla.github.io/pdf.js/examples/), [qpdf size optimization](https://qpdf.readthedocs.io/en/stable/cli.html#optimizing-file-size)
- [ ] **Record runtime limits and the dependency decision.** Start evaluation with a 50 MiB source limit, 100 pages, a 16-megapixel limit per image, 48 megapixels of aggregate decoding per image pass, at most four image passes after structural optimization, and deadlines of 15 seconds for inspection and 90 seconds for Spin. Check declared dimensions before allocating image buffers and cap traversal of nested resources. Record the limits confirmed on Chrome and a second supported browser, observed decode memory or a reproducible bound, pinned versions, licenses, and worker bundle assets. If both required fixtures cannot pass within the quality floor and browser constraints, record the failing evidence and stop the dependent implementation tasks for a scope decision.
- [ ] **Verify and commit the qualifying setup.** Run `rtk npx playwright test --config tests/pdf-probe.config.ts`. Expect the four capability tests to pass and a completed visual crop review before pinning the dependency. Commit the fixtures, probe, evidence, and selected dependencies as one task.

### Task 2. Implement the byte target and result policy

**Files** Create `src/types/pdf.ts`, `src/services/pdfSpinPolicy.ts`, and `tests/pdf-spin-policy.spec.ts`.

**Interfaces** Define `LoadedPdf` with `file: File` and `pageCount: number`; `PdfSpinStatus` as `already-under-target | target-met | target-not-met | no-size-reduction`; `PdfSpinResult` with `status`, `capBytes`, `originalBytes`, `finalBytes`, and `output: Blob`; and `PdfReceipt` as `PdfSpinResult` plus `pageCount`, `fileName`, and `downloadName`. Expose `parsePdfCap(value: string, unit: 'MB' | 'BYTES'): number | null`, `pdfEncodingBudget(capBytes: number): number`, and `selectPdfSpinResult(original: Blob, capBytes: number, validatedCandidates: AsyncIterable<Blob>): Promise<PdfSpinResult>` from `pdfSpinPolicy.ts`. Candidate iteration is ordered from least to most aggressive.

- [ ] **Write the failing policy tests.** `uses the exact cap and internal headroom` asserts `parsePdfCap('2.00', 'MB') === 2097152`, `parsePdfCap('2000000', 'BYTES') === 2000000`, and `pdfEncodingBudget(2000000) === 1960000`. Reject blank, fractional bytes, exponent syntax, non-finite, and out-of-range values. `stops at the first result inside the visible cap` asserts that a 2,000,000-byte candidate is accepted without requesting an additional candidate and that a 2,000,001-byte candidate misses. `keeps the best usable result` covers a bounded miss, exact original passthrough, and a larger or same-size candidate producing `no-size-reduction`.
- [ ] **Run the policy test.** Run `rtk npx playwright test tests/pdf-spin-policy.spec.ts`. Expect red tests before the policy module and exports exist.
- [ ] **Implement the policy.** Keep the existing fixture range of `0.05` to `50` MB and its exact byte equivalents. Use a strict integer input for byte mode. When the original fits, avoid consuming the candidate iterator. Otherwise, take the first validated candidate at or below `capBytes`. If the iterator finishes first, return the smallest validated candidate that is smaller than the original, or the original unchanged. Propagate an operation failure so the UI can retain its previous receipt.
- [ ] **Verify and commit.** Rerun `rtk npx playwright test tests/pdf-spin-policy.spec.ts` and expect all policy cases to pass. Commit the types, policy, and tests.

### Task 3. Ship the dedicated worker and client

**Files** Create `src/workers/pdfWorker.ts`, `src/workers/pdfEngine.ts`, and `src/services/pdfWorkerClient.ts`. Extend `src/types/pdf.ts` and `tests/pdf-engine.gate.ts`, and reuse the probe entry.

**Interfaces** Export `inspectPdf(file: File, signal: AbortSignal): Promise<LoadedPdf>` and `spinPdf(load: LoadedPdf, capBytes: number, signal: AbortSignal, onProgress: (phase: PdfSpinPhase) => void): Promise<PdfSpinResult>` from `pdfWorkerClient.ts`. Define `PdfSpinPhase` as `compressing | checking`. Worker requests carry `kind: 'inspect' | 'spin'`, transferable input bytes, and the cap for Spin. Responses carry inspection data, phase, terminal result, or a typed error. `pdfEngine.ts` owns `inspectPdfBytes(bytes: Uint8Array): Promise<{ pageCount: number }>` and `validatedPdfCandidates(bytes: Uint8Array, budgetBytes: number, onProgress: (phase: PdfSpinPhase) => void): AsyncIterable<Blob>`.

- [ ] **Add real-worker tests to the probe.** `PDF worker classifies rejected intake` covers malformed, encrypted, signed, fillable below the cap, unsupported interactive, and size/page limits. `PDF worker skips unsafe image streams` asserts shared images at unsafe scales and unfamiliar formats remain intact. `PDF worker validates rejects and supports cancellation` exercises a rejected output candidate, later valid candidate, abort during work, a hard deadline, and a clean subsequent job. Use an injected shorter deadline in the probe for the deadline test. `PDF worker preserves the input on a legitimate miss` covers a safe bounded miss and a file with no eligible smaller output.
- [ ] **Run the worker tests before implementing the client.** Run `rtk npx playwright test --config tests/pdf-probe.config.ts -g 'PDF worker'`. Expect the new cases to fail without the production worker entry and client.
- [ ] **Implement intake and compression in `pdfEngine.ts`.** Reject unsupported inputs before the already-under-target shortcut. Inspect actual parsed structure for signatures and forms, validate page geometry, and apply the limits and allowed image subset recorded in Task 1. Start each candidate from the source bytes. Try structural optimization first and then a bounded, least-to-most-aggressive image sequence within the documented floor. Reopen each candidate and check page count and geometry before yielding. A malformed candidate cannot become downloadable. Report a processing error if the job fails, while a completed search with no size gain returns the original.
- [ ] **Implement the worker and client.** Instantiate the Vite module worker from the PDF client so the media worker remains independent. Read or transfer bytes only after the source size check. Use a single-use worker per operation, release it on terminal response, abort, or deadline, and reject a cancelled operation with `AbortError`. Keep original bytes available through `File` and never transfer an app-owned buffer the caller still needs. Send progress only on actual compression and candidate checking. Bind the PDFs and worker artifacts to same-origin assets.
- [ ] **Verify and commit.** Run `rtk npx playwright test --config tests/pdf-probe.config.ts` and `rtk npm run build`. Expect the probe, real-worker cases, and TypeScript build to pass. Commit the worker, client, and tests.

### Task 4. Wire PDF intake, exact target, Spin, and receipt lifecycle

**Files** Modify `src/App.tsx`, `src/types/laundry.ts`, `src/components/RoomFixtures.tsx`, and `src/components/LaundryMachine.tsx`. Create `src/components/PdfTargetField.tsx`, `src/components/PdfPickupCounter.tsx`, and `tests/pdf-spin.spec.ts`.

**Interfaces** Consume `LoadedPdf`, `PdfReceipt`, `parsePdfCap`, `inspectPdf`, and `spinPdf`. Add `pickup` to `RoomScene`. `PdfTargetField` takes the canonical cap, preset values, a validity/change callback, and disabled state. `PdfPickupCounter` takes `{ receipt: PdfReceipt; onBackToWasher: () => void }`. `App` owns the accepted PDF, run identity and abort controller, attempt status, and last completed receipt.

- [ ] **Write failing built-bundle tests.** `PDF accepts a MIME-less file and preserves the load on a mixed drop` exercises picker and drum drop. Include a valid PDF under a generic filename and a PDF MIME/extension with invalid contents. `PDF keeps byte cap when swapping units` asserts `2,000,000 bytes` after toggling `MB` and `BYTES`, invalid input disables `START`, the `2.00 MB` preset changes the cap to `2,097,152 bytes`, and the actual receipt reflects the Start snapshot. `PDF keeps the earlier receipt after a cancelled or failed rerun` asserts that a completed 2 MB result is still accessible with the same bytes and cap after a cancelled or failed 1 MB attempt. Also assert successful retry replacement, rejected intake preservation, and accepted replacement clearing the earlier receipt. Use a controllable worker double in this lifecycle test to force pending, failed, and stale messages deterministically. Keep the real engine in the intake-to-download test.
- [ ] **Run the new cases.** Run `rtk npx playwright test tests/pdf-spin.spec.ts`. Expect red tests because the PDF load, target, and Pickup Counter are absent.
- [ ] **Integrate intake and target.** Classify PDF candidates before the existing image batch filter using MIME/extension and a bounded PDF header probe. Confirm candidates through the worker parser. Commit a load only after successful inspection of the current request. Permit one PDF and report `LOAD ONE PDF AT A TIME` while keeping any valid load. Add `application/pdf,.pdf` to the basket accept list. Put the exact cap field in `WallDispenserRackFixture` with the existing presets. Changing display units cannot re-parse the rounded MB label. Snapshot the last valid cap on `START` and guard synchronous double Starts while inspection or processing is active.
- [ ] **Integrate cycle state and receipt routing.** Show PDF filename, pages, and size in the basket, lock the machine to Spin, and hide media-only controls. Route `COMPRESSING PDF`, `CHECKING RESULT`, and `SPIN COMPLETE` through the machine and existing sound cues. Own `CANCEL` in the PDF branch. Cancel or invalidate earlier work on reset, replacement, and unmount. Publish completed results only for the active load and run. Keep attempt errors at the washer and successful results at the Pickup Counter. Leave the same-load previous receipt available after a cancelled or rejected run. Preserve existing image/video/batch intake and Drying Line navigation.
- [ ] **Implement the counter's receipt and download.** Show name, pages, original and final byte sizes, percentage saved, captured cap, and the approved status labels. Use exact bytes when rounding obscures a miss. Use `<original-stem>-kilowash.pdf` only for compressed output. The unchanged result downloads under the original name via `DOWNLOAD ORIGINAL`. Generate download URLs from `receipt.output` and revoke them when released. Make the previous result reachable from `BACK TO WASHER` until a valid new load is accepted or the current load is reset.
- [ ] **Verify and commit.** Run `rtk npx playwright test tests/pdf-spin.spec.ts` and `rtk npm run build`. Expect the new intake, cap, receipt, and cancellation cases to pass with a local PDF worker chunk in `dist/`. Commit the complete PDF Spin and download flow.

### Task 5. Complete passive preview and release verification

**Files** Create `src/components/PdfPagePreview.tsx`. Update `src/components/PdfPickupCounter.tsx`, `src/index.css`, `tests/pdf-spin.spec.ts`, and the fixture evidence in `tests/fixtures/pdf/README.md`.

**Interfaces** `PdfPagePreview` takes `{ output: Blob; pageCount: number; onClose: () => void }` from the current receipt. The counter uses the same `receipt.output` for its thumbnail, opened preview, and download. Render a single page at a time using the qualified PDF renderer.

- [ ] **Add failing release UI tests.** `PDF result opens at Pickup Counter and downloads the receipt bytes` runs the scan fixture, verifies `TARGET MET` at 2,000,000 bytes, and checks the `%PDF-` prefix, exact downloaded length, and an independently reopened output. Rerun at the 0.05 MB preset (52,428 bytes) and assert `TARGET NOT MET` with a valid downloadable output. Also verify `DOWNLOAD ORIGINAL` preserves the original filename and bytes for a supported file already under the cap. `PDF preview is passive and survives a rendering error` asserts page navigation, zoom, rapid requests keeping the latest page, and that blocking preview assets leaves the receipt download usable. Block external requests during PDF intake, Spin, and preview. `PDF pickup is accessible and media still dries` covers completion focus, focus return after closing Preview, reduced motion, and one image load reaching the Drying Line.
- [ ] **Run the new UI checks before adding preview.** Run `rtk npx playwright test tests/pdf-spin.spec.ts -g 'PDF preview|PDF pickup|PDF result'`. Expect the preview and final UI checks to fail until the renderer and focus behavior are present.
- [ ] **Implement the passive preview.** Load only the receipt's bytes through the qualified renderer, keep module/worker/font/support assets bundled, and render to a bounded canvas without a generic viewer, document actions, clickable annotations, or document-linked fetches. Cancel previous renders on page changes and release loading/render tasks on close, receipt replacement, and unmount. Restore focus to `PREVIEW PDF` on close. Keep a plain download available on rendering error. Match the folder and Care Tag fixture to the room in both shifts. Stack them on narrow screens and skip camera movement for reduced-motion users.
- [ ] **Run the release checks.** Run `rtk npx playwright test --config tests/pdf-probe.config.ts`, `rtk npm run build`, and `rtk npm run smoke`. Expect both required fixture checks and the full smoke suite to pass. Review the fixed scan crops at the recorded zoom. In a real browser, check the washer and Pickup Counter in both shifts, a narrow viewport, keyboard focus, and reduced motion. Confirm an image still reaches the Drying Line and record the checks in the fixture README before committing.

## Spec Coverage

| Approved requirement | Implementation task |
| --- | --- |
| Supported inputs, document structure, readability, and qualifying fixtures | 1, 3 |
| Exact cap, 98% internal budget, safe best result, and honest status | 2, 3, 4 |
| Spin-only machine, existing fixtures, cancel/retry and previous result | 4 |
| Pickup Counter, output preview, receipt and download identity, accessibility | 4, 5 |
| Browser-only processing, worker bounds, and shipped-bundle checks | 1, 3, 5 |
