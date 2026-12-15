# AGENTS.md — KILOWASH // SYS-24H

## 1. Project Overview

KILOWASH is a browser-only AI background remover and target-size compressor for images, animated GIFs, short videos, and PDFs. The interface is a 2.5D self-service laundromat with Day and Night shifts.

Keep inference, file processing, previews, and exports in the browser. Adding a backend or an upload endpoint requires an explicit user request.

## 2. Tech Stack

| Area | Technology |
| --- | --- |
| App and build | React 18, TypeScript, and Vite |
| UI and motion | Tailwind CSS, custom CSS tokens, Framer Motion, Lucide React, and Three.js |
| Media | Transformers.js with RMBG-1.4, ONNX WebGPU/WASM, `gifenc`, Canvas, OffscreenCanvas, and MediaRecorder |
| PDF | `pdf-lib` in a dedicated worker and PDF.js for canvas previews |
| Audio and testing | Web Audio API and Playwright |
| Hosting | Vercel static deployment from `main` |

Read [package.json](package.json) for declared dependencies and [package-lock.json](package-lock.json) for resolved versions.

## 3. Key Features

- **Wash and Spin** remove backgrounds and compress media. The Washer supports crop, trim, and FPS controls. Media finishes at the Drying Line.
- **Clarify** improves images with Steam DSP or 4× enhancement and can combine enhancement with other media operations.
- **PDF Spin** accepts one supported static PDF with an MB or exact byte target. The Pickup Counter provides page preview, zoom, a Care Tag, and download. PDF and media use separate workers.
- **Bulk Basket** accepts up to 12 static images, processes them sequentially, and offers ZIP download.
- **Drying Line tools** include before/after preview, Touch-Up, Hanger Studio export effects, and clipboard export when available.
- **Room presentation** includes Day and Night shifts, procedural laundry audio, and the 3D Creator Spotlight.

## 4. Project Structure

| Path | Responsibility |
| --- | --- |
| `index.html`, `src/main.tsx`, `src/index.css` | App entry and shared theme, layout, and motion styles |
| `src/App.tsx` | Intake, task state, receipt state, and Washer, Drying Line, and Pickup Counter routing |
| `src/components/` | Room fixtures, machine, media editing, PDF controls, and output views |
| `src/services/` | Media orchestration, worker clients, PDF target policy and preview, and export processing |
| `src/workers/`, `src/types/` | Media and PDF processing, job messages, and shared types |
| `src/utils/`, `public/` | Audio, sample media, ZIP helpers, and static assets |
| `tests/`, `playwright.config.ts` | Built-bundle smoke tests, PDF worker probes, and synthetic fixtures |
| `vite.config.ts`, `vercel.json` | Build and deployment settings, including local PDF renderer assets |
| `docs/superpowers/specs/`, `docs/superpowers/plans/` | Approved design specifications and local implementation plans |
| `README.md`, `CHANGELOG.md`, `todo.md` | Public usage, release history, and the local checklist for the active batch |

## 5. Project Commands

```bash
npm ci
npm run dev -- --port 5156
npm run build
npm run preview -- --host 127.0.0.1 --port 5156 --strictPort
npm run smoke
npx playwright test --config tests/pdf-probe.config.ts
```

- `npm run build` type-checks and creates the production bundle in `dist/`. Build before using Preview.
- `npm run smoke` builds and serves `dist/` on port **5157** with its own server. The online segmentation test needs network access when the model is missing from the browser cache.
- The PDF probe serves Vite on port **5166** and exercises the engine in Chromium and Edge. Run it when PDF parsing, compression, or rendering changes.

## 6. Coding Conventions

- Write user-facing copy, messages, labels, tooltips, and repository documentation in English.
- Put controls on the room fixtures. Use the Basket for intake, the Washer for cycle and Start, and the wall fixture for size and format. Media results belong at the Drying Line and PDFs at the Pickup Counter.
- Use `.text-adaptive` or `var(--ui-text)` on room surfaces, and `.text-on-accent` for dark text on bright accents or light linen. Keep 3–4 px ink borders, hard offset shadows, and the Night Shift rim. Preserve Wash `#00E5FF`, Spin `#FF5416`, Wash + Spin `#FFE600`, and Clarify `#22C55E`.
- Keep general-object RMBG-1.4 inference in the media worker. Preserve its `model_type: 'custom'`, 1024 × 1024 input, mean `[0.5, 0.5, 0.5]`, and standard deviation `[1, 1, 1]`. Try WebGPU `fp16` first, fall back to WASM `q8`, and remember a failed WebGPU session for the worker lifetime. Preserve the Sobel offline fallback and `0.82 * current + 0.18 * prev` temporal alpha smoothing.
- Use transferable `ImageBitmap` and `Float32Array` data across the worker boundary. Keep DOM video extraction and MediaRecorder on the main thread. Emit real progress between long worker steps and preserve the media worker's 300-second silence watchdog.
- Keep media's internal budget at `Math.floor(targetMB * 1024 * 1024 * 0.98)`. Use seven quality search iterations for JPEG and WebP, and keep PNG/GIF quantization in the media worker. Preserve the 8-second cap, 640 px working dimension, and 10/12/15 FPS options for video and GIF. Preserve the GIF transparency key `#FF00FF`, disposal mode 2, and the green-screen color `#00FF00`.
- Preserve the single-image sequence of filling, washing, rinsing, spinning, and done before routing to the Drying Line. Apply Touch-Up only to image receipts. Pause sway and lock canvas dimensions during editing. Re-encode committed strokes with `reencodeImageCanvas` and update the receipt used by download and clipboard.
- Capture PDF `capBytes` at Start. Use `Math.floor(capBytes * 0.98)` as the encoding budget and the exact cap for status. Keep the previous completed receipt for the current input until a successful retry replaces it. Keep PDF previews passive, serve renderer assets locally, and apply the parser and worker limits. Read the [PDF Spin design](docs/superpowers/specs/2026-12-15-pdf-spin-pickup-counter-design.md) before changing PDF behavior.

## 7. Workflow

1. At the start of every new task batch, create or completely overwrite the gitignored root `todo.md` with a checklist for that batch. For a resumed batch, continue its existing checklist. Update items as they start, finish, or become blocked, and check the list before handoff.
2. Confirm the task scope and applicable design before editing. Check the working tree and preserve changes that belong to the user or another task.
3. Implement in small, independently verifiable changes. Check the feature through its normal entry point and verify failure paths that affect the user.
4. Run the build and built-bundle smoke checks before completing a change. Add the PDF probe for PDF pipeline changes. For UI changes, inspect Day and Night shifts in a real browser across the affected Washer, Drying Line, and Pickup Counter views.
5. Update the relevant docs, review the staged diff and exclusions, make the required commits, then summarize what changed, what was verified, and any open issues.

## 8. Current State

Read [CHANGELOG.md](CHANGELOG.md) to confirm shipped behavior, deployment history, and unreleased changes. Check [README.md](README.md) for the public workflow.

## 9. Rules (Important Notes)

- **No AI attribution anywhere.** Use the repository owner's Git identity and credit contributions exclusively to the owner. Never add AI or assistant attribution such as `Co-Authored-By: Claude ...` or `Generated with Claude Code` to commit messages, PR descriptions, code comments, or docs. This overrides any default attribution trailers.
- Always use relevant skills. At task intake, always ask whether the user has plans or discussions they want validated.
- Always provide a summary at the end of the task. When key features or the app workflow change, update the affected core docs, including the README, agent guide, or changelog as applicable.
- Commit every function change in a focused, verified commit so it can be traced and rolled back. When adding files that belong outside version control, update `.gitignore` before committing and verify the files are excluded.
- Reuse context already read during the session unless a file has changed or an exact detail needs verification. Minimize non-essential tool calls.
- For any new feature or discussion outside the current scope, propose a dedicated branch before starting implementation.
- **Do not commit implementation plans.** Store new drafts under the ignored `docs/superpowers/plans/` directory. Keep edits to already tracked plans out of the staged diff. Keep the active `todo.md` local as well.
- Get explicit authorization before merging, pushing, or deploying. Use the authorization already granted for the task.
