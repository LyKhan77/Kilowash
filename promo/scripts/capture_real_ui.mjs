/**
 * Capture real running KILOWASH production UI clips & 2x retina screenshots via Playwright.
 * Output goes to promo/public/real/ (gitignored) and is transcoded to intra-friendly H.264
 * (-g 15 -bf 0) so Remotion <OffthreadVideo> seeks every frame cleanly with zero drops.
 */
import { createRequire } from "module";
import { spawn, spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const OUT_DIR = path.resolve(__dirname, "../public/real");
const RAW_DIR = path.join(OUT_DIR, "_raw");

// Resolve @playwright/test from the repo root node_modules
const require = createRequire(path.join(REPO_ROOT, "package.json"));
const { chromium } = require("@playwright/test");

const URL = "http://127.0.0.1:5156/";
const VIEWPORT = { width: 1440, height: 980 };

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RAW_DIR, { recursive: true });

function startPreview() {
  const child = spawn("cmd", ["/c", "npx", "vite", "preview", "--host", "127.0.0.1", "--port", "5156", "--strictPort"], {
    cwd: REPO_ROOT,
    stdio: "pipe",
  });
  return child;
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server did not respond at ${url}`);
}

function stopPreview(child) {
  if (!child || !child.pid) return;
  spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
}

function transcodeClip(rawWebm, outMp4, trimStartSec = 0, maxDurSec = null) {
  const args = ["-v", "error", "-y"];
  if (trimStartSec > 0) args.push("-ss", trimStartSec.toFixed(2));
  args.push("-i", rawWebm);
  if (maxDurSec !== null) args.push("-t", maxDurSec.toFixed(2));
  args.push(
    "-vf",
    "fps=30,scale=1440:980:flags=lanczos",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "16",
    "-g",
    "15",
    "-bf",
    "0",
    "-pix_fmt",
    "yuv420p",
    "-an",
    outMp4
  );
  const r = spawnSync("ffmpeg", args, { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`ffmpeg transcode failed for ${outMp4}`);
}

async function recordScenario(browser, name, fn, { trimLeadSec = 0.25, maxDurSec = 8.0 } = {}) {
  const ctx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    recordVideo: { dir: RAW_DIR, size: VIEWPORT },
  });
  // Dismiss first-run nagging banner by pre-seeding seen flag EXCEPT when recording the guide scenario
  if (name !== "clip_day_night_guide") {
    await ctx.addInitScript(() => {
      localStorage.setItem("kilowash:onboarding:v1", "seen");
    });
  }
  const page = await ctx.newPage();
  const t0 = Date.now();
  const marks = { startSec: trimLeadSec, maxDurSec };
  await fn(page, t0, marks);
  const video = page.video();
  await page.close();
  const rawPath = await video.path();
  await ctx.close();
  const outMp4 = path.join(OUT_DIR, `${name}.mp4`);
  transcodeClip(rawPath, outMp4, marks.startSec, marks.maxDurSec);
  console.log("Captured clip:", outMp4);
}

async function main() {
  const server = startPreview();
  let browser;
  try {
    await waitForServer(URL);
    console.log("Vite preview ready at", URL);

    browser = await chromium.launch({ headless: true });

    const onlyWash = process.argv.includes("--only-wash");

    // --- 1. Retina 2x Screenshots (Day Shift & Night Shift Washer Room + Care Guide) ---
    if (!onlyWash) {
      const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 2 });
      await ctx.addInitScript(() => localStorage.setItem("kilowash:onboarding:v1", "seen"));
      const page = await ctx.newPage();
      await page.goto(URL, { waitUntil: "networkidle" });
      await page.waitForTimeout(1400); // let 3D voxel operator & fonts settle
      await page.screenshot({ path: path.join(OUT_DIR, "shot_washer_day.png") });
      console.log("Shot: shot_washer_day.png");

      // Flip to Night Shift
      await page.getByTitle(/Day Shift/i).click();
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT_DIR, "shot_washer_night.png") });
      console.log("Shot: shot_washer_night.png");

      // Open Care Guide in Night Shift
      await page.getByRole("button", { name: "Open Care Guide" }).click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(OUT_DIR, "shot_care_guide.png") });
      console.log("Shot: shot_care_guide.png");
      await ctx.close();
    }

    // --- 2. Clip 1 + Clip 2: Real Wash + Spin (MEME IMG -> BOTH -> Drying Line + Hanger Studio + Touch-Up) ---
    // Use offline fallback route only if online model takes too long? Actually let's use real online RMBG-1.4!
    // We run in one persistent browser profile OR record directly and trim out any model-load pause before 25%!
    await recordScenario(
      browser,
      "clip_wash",
      async (page, t0, marks) => {
        await page.goto(URL, { waitUntil: "networkidle" });
        await page.waitForTimeout(600);
        marks.startSec = (Date.now() - t0) / 1000;

        // Click MEME IMG sample
        await page.getByRole("button", { name: /MEME IMG/i }).click();
        await page.waitForTimeout(550);
        // Click BOTH FULL pod explicitly
        await page.getByRole("button", { name: "BOTH FULL", exact: true }).click();
        await page.waitForTimeout(400);
        // Click START on KW-01 washer!
        await page.getByRole("button", { name: /^START/i }).click();

        // Wait until Drying Line appears (generous timeout for RMBG-1.4 first download)
        await page.getByText(/HANGER STUDIO|UNPIN|CARE TAG/i).first().waitFor({ timeout: 150000 });
        await page.waitForTimeout(1400);

        const elapsed = (Date.now() - t0) / 1000;
        // Keep the last 7.4 seconds (covers active wash/spin stages -> Drying Line reveal cleanly!)
        marks.startSec = Math.max(0.4, elapsed - 7.4);
        marks.maxDurSec = 7.4;

        // Grab crisp screenshot of Drying Line too
        await page.screenshot({ path: path.join(OUT_DIR, "shot_drying_line_raw.png") });
      },
      { maxDurSec: 7.2 }
    );

    // --- 3. Clip 2: Real Drying Line Studio (Sticker Outline, Drop Shadow, Backdrop, Bleach Touch-Up) ---
    await recordScenario(
      browser,
      "clip_drying_studio",
      async (page, t0, marks) => {
        await page.goto(URL, { waitUntil: "networkidle" });
        await page.getByRole("button", { name: /MEME IMG/i }).click();
        await page.waitForTimeout(350);
        await page.getByRole("button", { name: "BOTH FULL", exact: true }).click();
        await page.waitForTimeout(250);
        await page.getByRole("button", { name: /^START/i }).click();
        await page.getByText(/HANGER STUDIO/i).first().waitFor({ timeout: 150000 });
        await page.waitForTimeout(600);

        // Start recording trim RIGHT here on the Drying Line!
        marks.startSec = (Date.now() - t0) / 1000;
        await page.waitForTimeout(700);

        // Scroll slightly if needed so Hanger Studio + garment are centered cleanly
        const stickerBtn = page.getByRole("button", { name: /STICKER OUTLINE/i });
        if (await stickerBtn.isVisible()) {
          await stickerBtn.click();
          await page.waitForTimeout(950);
        }
        const shadowBtn = page.getByRole("button", { name: /DROP SHADOW/i });
        if (await shadowBtn.isVisible()) {
          await shadowBtn.click();
          await page.waitForTimeout(950);
        }
        // Snapshot the styled Drying Line!
        await page.screenshot({ path: path.join(OUT_DIR, "shot_drying_line.png") });

        // Toggle Slate backdrop then back to Transparent/None
        const slateBtn = page.getByRole("button", { name: /^SLATE$/i });
        if (await slateBtn.isVisible()) {
          await slateBtn.click();
          await page.waitForTimeout(850);
        }
        const noneBtn = page.getByRole("button", { name: /^NONE$/i });
        if (await noneBtn.isVisible()) {
          await noneBtn.click();
          await page.waitForTimeout(700);
        }

        // Click BLEACH touch-up to show the live touch-up mode
        const bleachBtn = page.getByRole("button", { name: /BLEACH/i });
        if (await bleachBtn.isVisible()) {
          await bleachBtn.click();
          await page.waitForTimeout(900);
        }
        marks.maxDurSec = 6.2;
      },
      { maxDurSec: 6.2 }
    );

    if (!onlyWash) {
    // --- 4. Clip 3: Real Clarify HD 4X (BLUR sample -> Steam DSP -> Before/After Split Slider) ---
    await recordScenario(
      browser,
      "clip_clarify",
      async (page, t0, marks) => {
        await page.goto(URL, { waitUntil: "networkidle" });
        await page.waitForTimeout(500);
        await page.getByRole("button", { name: /BLUR/i }).click();
        await page.waitForTimeout(500);
        await page.getByRole("button", { name: /CLARIFY/i }).first().click();
        await page.waitForTimeout(350);
        await page.getByRole("button", { name: /^START/i }).click();

        const slider = page.getByLabel(/Before and after clarify comparison/i);
        await slider.waitFor({ timeout: 45000 });
        await page.waitForTimeout(500);

        marks.startSec = (Date.now() - t0) / 1000;
        await page.waitForTimeout(600);

        // Click 2X loupe for dramatic sharpness detail
        const loupe2x = page.getByRole("button", { name: /^2X$/i });
        if (await loupe2x.isVisible()) {
          await loupe2x.click();
          await page.waitForTimeout(500);
        }

        // Drag real split slider smoothly from 18% -> 84% -> 46%
        const box = await slider.boundingBox();
        if (box) {
          const cy = box.y + box.height * 0.5;
          await page.mouse.move(box.x + box.width * 0.5, cy);
          await page.mouse.down();
          for (const pct of [0.18, 0.28, 0.42, 0.58, 0.72, 0.84, 0.68, 0.52]) {
            await page.mouse.move(box.x + box.width * pct, cy, { steps: 6 });
            await page.waitForTimeout(260);
          }
          await page.mouse.up();
        }
        await page.screenshot({ path: path.join(OUT_DIR, "shot_clarify_split.png") });
        await page.waitForTimeout(700);
        marks.maxDurSec = 6.2;
      },
      { maxDurSec: 6.2 }
    );

    // --- 5. Clip 4: Real PDF Spin -> Pickup Counter (TARGET MET + Live PDF.js Page Preview) ---
    await recordScenario(
      browser,
      "clip_pdf_spin",
      async (page, t0, marks) => {
        await page.goto(URL, { waitUntil: "networkidle" });
        await page.waitForTimeout(500);
        marks.startSec = (Date.now() - t0) / 1000;

        // Click built-in PDF sample tag!
        await page.getByRole("button", { name: "PDF", exact: true }).click();
        await page.getByText("kilowash-sample-brochure.pdf").waitFor({ timeout: 30000 });
        await page.waitForTimeout(750);

        // Toggle BYTES briefly so viewers see exact-byte mode, then pick 0.2MB preset for guaranteed TARGET MET
        await page.getByRole("button", { name: "BYTES", exact: true }).click();
        await page.waitForTimeout(650);
        await page.getByRole("button", { name: "MB", exact: true }).click();
        await page.waitForTimeout(300);
        await page.getByRole("button", { name: "0.2MB", exact: true }).click();
        await page.waitForTimeout(450);
        await page.getByRole("button", { name: /^START/i }).click();

        // Wait for Pickup Counter
        await page.getByRole("heading", { name: /PICKUP COUNTER/i }).waitFor({ timeout: 30000 });
        await page.waitForTimeout(1300);
        await page.screenshot({ path: path.join(OUT_DIR, "shot_pickup_counter.png") });

        // Open real PDF.js Preview Modal!
        await page.getByRole("button", { name: /PREVIEW PDF/i }).click();
        await page.waitForTimeout(1500);
        await page.screenshot({ path: path.join(OUT_DIR, "shot_pdf_preview.png") });
        marks.maxDurSec = 7.2;
      },
      { maxDurSec: 7.2 }
    );

    // --- 6. Clip 5: Real Day Shift -> Night Shift + Care Guide + 4-Step Room Tour ---
    await recordScenario(
      browser,
      "clip_day_night_guide",
      async (page, t0, marks) => {
        await page.goto(URL, { waitUntil: "networkidle" });
        await page.waitForTimeout(900);
        marks.startSec = (Date.now() - t0) / 1000;

        await page.waitForTimeout(900);
        // Flip Day -> Night Shift live!
        await page.getByTitle(/Day Shift/i).click();
        await page.waitForTimeout(1250);

        // Open ? GUIDE modal
        await page.getByRole("button", { name: "Open Care Guide" }).click();
        await page.waitForTimeout(1350);

        // Launch 4-Step Room Tour!
        const tourBtn = page.getByRole("button", { name: /START 4-STEP TOUR/i });
        if (await tourBtn.isVisible()) {
          await tourBtn.click();
          await page.waitForTimeout(1200);
          const nextBtn = page.getByRole("button", { name: /NEXT/i });
          if (await nextBtn.isVisible()) {
            await nextBtn.click();
            await page.waitForTimeout(1100);
          }
        }
        marks.maxDurSec = 6.2;
      },
      { maxDurSec: 6.2 }
    );
    }

    // Clean up raw WebMs
    fs.rmSync(RAW_DIR, { recursive: true, force: true });
    console.log("ALL REAL UI CAPTURES COMPLETE.");
  } finally {
    if (browser) await browser.close();
    stopPreview(server);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
