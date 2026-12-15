# KILOWASH // Promo Video & Production README Design

**Date:** 2026-12-16
**Live URL:** `https://kilowash-lee.vercel.app/`
**Repository:** `https://github.com/LyKhan77/Kilowash`
**Status:** Approved for implementation

---

## 1. Deliverables

| Deliverable | Spec | Target Path | Usage |
|---|---|---|---|
| Master Promo (16:9) | `1920×1080`, 60 fps, ~54 s, H.264 + AAC | `promo/out/kilowash-promo-16x9.mp4` (gitignored) | LinkedIn, X, YouTube, GitHub drag-drop video |
| Social Cutdown (9:16) | `1080×1920`, 60 fps, ~28 s, H.264 + AAC, safe zone `x 60–960, y 220–1500` | `promo/out/kilowash-promo-9x16.mp4` (gitignored) | TikTok, Instagram Reels, YouTube Shorts |
| README Tutorial GIF | `960×540`, 15 fps, ~12 s seamless loop, ≤10 MB | `docs/media/kilowash-tutorial.gif` (tracked) | GitHub `README.md` hero walkthrough |
| GitHub Social Preview | `1280×640` crisp static PNG | `docs/media/kilowash-social-preview.png` (tracked) | GitHub Repository Social Preview (Open Graph) |

---

## 2. Design Tokens & Visual Motif

Extracted directly from `src/index.css`, `index.html`, and `public/favicon.svg`:

- **Day Shift Palette:** Wall `#ECE6DC`, Wall Grid `rgba(17, 17, 17, 0.11)`, Ink `#111111`, Machine `#FFFDF8`, Panel `#D8D3C8`, Card `#FFFFFF`, Muted `#525252`
- **Night Shift Palette:** Wall `#121A26`, Wall Grid `rgba(148, 163, 184, 0.16)`, Ink `#060A12`, Card `#162030`, Text `#F8FAFC`, Muted `#CBD5E1`, Neon Border `#00E5FF`
- **4 Cycle Accents:** Wash `#00E5FF`, Spin `#FF5416`, Both `#FFE600`, Clarify `#22C55E`
- **Typography:** `Space Grotesk` (500 / 700 / 800) + `JetBrains Mono` (500 / 700)
- **Surfaces:** 3–4 px `#111111` ink borders, `6px 6px 0 #111111` hard offset shadows
- **Transition Motif:** **Spin-Cycle Aperture Wipe** — a Neo-Brutalist rotating washer-drum ring inspired by `public/favicon.svg` that snaps between chapters on musical hits.

---

## 3. Claims Ledger (Verified Against Code)

| Claim on screen | Source (file:line or doc) | Verified value |
|---|---|---|
| 100% in-browser, zero server uploads | `AGENTS.md` §1, `src/workers/mediaWorker.ts`, `src/workers/pdfWorker.ts` | All inference, compression, preview, and export run locally in browser workers |
| AI background removal with `briaai/RMBG-1.4` (`WebGPU FP16` / `WASM Q8`) | `src/workers/mediaWorker.ts`, `CHANGELOG.md` 1.4.0 | WebGPU `fp16` with automatic WASM `q8` fallback + Sobel offline fallback |
| 5 cycles: `WASH`, `SPIN`, `BOTH`, `CLARIFY`, `PDF SPIN` | `src/components/CareGuideModal.tsx:17-53` | Exact mode cards & labels |
| Clarify: `Steam DSP` or `AI 4×` upscale, stackable with `+BG AI` / `+MB` | `src/App.tsx:91-95`, `src/components/CareGuideModal.tsx:39-45` | `CLARIFY • HD 4X`, optional `+BG AI` and `+Target MB` |
| Drying Line Touch-Up (`BLEACH -`, `PATCH +`, 8–64 px, 10-step undo/redo) | `src/components/DryingLineScene.tsx`, `CHANGELOG.md` 1.4.0 | Re-encodes strokes into receipt & clipboard `COPY PNG` |
| Hanger Studio FX (sticker outline, drop shadow, backdrop colors) | `src/services/hangerStudio.ts:4-39` | Baked into image downloads |
| PDF Spin exact target (`0.05–50 MB` or exact `BYTES`, `TARGET MET`) | `src/services/pdfSpinPolicy.ts:3-36`, `src/components/PdfPickupCounter.tsx:6-68` | Verified smoke result: `6,612,948 B` → `1,532,533 B` under `2,000,000 B` cap (`-76.8%`) |
| Video/GIF cap `≤ 8s`, `10 / 12 / 15 FPS`, `640 px` working dim | `AGENTS.md` §6, `src/App.tsx:122,258` | Transparent GIF (`gifenc`), WebM, Green Screen `#00FF00` |
| Bulk Basket up to `12` static images → ZIP download | `src/App.tsx:220`, `src/components/DryingLineScene.tsx` | `MAX_BATCH_IMAGES = 12`, `kilowash-batch-12.zip` |
| First-run `? GUIDE` Care Guide & 4-step Room Tour + Day/Night Shift + Procedural Web Audio SFX | `src/components/CareGuideModal.tsx`, `src/components/RoomSpotlightTour.tsx`, `src/utils/laundrySfx.ts` | Non-blocking onboarding, Day/Night tokens, Web Audio SFX |

---

## 4. Storyboard

### A. Master 16:9 (~54 s)

| Time | Chapter | Trigger → State Change → Proof | Copy (Title · Subline) |
|---|---|---|---|
| `0.0–2.4s` | **Hook** | 3 pain cards float (`AD ✕`, `ERROR: 2 MB MAX`, `UPLOADING TO SERVER...`) → 3 lines slam in → struck out together with `#FF5416` stamp bars → Spin Wipe | *"Sketchy online converters." / "2 MB upload limit." / "Your files on someone's server."* |
| `2.4–6.0s` | **Reveal** | Drum aperture expands → `favicon.svg` spins → **KILOWASH // SYS-24H** kinetic title → 3 proof chips pop | **KILOWASH // SYS-24H** · *"In-browser AI cutouts & exact-size compression."* · `0 UPLOADS · WEBGPU AI · IMG / GIF / VID / PDF` |
| `6.0–13.5s` | **01 Wash + Spin** | Cursor drops `sneaker-drop-raw.png` (`4.82 MB`) → selects `BOTH • FULL CYCLE` + `0.50 MB` → clicks `START` → 5-stage drum spin (`RMBG-1.4 · WEBGPU FP16`) → Care Tag `0.46 MB · −90.5%` | **Cut out & hit your MB cap.** · *"RMBG-1.4 AI runs in a Web Worker — zero server uploads."* |
| `13.5–20.5s` | **02 Drying Studio** | Hanging cutout sways → cursor arms `BLEACH -` to erase speck → clicks `STICKER OUTLINE` + `DROP SHADOW` in `HANGER STUDIO` → `COPY PNG` → `PNG COPIED` | **Fix edges. Style for export.** · *"Spot Bleach, Fabric Patch, sticker outlines & clipboard PNG."* |
| `20.5–27.0s` | **03 Clarify HD 4×** | Loads `vintage-poster-blur.jpg` → clicks `CLARIFY • HD 4X` → live split slider sweeps from blurry `480×640` to sharp `1920×2560` + `+BG AI` / `+MB` stack pills | **Rescue blurry shots locally.** · *"Steam DSP or AI 4× upscale — stackable with Wash & Spin."* |
| `27.0–34.5s` | **04 PDF Spin** | Drops `portfolio-brochure-2026.pdf` (`6.61 MB`, 14 pages) → auto-switches to `PDF SPIN` → toggles `BYTES` (`2000000`) → Pickup Counter stamps `TARGET MET` (`1,532,533 B · −76.8%`) + page zoom | **Shrink PDFs to exact bytes.** · *"Target MB or exact byte cap. Page preview at Pickup Counter."* |
| `34.5–41.0s` | **05 Video, GIF & Bulk** | Left: trims `cat-reaction-clip.mp4` (`6.2s · 12 FPS → 0.78 MB GIF`). Right: batch queue hits `12/12` → `kilowash-batch-12.zip` | **Animated GIFs & 12-file batches.** · *"Up to 8s video/GIF cutouts and 12-image ZIP exports."* |
| `41.0–47.5s` | **06 24H UX** | Toggle flips room from Day Shift `#ECE6DC` to Night Shift `#121A26` neon glow → highlights `? GUIDE` Care Guide, `4-Step Tour`, and `SFX ON` waveform | **Day or Night. Zero guesswork.** · *"24H Neo-Brutalist room, 4-step tour & procedural audio."* |
| `47.5–54.0s` | **Outro** | 3 bold stats (`0 Uploads · 5 Cycles · 100% Local`) → URL types `https://kilowash-lee.vercel.app/` → GitHub link & audio credit (static final cover frame) | `https://kilowash-lee.vercel.app/` · `github.com/LyKhan77/Kilowash` |

### B. Cutdown 9:16 (~28 s)
Hook (`2.4s`) → Reveal (`3.2s`) → `01 Wash + Spin` (`5.6s`) → `02 Clarify HD 4×` (`5.0s`) → `03 PDF Spin` (`5.6s`) → `04 Studio + Bulk/GIF` (`3.0s` combined highlight or `Drying Studio` `3.0s`) → Outro (`3.2s`). *(Exact boundaries snapped to audio onsets.)*

### C. README Tutorial GIF (~12 s loop, 960×540, 15 fps)
3 concise tutorial beats:
1. `STEP 01 // LOAD` (`4.0s`): Drop `IMG · GIF · VID · PDF` (or built-in sample tags) into Basket/Drum.
2. `STEP 02 // CYCLE & TARGET` (`4.0s`): Pick `WASH`, `SPIN`, `BOTH`, `CLARIFY`, or `PDF SPIN`, set target MB/Bytes, press `START`.
3. `STEP 03 // COLLECT` (`4.0s`): Media at **Drying Line** (Touch-Up, Hanger FX, ZIP) & PDF at **Pickup Counter** (`TARGET MET` + Preview + Download).
