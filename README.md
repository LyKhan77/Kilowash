<div align="center">

<img src="public/favicon.svg" alt="KILOWASH logo" width="84" height="84" />

# KILOWASH // SYS-24H

**100% Client-Side AI Background Remover, 4× Clarify Upscaler & Exact-Target Media / PDF Compressor — inside an interactive 2.5D Neo-Brutalist × Swiss Style Laundromat.**

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-kilowash--lee.vercel.app-00E5FF?style=for-the-badge&logo=vercel&logoColor=111111&labelColor=111111)](https://kilowash-lee.vercel.app/)
[![100% Client-Side](https://img.shields.io/badge/PRIVACY-0_SERVER_UPLOADS-22C55E?style=for-the-badge&labelColor=111111)](#-privacy--processing-bounds)
[![React 18 + TS](https://img.shields.io/badge/REACT_18-TYPESCRIPT-FFE600?style=for-the-badge&logo=react&logoColor=111111&labelColor=111111)](#-tech-stack)
[![License: MIT](https://img.shields.io/badge/LICENSE-MIT-FF5416?style=for-the-badge&labelColor=111111)](LICENSE)

[**Launch KILOWASH Live ↗**](https://kilowash-lee.vercel.app/) · [**Features**](#-core-cycles--studios) · [**How It Works**](#-architecture) · [**Run Locally**](#-getting-started) · [**Changelog**](CHANGELOG.md)

<br />

<img src="docs/media/kilowash-tutorial.gif" alt="KILOWASH 3-step workflow: Load files or samples, pick a cycle and target size, and collect results at the Drying Line or Pickup Counter" width="100%" />

</div>

---

## Why KILOWASH?

Most online converters force you to upload personal files to unknown servers, cap free tiers at tiny sizes, or hide downloads behind cluttered pop-ups. **KILOWASH** runs every AI model, image/GIF/video encoder, and PDF compression worker **strictly inside your browser tab** — wrapped in a tactile, zero-form 2.5D laundromat with Day & Night shifts, procedural Web Audio SFX, and a non-blocking first-run Care Guide.

---

## Core Cycles & Studios

### 5 In-Browser Processing Cycles

| Cycle | Accent | What It Does | Supported Inputs & Output |
| :--- | :---: | :--- | :--- |
| **WASH • BG AI** | `Cyan #00E5FF` | General-object AI background removal via **`briaai/RMBG-1.4`** in a dedicated Web Worker (`WebGPU fp16` with automatic `WASM q8` & offline Sobel fallback). | Single image, up to 12 Bulk images, GIF, or ≤ 8 s video (`10 / 12 / 15 FPS`) → Transparent WebP / PNG / GIF / WebM / `#00FF00` Green Screen |
| **SPIN • TARGET MB** | `Orange #FF5416` | Exact target-size solver using a 98% internal budget, 7-step binary quality search, and off-thread PNG/GIF quantization to land cleanly under your MB cap. | Images (`WebP`, `PNG`, `JPG`) & short Video/GIF clips |
| **BOTH • FULL CYCLE** | `Yellow #FFE600` | Runs AI background removal first, then compresses the transparent cutout cleanly under your chosen Target MB limit. | Images, animated GIFs & short videos |
| **CLARIFY • HD 4×** | `Green #22C55E` | Rescues blurry photos locally via **Steam DSP** sharpening or **AI 4×** enhancement — optionally stackable with **`+BG AI`** and **`+Target MB`**. | Static images (single or Bulk Basket) |
| **PDF SPIN • NEW** | `Orange #FF5416` | Compresses supported static PDFs (JPEG, Flate/lossless, grayscale, ICCBased, and safe Form figures down to a 72 DPI floor) in a dedicated `pdf-lib` worker to a **Target MB** or **exact byte cap**, reporting `TARGET MET`, `ALREADY UNDER TARGET`, or `TARGET NOT MET` with the exact limitation reason. | Static PDFs (encrypted, digitally signed, and fillable forms are safely excluded) |

### Room Fixtures & Post-Processing Studios

- **Scene 1 — Washer Room:** Interactive **Laundry Basket** (with built-in **MEME IMG**, **BLUR**, **MEME VID**, and **PDF** one-click demo generators + `Ctrl/Cmd+V` clipboard paste), **Bulk Basket** sequential queue for up to **12 static images** → single **`kilowash-batch-12.zip`** download, **Wall Detergent Dispenser** with live contextual hints in `00 // LAUNDRY FLOW`, **Digital Target-MB / Exact-Bytes Scale**, **Pre-Treat Focus Crop & Video Trim**, and the **Model KW-01 Washer**.
- **Scene 2 — Drying Line (Media Output):** Transparent cutouts sway from two clothespins beside a **Care Tag Receipt** with backdrop testing (`Transparent`, `#00FF00`, `Dark Slate`, `White Linen`), Before/After comparison, **COPY PNG** clipboard export, and:
  - **Spot Bleach (`-`) & Fabric Patch (`+`) Touch-Up:** 8–64 px brush with 10-step `ImageBitmap` undo/redo and locked canvas sway — every stroke re-encodes back into the Care Tag receipt so downloads match what you see.
  - **Hanger Studio (`EXPORT FX`):** Add sticker outlines (`sm / md / lg`), drop shadows, and solid/custom backdrop colors baked directly into exported images.
- **Scene 2 — Pickup Counter (PDF Output):** Displays exact original/final/target byte counts, percentage saved, passive **PDF.js page preview & zoom** (local renderer assets), Care Tag status, and one-click download while keeping the previous valid result intact if a retry fails or is cancelled.
- **First-Run Care Guide & 4-Step Room Tour:** Click **`? GUIDE`** anytime for a quick-reference workflow modal and an opt-in 4-step fixture spotlight tour; first-visit cues persist in `localStorage` and never nag again after dismissal or first use.
- **24H Atmosphere:** Seamless **Day Shift / Night Shift** toggle (`rishichawda/fluffy-robin-48`), zero-asset **Web Audio API** procedural laundry SFX (`SFX ON / OFF`), and an animated **3D Voxel Operator** (`Three.js` + `GLTFLoader`) in the top-right header.

---

## Architecture

```mermaid
flowchart LR
    A["01 // Laundry Basket & KW-01 Drum\nDrop File / Paste / 1-Click Samples\nFocus Crop & Video Trim"] --> B["02 // Wall Dispenser & Scale\nWash / Spin / Both / Clarify + Target MB"]
    B --> C["03 // Dedicated Media Worker\nRMBG-1.4 (WebGPU / WASM) + Target Solver"]
    C --> D["04 // Drying Line Studio\nTouch-Up · Hanger FX · Bulk ZIP · Copy PNG"]
    A --> P["PDF Spin Worker\nTarget MB or Exact Bytes (98% Budget)"]
    P --> Q["Pickup Counter\nPDF.js Page Zoom · Care Tag · Download"]
```

### Tech Stack

| Layer | Technology |
| :--- | :--- |
| **App & Build** | React 18, TypeScript 5.6, Vite 5 |
| **UI & Motion** | Tailwind CSS, Framer Motion, Lucide React, Custom Swiss Neo-Brutalist CSS Tokens |
| **3D & Audio** | Three.js (`GLTFLoader` voxel operator) & procedural Web Audio API synthesizer |
| **In-Browser AI** | `@huggingface/transformers` (`briaai/RMBG-1.4`, WebGPU `fp16` / WASM `q8` ONNX + Sobel fallback) in `src/workers/mediaWorker.ts` |
| **Media Encoding** | `gifenc` (off-thread worker quantization), `OffscreenCanvas`, `MediaRecorder`, `ImageBitmap` transferables |
| **PDF Pipeline** | `pdf-lib` in `src/workers/pdfWorker.ts` + local `pdfjs-dist` canvas previews |
| **Verification** | Playwright end-to-end built-bundle smoke suite & PDF worker probes |

---

## Getting Started

### Prerequisites

- **Node.js 24+** and `npm`

### Local Development

```bash
# Clone the repository
git clone https://github.com/LyKhan77/Kilowash.git
cd Kilowash

# Install dependencies
npm ci

# Start dev server on port 5156
npm run dev -- --port 5156
```

### Production Build & Preview

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 5156 --strictPort
```

### Automated Verification

```bash
# Install Chromium browser once if missing
npx playwright install chromium

# Run full built-bundle smoke tests (serves dist/ on port 5157)
npm run smoke

# Run PDF worker probes across Chromium & Edge (serves Vite on port 5166)
npx playwright test --config tests/pdf-probe.config.ts
```

---

## Privacy & Processing Bounds

- **Zero Server Uploads:** Every image, GIF, video, and PDF stays strictly inside your browser tab. No backend API or file upload endpoint exists.
- **First-Run AI Cache:** On your first **Wash** cycle, `briaai/RMBG-1.4` downloads from Hugging Face and caches locally in browser storage (`~88 MB` on WebGPU `fp16`, `~44 MB` on WASM `q8`). If offline, KILOWASH falls back to Sobel edge-barrier segmentation.
- **Media Limits:** Video and animated GIF processing caps clip duration at **8 seconds** (`640 px` working dimension, `10 / 12 / 15 FPS`), and **Bulk Basket** processes up to **12 static images** sequentially per ZIP.
- **PDF Limits:** **PDF Spin** accepts one static PDF at a time (`0.05–50 MB` or exact byte target, up to 100 pages / 36 MP per image), preserves selectable text and vectors, and compresses eligible raster images down to a **72 DPI** readability floor. Encrypted, digitally signed, and fillable-form PDFs are rejected rather than stripped, and missed targets display the specific constraint on the Care Tag.

---

## Promo Video & Media Assets

The `promo/` workspace contains a reproducible Remotion project that generates the **16:9 Master**, **9:16 Social Cutdown**, **README Tutorial GIF** (`docs/media/kilowash-tutorial.gif`), and **GitHub Social Preview** (`docs/media/kilowash-social-preview.png`) from the same verified design tokens.

---

## License

Released under the [MIT License](LICENSE).
