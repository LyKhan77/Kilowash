# KILOWASH // SYS-24H

**100% Client-Side AI Background Remover & Target-Size Image / Video / GIF / PDF Compressor — inside an interactive 2.5D Neo-Brutalist × Swiss Style Laundromat.**

Drop an image, animated GIF, or short video clip into the front-load washer drum, dial in your target file size in megabytes, hit **START** on the machine, watch your media scrub and spin through a multi-stage cleaning cycle, and pick up the finished cutout hanging on the clothesline.

Load one static PDF to use **Spin**. Set the target in MB or exact bytes and collect the result at the **Pickup Counter**, where you can preview pages, zoom in, check the Care Tag, and download the PDF.

---

## Key Features

- **Diegetic 2.5D Laundromat Room (Zero Generic Forms)**
  - **Scene 1 — Washer Room:** Features an animated day/night window, neon `KILOWASH // OPEN 24H` signage, an interactive **Dirty Laundry Basket** (with built-in **MEME IMG**, **BLUR**, **MEME VID**, and **PDF** demo generators), a wall-mounted **Detergent Pod Dispenser** with live mode hints in **00 // LAUNDRY FLOW**, a **Digital Target-MB Weight Scale**, an **Output Drain Valve**, and the centerpiece **Model KW-01 Washer** with a physical **START** button, rotary program knob, and `IMG · GIF · VID · PDF` format indicators.
  - **First-Run Care Guide & Room Tour:** A non-blocking **`? GUIDE`** button in the header opens the Swiss Care Guide modal (3-step workflow, all 5 cycles including **PDF Spin**, and one-click sample triggers) alongside an opt-in **4-Step Room Spotlight Tour**; one-time first-visit cues (`NEW: PDF` and `First time? Start 30s Tour →`) persist in `localStorage` and never reappear after dismissal or first use.
  - **Scene 2 — Drying Line:** Once the cycle completes, the room transitions to the clothesline where your transparent cutout (or compressed media) sways from two clothespins beside a **Care Tag Receipt**, complete with backdrop cloth testing (`Transparent`, `#00FF00` Green Screen, `Dark Slate`, `White Linen`), Before/After peek, and one-click download. A **Spot Bleach & Fabric Patch** tool shelf lets you erase leftover background or restore cloth from the original (8–64px brush, 10-step undo/redo) — edits are re-encoded into the receipt, so the download always matches what you see.
- **Day Shift & Night Shift (`rishichawda/fluffy-robin-48`)**
  - Switch seamlessly between **Day Shift** (warm concrete tiles, drifting clouds, diagonal sunbeams) and **Night Shift** (midnight slate walls, twinkling stars, string bulbs, and neon glow reflections).
- **General-Object AI Background Removal (`briaai/RMBG-1.4`)**
  - Runs **`briaai/RMBG-1.4`** directly in the browser via `@huggingface/transformers`—accurately isolating vehicles, illustrations, products, characters, and memes without cutting holes in high-contrast subjects.
  - Executes inside a **dedicated Web Worker** (`src/workers/mediaWorker.ts`, WebGPU `fp16` when an adapter exists, WASM `q8` otherwise), so the washer drum, 3D voxel operator and audio loops stay at **60 FPS** even during long video cycles.
  - Includes a **Pre-Treat Focus Crop Box** (drag/resize or quick `FULL FRAME` / `CENTER 75%` / `TIGHT SUBJECT 50%` presets), **Video Trim & FPS (`10 / 12 / 15 FPS`, up to 8s)**, **Temporal Alpha Smoothing** to reduce video edge flicker, and an offline Sobel edge-barrier fallback.
- **Exact Target-MB Compression Solver**
  - **Images (`WebP Transparent`, `PNG Transparent`, `JPG Solid White`):** Uses binary search over lossy quality and adaptive resolution scaling (or `gifenc` RGBA quantization for PNG) to land cleanly below your Target MB.
  - **Videos & Memes (`GIF Transparent`, `WebM Transparent`, `Video Green Screen #00FF00`):** Encodes transparent GIFs with `gifenc` (iterative color palette & scale tuning) and WebM/Green-Screen videos via `MediaRecorder` bitrate budgeting.
  - **PDF Spin:** Compresses supported PDFs locally where a safe size reduction is possible. The Pickup Counter reports `TARGET MET`, `TARGET NOT MET`, or `ALREADY UNDER TARGET` and offers the best valid result or the original. Encrypted PDFs, digitally signed PDFs, and fillable forms are excluded.
- **Procedural Laundry SFX (Web Audio API)**
  - Synthesizes mechanical dial ticks, door latch clunks, water filling, rhythmic wash sloshing, rising centrifuge turbine spins, and a completion chime—with an `SFX ON / SFX OFF` mute toggle in the top header and zero external audio files.
- **3D Voxel Creator Spotlight (`Three.js` + `GLTFLoader`)**
  - Compact animated 3D voxel operator in the top-right header (`public/models/lee-voxel.glb`) that reacts to the active laundry stage—shaking a detergent bottle while idle, scrubbing clothes in a mini suds tub during wash, cheering during high-speed spin, and waving a clean towel on the drying line—with a Neo-Brutalist creator popover card on click.

---

## Architecture

```mermaid
flowchart LR
    A["01 // Laundry Basket & Drum\nLoad File / Sample Meme + Focus Crop & Trim"] --> B["02 // Wall Dispenser & Scale\nWash / Spin / Both + Target MB + Format"]
    B --> C["03 // KW-01 Cleaning Service\nFill -> RMBG-1.4 AI Scrub -> Rinse -> Spin"]
    C --> D["04 // Drying Line Scene\nClothesline Preview + Care Tag + Download"]
    A --> P["PDF Spin\nTarget MB or exact bytes"]
    P --> Q["Pickup Counter\nPage Preview + Care Tag + Download"]
```

### Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | React 18 + TypeScript + Vite |
| **Styling & Motion** | Tailwind CSS + Framer Motion + Custom CSS Variables (Palet A: Swiss Coin-Op 24H) |
| **Icons** | Lucide React |
| **In-Browser AI** | `@huggingface/transformers` (`briaai/RMBG-1.4`, WebGPU `fp16` / WASM `q8` ONNX) inside a dedicated Web Worker |
| **GIF & Palette Engine** | `gifenc` (in the worker) + `OffscreenCanvas` + `MediaRecorder` + WebCodecs `ImageDecoder` |
| **PDF** | `pdf-lib` in a dedicated worker and PDF.js for canvas previews |

---

## Getting Started

### Prerequisites
- Node.js 24 and npm (used for local builds and verification)

### Installation & Local Development

```bash
# Install dependencies
npm install

# Start Vite development server (port 5156)
npm run dev

# Or explicitly pass port 5156
npx vite --port 5156
```

### Production Build

```bash
npm run build
npm run preview
```

### Smoke Test

```bash
npx playwright install chromium   # once, if the browser is missing
npm run smoke
```

Builds the project, serves `dist/` on port 5157, then drives two cycles in Chromium:

- **Online:** sample image → PNG 0.05 MB. Asserts the worker chunk boots, RMBG-1.4 segments the frame, the PNG Target-MB solver lands under budget.
- **Offline:** same image with the model hosts blocked. Asserts the Sobel `OFFLINE FALLBACK` segmentation still completes the cycle with real transparency.

The first run downloads the RMBG-1.4 weights into the test browser profile (~40 s warm, roughly 100 s on the WASM fallback).

---

## Privacy & Processing Notes

- **Zero Server Uploads:** All images, GIFs, and videos stay strictly inside your browser tab.
- **First-Run AI Model Cache:** On the first **Wash** cycle, `briaai/RMBG-1.4` is downloaded from Hugging Face and cached in browser storage for instant reuse on subsequent runs — `~88 MB` (`fp16`, WebGPU) when an adapter is available, otherwise `~44 MB` (`q8`, WASM).
- **Video Window:** Video/animated GIF processing caps clip duration at **8 seconds** (`10`, `12`, or `15 FPS`) to keep client-side browser memory responsive.
