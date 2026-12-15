# KILOWASH // First-Run Onboarding, Care Guide, and Room Tour

**Date** 2026-12-16

**Status** Approved design

## Goal

Make KILOWASH immediately understandable for first-time visitors without slowing down returning users or users who arrive ready to drop a file. Expose all primary workflows—**Wash**, **Spin**, **Both**, **Clarify**, and **PDF Spin**—directly at the point of use, provide a concise on-demand **Care Guide**, and offer an opt-in **4-Step Room Tour** backed by one-time `localStorage` first-visit cues that never nag periodically.

All guidance stays 100% browser-local, fits the 2.5D laundromat aesthetic across Day and Night shifts, and introduces zero external tour or tooltip dependencies.

## Approaches considered

| Decision | Selected approach | Alternative and trade-off |
| --- | --- | --- |
| First-visit guidance | **Option A+B (Non-blocking first visit + one-time cues + Care Guide + opt-in 4-Step Tour).** The room is usable immediately on arrival. First-time cues appear once and disappear permanently after interaction. | **Option B (Auto-start dimmed tour)** interrupts users who already have a file in hand and can intercept automated smoke interactions. **Option C (First-run launcher modal)** hides the 2.5D room on initial arrival. |
| Tour implementation | **Custom 4-step spotlight component.** Measures the four fixed room fixtures directly with `getBoundingClientRect` and falls back to a docked bottom card on narrow screens. | **Third-party tour library** (e.g., Joyride, Driver.js) adds bundle weight and clashes with KILOWASH's neo-brutalist CSS tokens and Day/Night shift styling. |
| Sample PDF generation | **Lazy client-side synthetic PDF** via dynamic `import('pdf-lib')` only when the user clicks the `PDF` sample tag. Keeps the initial bundle unchanged. | **Checked-in static binary fixture** in `public/` bloats the deployed asset payload for users who never click the sample. |

## First-visit persistence and cues

Store first-visit completion under a versioned `localStorage` key: `kilowash:onboarding:v1` with value `'seen'`. Wrap reads and writes in `try/catch` so restricted storage modes (private browsing, strict iframes) degrade gracefully without throwing—falling back to in-memory session state.

- **First visit (`seen === false`):**
  1. The `? GUIDE` header button displays a small `NEW: PDF` badge.
  2. The `00 // LAUNDRY FLOW` card on the right wall shows a compact one-line prompt (`First time? Start 30s Tour →`) with a dismiss (`×`) button.
  3. Neither cue blocks clicks, drag-and-drop, or keyboard navigation anywhere in the room.
- **Completion triggers (mark `'seen'` immediately and permanently hide first-visit cues):**
  - Opening `? GUIDE`
  - Starting, skipping, or finishing the 4-Step Room Tour
  - Clicking dismiss (`×`) on the first-visit tour prompt
  - Starting any media or PDF cycle (`START`)
- **Returning visits (`seen === true`):**
  - No badges, banners, or popovers appear automatically.
  - `? GUIDE` remains cleanly accessible in the header (and `CARE GUIDE →` inside `00 // LAUNDRY FLOW`) to reopen the Care Guide or replay the 4-Step Tour anytime.

## Point-of-use fixture updates

Keep existing button accessible names (`MEME IMG`, `BLUR`, `MEME VID`, `WASH BG AI`, `SPIN MB`, `BOTH FULL`, `CLARIFY HD 4X`, `START`) intact so muscle memory and existing Playwright tests remain unbroken.

1. **Header sub-line (`src/App.tsx`):**
   - When no PDF is loaded: `100% CLIENT-SIDE AI BG REMOVAL • MEDIA & PDF SPIN • ZERO UPLOAD`.
   - When a PDF is loaded: retain `100% CLIENT-SIDE PDF SPIN • ZERO UPLOAD`.
   - Add a `? GUIDE` neo-button in the header action bar alongside the scene switcher, SFX toggle, Day/Night shift toggle, and Creator Spotlight.
2. **Laundry Basket (`src/components/RoomFixtures.tsx`):**
   - Add a fourth sample tag button **`PDF`** (Spin orange `#FF5416`, `.text-on-accent`) next to `MEME IMG`, `BLUR`, and `MEME VID`. Keep the four-tag row cleanly fitted inside the basket width without horizontal overflow.
   - Update the empty-basket helper copy to state all supported inputs: `Load 1–12 images, GIF/video, or a static PDF — or pull a sample tag.`
   - Clicking `PDF` calls `createSamplePdfFile()` (lazy-loading `pdf-lib` via dynamic import) to build a small 2-page static PDF containing selectable text plus an embedded canvas-rendered raster graphic (~400–800 KB) so running **PDF Spin** demonstrates real compression and multi-page Pickup Counter preview.
3. **Empty Washer Drum (`src/components/LaundryMachine.tsx`):**
   - Keep `DROP FILE INTO DRUM` and display a compact supported-format badge line (`IMG · GIF · VID · PDF`) directly underneath so PDF support is unmistakable before the first drop.
4. **Live Contextual Hint (`00 // LAUNDRY FLOW` in `src/App.tsx`):**
   - Replace the static 2-line instructions with a live one-sentence mode readout driven by the hovered/focused or active Detergent Pod (or `PDF SPIN` when a PDF is loaded):
     - `WASH`: `Remove backgrounds locally with RMBG-1.4 AI → transparent output at the Drying Line.`
     - `SPIN`: `Compress images, GIFs, or short videos under your target MB. Drop a PDF for PDF Spin.`
     - `BOTH`: `Remove background first, then compress under your target MB in one cycle.`
     - `CLARIFY`: `Sharpen and upscale blurry images (Steam DSP or AI 4×), with optional +BG AI or +MB.`
     - `PDF`: `Set an MB or exact byte cap, press START, then preview and download at the Pickup Counter.`
   - Include a compact `CARE GUIDE →` button at the bottom of the card (and the dismissible first-visit `Start 30s Tour →` link only while `seen === false`).

## Care Guide sheet (`src/components/CareGuideModal.tsx`)

Clicking `? GUIDE` or `CARE GUIDE →` opens a centered modal sheet styled with KILOWASH's Swiss neo-brutalist tokens (3–4 px `var(--ink)` borders, hard offset shadow, adaptive Day/Night surfaces, `var(--night-rim)`).

- **Accessibility & lifecycle:**
  - Uses `role="dialog"`, `aria-modal="true"`, and `aria-labelledby`.
  - Closes on `Escape`, backdrop click, or the `CLOSE` button; restores focus to the trigger element on close.
  - Respects `prefers-reduced-motion` (no spring/scale entrance when reduced motion is preferred).
  - Plays the standard mechanical click SFX (respecting mute).
- **Content sections (single scannable view, all copy in English):**
  1. **01 // 3-Step Workflow:** `Load` (Basket or drum drop: 1–12 images, GIF/video ≤8 s, or 1 static PDF) → `Configure` (Pod & MB target, or MB/Bytes for PDF Spin) → `Collect` (`02 DRYING` with Touch-Up/Hanger Studio/ZIP, or `02 PICKUP` with page zoom & Care Tag).
  2. **02 // Cycles & Modes:** Five compact cards—**Wash (`#00E5FF`)**, **Spin (`#FF5416`)**, **Both (`#FFE600`)**, **Clarify (`#22C55E`)**, and **PDF Spin (`#FF5416`, marked `NEW`)**.
  3. **Quick actions footer:** One-click sample buttons (`TRY IMAGE`, `TRY BLUR`, `TRY PDF`) that close the sheet and load the chosen sample, paired with **`START 4-STEP TOUR`** (enabled on the Washer scene; switches to Washer first if opened from Drying Line or Pickup Counter).

## 4-Step Room Spotlight Tour (`src/components/RoomSpotlightTour.tsx`)

Launched only on explicit user action (`Start 30s Tour →` or `START 4-STEP TOUR` inside Care Guide). Never launches automatically on page load.

| Step | Target fixture (`data-tour-step`) | Focus and explanation |
| --- | --- | --- |
| 1 of 4 | `basket` (Laundry Basket) | Intake for 1–12 images (Bulk ZIP), short videos/GIFs, or 1 static PDF, plus one-click sample tags including `PDF`. |
| 2 of 4 | `wall` (Wall Dispenser & Scale) | Choosing Wash / Spin / Both / Clarify and target MB; notes automatic switch to exact MB/Bytes when a PDF is loaded. |
| 3 of 4 | `machine` (Washer Drum & START) | Direct drag-and-drop into the drum, crop/trim pre-treat controls, and pressing `START`. |
| 4 of 4 | `output` (`02 DRYING` / `02 PICKUP` nav) | Where results finish: Drying Line (Touch-Up, Hanger Studio, ZIP) for media and Pickup Counter (page preview, zoom, Care Tag) for PDFs. |

- **Positioning & responsiveness:**
  - On desktop (`>= 768px`), highlights the target element's bounding box (`getBoundingClientRect`, updated on `resize`/`scroll`) with an accented cutout ring and anchors the step card cleanly beside it without overflowing the viewport.
  - On narrow viewports (`< 768px`), keeps the target scrolled into view and docks the step card cleanly at the bottom of the viewport so text and buttons never clip.
- **Controls & safety:**
  - `BACK`, `NEXT` (becomes `DONE` on step 4), and `SKIP TOUR` buttons, plus `Escape` to close and `ArrowRight` / `ArrowLeft` to step.
  - Automatically closes if processing starts (`busy === true`) or if the user leaves the Washer scene.
  - Marks `kilowash:onboarding:v1` as `'seen'` on start, skip, or completion.

## Component boundaries

| File | Responsibility |
| --- | --- |
| `src/utils/onboardingStorage.ts` | Safe `localStorage` read/write helper for `kilowash:onboarding:v1` (`hasSeenOnboarding`, `markOnboardingSeen`). |
| `src/utils/samplePdf.ts` | Lazy `createSamplePdfFile()` generator using dynamic `import('pdf-lib')` to produce a valid 2-page static PDF with an embedded canvas JPEG. |
| `src/components/CareGuideModal.tsx` | Accessible Swiss Care Guide dialog covering 3-step workflow, 5 modes, sample shortcuts, and tour launch. |
| `src/components/RoomSpotlightTour.tsx` | Zero-dependency 4-step fixture spotlight overlay with viewport clamping and mobile bottom-card fallback. |
| `src/components/RoomFixtures.tsx`, `src/components/LaundryMachine.tsx`, `src/App.tsx` | Wire `? GUIDE`, first-visit badge/prompt, `PDF` sample tag, drum format badges, live mode hint, and `data-tour-step` anchors. |

## Acceptance criteria

- **First-visit persistence:** On a fresh browser context, the `NEW: PDF` badge on `? GUIDE` and the `First time? Start 30s Tour →` prompt are visible without blocking clicks or drag-and-drop. Dismissing the prompt, opening `? GUIDE`, starting the tour, or pressing `START` sets `kilowash:onboarding:v1 = 'seen'`, and reloading the page keeps those first-visit cues hidden.
- **PDF discoverability & sample flow:** Before loading any file, `PDF` is visibly listed on the empty drum, basket copy, and sample tags. Clicking the `PDF` sample tag loads a valid multi-page static PDF into the washer, switches the wall rack to PDF Spin, and completes a run to the Pickup Counter.
- **Live contextual hint:** Selecting or hovering `WASH`, `SPIN`, `BOTH`, or `CLARIFY` updates the explanation in `00 // LAUNDRY FLOW`; loading a PDF switches it to the PDF Spin instruction.
- **Care Guide & 4-Step Tour:** `? GUIDE` opens the accessible dialog, closes on `Escape` and backdrop click, and can trigger sample loads or launch the 4-Step Tour. Stepping through all 4 steps and skipping/closing work cleanly on both desktop and mobile viewports without clipping.
- **Regression & visual quality:** `npm run build`, `npm run smoke`, and the PDF probe pass with zero regressions. Day and Night shifts render with readable contrast (`.text-adaptive` / `.text-on-accent`), intact borders, and clean spacing in a real browser.
