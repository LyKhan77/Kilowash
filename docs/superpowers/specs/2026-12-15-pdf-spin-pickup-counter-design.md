# KILOWASH // PDF Spin and Pickup Counter

**Date** 2026-12-15

**Status** Draft for review

## Goal

Help users shrink a PDF for an upload limit while keeping it readable and usable as a PDF. Support common scan-heavy documents and static digital documents such as résumés and proposals. The file stays in the browser throughout the cycle. Reaching the target depends on how much of the file can be compressed within the quality limits.

PDF uses the existing Spin cycle. The washer completes the run and hands the document off to a pickup fixture in the same room. The Care Tag carries the result from the machine to the counter.

## Approaches considered

| Decision | Selected approach | Alternative and trade-off |
| --- | --- | --- |
| Where the document lands | **Pickup Counter.** A short counter in the laundromat has space for a document folder, page preview, and Care Tag. The room shifts its focus there after Spin. | A **Pickup Slot** in the machine is compact and fits a download-only flow. Previewing multiple pages would need another surface. |
| How hard to pursue the target | **Preserve readability and document structure.** Compress eligible images within a quality floor and report a missed target when needed. | An aggressive **Spin Again** could help with hard upload limits. That mode would require its own quality trade-offs and before/after checks. Defer it. |

## Washer and intake

1. The Laundry Basket picker and existing drop targets accept one PDF per load. Inspect actual file contents with the PDF parser. Use the MIME type and filename as intake hints. A mixed or multi-PDF selection shows `LOAD ONE PDF AT A TIME` without clearing the current valid load.
2. The basket shows the filename, page count, and original size. The dial points to `SPIN` and stays there while a PDF is loaded. The Target MB control stays in its existing room fixture with the current presets and limits. Show the selected cap in bytes next to the control so users can compare it with a portal's upload limit. PDF is the fixed output format. Image crop, video trim, and other cycle controls are hidden for the PDF load.
3. `START` latches the machine. Use Spin orange (`#FF5416`) and show real work through `COMPRESSING PDF` and `CHECKING RESULT`. Keep the existing completion cue and respect mute. Start stays disabled during inspection and processing. Cancel and processing errors return control to the washer with the original load available.
4. When a usable result is ready, the washer shows `SPIN COMPLETE` and the room moves focus to the Pickup Counter. The washer remains the place to load another file or adjust the target.

## Pickup Counter

```text
SPIN COMPLETE → PICKUP COUNTER

┌───────────────────────┐  CARE TAG
│ application.pdf      │  6 pages
│ First-page preview    │  4.80 MB → 1.86 MB
└───────────────────────┘  61% smaller · Target 2.00 MB
                           TARGET MET

[PREVIEW PDF]  [DOWNLOAD PDF]  [BACK TO WASHER]
```

The result is a paper folder resting on a short counter with a clipped Care Tag. Use existing Day and Night Shift tokens, ink borders, and hard shadows. Keep the counter on the same room set. On narrow screens, stack the folder above the Care Tag and keep Download visible without opening the preview. Keep the paper visually distinct from the room and use adaptive text on the fixture.

`PREVIEW PDF` opens the folder to the output PDF. Render one page at a time with a page count and previous/next controls. Allow zoom to inspect small text. The preview and download read the same result. A page-rendering error leaves a validated download available. Announce completion and target status, put keyboard focus on the Pickup Counter when it opens, and restore focus to `PREVIEW PDF` when the preview closes. Reduced motion switches to the counter without a camera animation.

The Care Tag shows the filename, page count, original and final sizes, percentage saved, and requested target. If rounding could make a miss look equal to the cap, show enough precision to make the difference clear. Use `DOWNLOAD PDF` for a compressed result named `<original-stem>-kilowash.pdf`. For an unchanged result, use `DOWNLOAD ORIGINAL` and retain the input name.

## Compression and result rules

- Accept ordinary unencrypted, unsigned static PDFs in v1. Reject invalid, encrypted, digitally signed, or unsupported interactive PDFs with a specific message. Preserve page count, order, dimensions, rotation, selectable text including existing OCR layers, vectors, links, and bookmarks for supported input. Compress eligible embedded raster images in place and preserve page structure. Limit v1 to image streams the chosen engine can rewrite while preserving placement, color, and appearance. Leave unsupported streams intact.
- Try structure-preserving optimization first and then a bounded sequence of image compression candidates when useful. Each increasingly aggressive candidate starts from the original PDF. Stop at the first validated candidate within the selected cap. Keep the smallest validated result within the quality floor if attempts run out. If the original is smaller than or equal in size to every candidate, keep it.
- At runtime, restrict changes to supported image streams, enforce the configured limits on downsampling and recompression, and require the candidate to reopen with the expected page count and geometry. Keep existing low-resolution scan content when a further reduction would break those limits. Before shipping, calibrate the limits using representative pages with small text, thin lines, fine details, and scan artifacts. Verify visual readability and text, link, and bookmark preservation on those fixtures.
- Use `floor(targetMB × 1024 × 1024 × 0.98)` as the internal encoding budget and `floor(targetMB × 1024 × 1024)` as the selected cap. Use the result's exact byte length for the stop condition and Care Tag status. An original that fits the cap skips recompression. A validated candidate between the internal budget and the selected cap ends the run without a more aggressive pass. `TARGET MET` applies to the byte cap shown in KILOWASH. For example, selecting 2.00 MB sets a cap of 2,097,152 bytes.

| Result | Care Tag and action |
| --- | --- |
| Original fits the cap | `ALREADY UNDER TARGET`. Show the original sizes and offer the original file. |
| Smaller result fits the cap | `TARGET MET`. Preview and download the compressed result. |
| Smaller result exceeds the cap | `TARGET NOT MET`. Show the requested and achieved sizes and offer the best valid result. |
| Original exceeds the cap and no smaller safe result is found | `TARGET NOT MET` with `NO SIZE REDUCTION`. Offer the original file. |
| Intake or processing fails | Stay at the washer with a specific error and a recovery action. A failure produces no completion receipt. |

## Client-side integration

- Add a PDF path through intake, Start, receipt, result navigation, and download. Keep PDF page count and byte counts in its receipt. Use that receipt as the source for preview, status, and export. Route completed PDFs to the Pickup Counter and expose it as the result destination for that load in room navigation.
- Lazy-load PDF inspection, compression, and preview code when a PDF is used. Perform parsing and recompression in a browser worker. Use a passive preview that cannot run PDF actions or fetch document-linked resources. Keep file bytes, previews, and filenames local to the tab. Release worker jobs, buffers, and object URLs on replacement or reset. Ignore stale results from a cancelled or replaced job.
- Before choosing the PDF engine, verify on fixtures that it can apply image-only changes, preserve the listed document features, and reopen outputs. Set input size, page count, decoded-image, and processing limits for the supported browser range. Show a specific limit error and keep the load recoverable when a bound is exceeded. Batch PDF, OCR generation, page editing, full-page rasterization, and aggressive retry are out of scope for v1.

## Acceptance criteria

- A scan-heavy fixture reaches a reasonable target and downloads as an openable PDF. Use a stricter target to verify `TARGET NOT MET`, exact byte reporting, and export of the smaller valid result. Inspect small text and fine details on a representative page of each result.
- A digital PDF retains selectable text, link destinations, page order, dimensions, and rotation. Verify existing OCR text and bookmarks on fixtures that contain them. An already-small file and a file with no size reduction both return the original bytes with the correct status. Check results at the exact visible byte cap and one byte over it.
- Invalid, signed, encrypted, oversized, and mixed loads produce the intended error. Cancelling a run or replacing its load cannot publish the cancelled result. PDF compression and preview complete with external requests blocked once the app and its local assets are available.
- Verify in a real browser that the PDF goes to the Pickup Counter and media results go to the Drying Line. Check Day and Night Shift, a narrow viewport, keyboard navigation through the interactive controls, and reduced motion. Verify that the preview bytes and downloaded bytes match the receipt.
- Run `npm run build` and the existing `npm run smoke` after implementation. Add a focused built-bundle browser check for PDF intake, compression, result routing, and download.

## References

- [Adobe Acrobat PDF Optimizer settings](https://helpx.adobe.com/acrobat/desktop/create-documents/optimize-pdfs/pdf-optimizer-settings.html)
- [Adobe Acrobat signed PDF limitations](https://helpx.adobe.com/acrobat/desktop/e-sign-documents/learn-about-signatures/signed-pdf-limitations.html)
