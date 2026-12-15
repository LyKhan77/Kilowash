import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CHECKERBOARD,
  Cursor,
  Logo,
  MONO,
  NeoBtn,
  NeoChip,
  NeoPanel,
  SneakerArt,
  type SceneProps,
} from "../kit";
import { C, ease, pop, pressed, rip, track } from "../theme";

/** Top persistent tutorial header bar across all 3 GIF steps so GitHub readers track progress instantly. */
const GifStepHeader: React.FC<{ step: 1 | 2 | 3; subtitle: string; accent: string }> = ({
  step,
  subtitle,
  accent,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 26,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Logo size={58} spinDeg={step * 65} />
      <div>
        <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1 }}>
          KILOWASH <span style={{ ...MONO, fontSize: 24, color: C.spin }}>// HOW IT WORKS</span>
        </div>
        <div style={{ ...MONO, fontSize: 22, fontWeight: 700, color: C.muted, marginTop: 5 }}>{subtitle}</div>
      </div>
    </div>

    {/* 3-Step Pill Rail */}
    <div style={{ display: "flex", gap: 12 }}>
      {[
        { n: 1, label: "01 LOAD", col: C.wash },
        { n: 2, label: "02 CYCLE", col: C.both },
        { n: 3, label: "03 COLLECT", col: C.clarify },
      ].map((it) => (
        <NeoChip key={it.n} accent={it.n === step ? accent : it.col} active={it.n === step} size={22}>
          {it.label}
        </NeoChip>
      ))}
    </div>
  </div>
);

/** GIF STEP 01 // LOAD: Drop media or PDF, or click one-click sample tags in the Basket. */
export const GifLoad: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (r: number) => Math.round(dur * r);

  const tDrop = at(0.45);
  const loaded = f >= tDrop;
  const loadedPop = pop(f, fps, tDrop, 12);
  const cur = track(f, [
    [0, 180, 620],
    [at(0.32), 255, 760],
    [tDrop, 1290, 420],
  ]);

  const formats = [
    { tag: "IMAGES", detail: "PNG · JPG · WebP (1 or 12 Bulk ZIP)", col: C.wash },
    { tag: "VIDEO & GIF", detail: "Up to 8s · 10/12/15 FPS · Alpha GIF", col: C.both },
    { tag: "BLURRY SHOTS", detail: "Clarify Steam DSP or AI 4× Upscale", col: C.clarify },
    { tag: "STATIC PDF", detail: "PDF Spin · Target MB or Exact Bytes", col: C.spin },
  ];

  return (
    <AbsoluteFill style={{ padding: "48px 72px" }}>
      <GifStepHeader step={1} subtitle="STEP 01 // DROP FILES OR TRY BUILT-IN SAMPLES (ZERO UPLOADS)" accent={C.wash} />

      <div style={{ display: "flex", gap: 32, flex: 1, alignItems: "stretch", position: "relative" }}>
        {/* Left: Dirty Laundry Basket with rich 4-format intake grid */}
        <NeoPanel shadow={10} style={{ flex: 1, background: C.machine, padding: 32, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 20 }}>
          <div>
            <div style={{ ...MONO, fontSize: 21, fontWeight: 700, color: C.muted }}>01 // LAUNDRY BASKET INTAKE</div>
            <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 6 }}>
              Drop any supported file.
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {formats.map((fmt) => (
              <div
                key={fmt.tag}
                style={{
                  background: C.card,
                  border: `3.5px solid ${C.ink}`,
                  boxShadow: `5px 5px 0 ${C.ink}`,
                  borderRadius: 12,
                  padding: "18px 20px",
                }}
              >
                <div
                  style={{
                    ...MONO,
                    display: "inline-block",
                    background: fmt.col,
                    border: `2.5px solid ${C.ink}`,
                    padding: "4px 12px",
                    borderRadius: 6,
                    fontSize: 19,
                    fontWeight: 700,
                  }}
                >
                  {fmt.tag}
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: C.ink, marginTop: 12, lineHeight: 1.3 }}>
                  {fmt.detail}
                </div>
              </div>
            ))}
          </div>

          {/* Built-in sample tags */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.subtle, border: `3px solid ${C.ink}`, borderRadius: 12, padding: "16px 20px" }}>
            <div style={{ ...MONO, fontSize: 20, fontWeight: 700 }}>1-CLICK SAMPLES:</div>
            <div style={{ display: "flex", gap: 12 }}>
              <NeoChip accent={C.wash} active size={21}>MEME IMG</NeoChip>
              <NeoChip accent={C.clarify} active size={21}>BLUR</NeoChip>
              <NeoChip accent={C.both} active size={21}>MEME VID</NeoChip>
              <NeoChip accent={C.spin} active size={21}>PDF</NeoChip>
            </div>
          </div>
        </NeoPanel>

        {/* Right: KW-01 Drum intake */}
        <NeoPanel shadow={10} style={{ width: 650, flex: "none", background: C.panel, padding: 30, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
          <div style={{ ...MONO, fontSize: 22, fontWeight: 700, background: C.ink, color: C.both, padding: "6px 18px", borderRadius: 8 }}>
            MODEL KW-01 // FRONT-LOAD DRUM
          </div>
          <div
            style={{
              width: 420,
              height: 420,
              borderRadius: "50%",
              border: `15px solid ${C.ink}`,
              boxShadow: `inset 0 0 0 11px ${loaded ? C.wash : C.machine}`,
              background: C.machine,
              display: "grid",
              placeItems: "center",
              overflow: "hidden",
            }}
          >
            {loaded ? (
              <div style={{ transform: `scale(${0.5 + 0.5 * loadedPop})` }}>
                <SneakerArt size={295} showBg />
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: 24 }}>
                <div style={{ ...MONO, fontSize: 26, fontWeight: 700 }}>IMG · GIF · VID · PDF</div>
                <div style={{ ...MONO, fontSize: 21, color: C.muted, marginTop: 10 }}>DROP INTO DRUM</div>
              </div>
            )}
          </div>
          <div style={{ ...MONO, fontSize: 22, fontWeight: 700, background: C.card, border: `3px solid ${C.ink}`, boxShadow: `4px 4px 0 ${C.ink}`, padding: "10px 20px", borderRadius: 8 }}>
            {loaded ? "LOADED: sneaker-drop-raw.png · 4.82 MB" : "WAITING FOR LAUNDRY..."}
          </div>
        </NeoPanel>

        <Cursor x={cur.x} y={cur.y} ripple={rip(f, tDrop)} accent={C.wash} />
      </div>
    </AbsoluteFill>
  );
};

/** GIF STEP 02 // CONFIGURE & START: Show all 5 cycles + Target MB/Bytes + START press. */
export const GifCycle: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = (r: number) => Math.round(dur * r);

  const tPick = at(0.32);
  const tStart = at(0.6);
  const picked = f >= tPick;
  const started = f >= tStart;
  const prog = ease(f, tStart, at(0.95), 0, 100);

  const cur = track(f, [
    [0, 260, 560],
    [tPick, 340, 465],
    [tStart, 1440, 745],
  ]);

  const modes = [
    { name: "WASH • BG AI", desc: "RMBG-1.4 cutout in Web Worker (WebGPU / WASM)", col: C.wash, on: false },
    { name: "SPIN • TARGET MB", desc: "Binary-search solver lands cleanly under your MB cap", col: C.spin, on: false },
    { name: "BOTH • FULL CYCLE", desc: "Remove background first, then compress to target MB", col: C.both, on: picked },
    { name: "CLARIFY • HD 4X", desc: "Sharpen & upscale via Steam DSP or AI 4× (+BG / +MB)", col: C.clarify, on: false },
    { name: "PDF SPIN • EXACT BYTES", desc: "Static PDF compression in MB or exact bytes → Pickup Counter", col: C.spin, on: false },
  ];

  return (
    <AbsoluteFill style={{ padding: "48px 72px" }}>
      <GifStepHeader step={2} subtitle="STEP 02 // PICK CYCLE POD, DIAL TARGET SIZE & HIT START" accent={C.both} />

      <div style={{ display: "flex", gap: 30, flex: 1, position: "relative" }}>
        {/* Left: 5 Mode Pods filling panel cleanly */}
        <NeoPanel shadow={10} style={{ flex: 1.25, background: C.machine, padding: 30, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ ...MONO, fontSize: 22, fontWeight: 700, color: C.muted }}>02 // WALL DETERGENT DISPENSER (5 CYCLES)</div>
            <NeoChip accent={C.both} active size={19}>LIVE HINTS</NeoChip>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, flex: 1 }}>
            {modes.map((m, idx) => (
              <div
                key={m.name}
                style={{
                  gridColumn: idx === 4 ? "1 / span 2" : undefined,
                  background: m.on ? m.col : C.card,
                  border: `3.5px solid ${C.ink}`,
                  boxShadow: m.on ? `7px 7px 0 ${C.ink}` : `4px 4px 0 ${C.ink}`,
                  borderRadius: 14,
                  padding: "22px 24px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <div style={{ ...MONO, fontSize: 24, fontWeight: 700 }}>{m.name}</div>
                <div style={{ fontSize: 22, fontWeight: 600, color: m.on ? C.ink : C.muted, marginTop: 8, lineHeight: 1.3 }}>
                  {m.desc}
                </div>
              </div>
            ))}
          </div>
        </NeoPanel>

        {/* Right: Digital Target Scale + Flow Hint + START */}
        <NeoPanel shadow={10} style={{ flex: 0.75, background: C.machine, padding: 30, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 18 }}>
          <div>
            <div style={{ ...MONO, fontSize: 22, fontWeight: 700, color: C.muted }}>TARGET SIZE SCALE</div>
            <div
              style={{
                marginTop: 14,
                background: C.ink,
                color: C.both,
                borderRadius: 14,
                padding: "26px 26px",
              }}
            >
              <div style={{ ...MONO, fontSize: 19, color: C.wash, fontWeight: 700 }}>MEDIA MB / PDF EXACT BYTES</div>
              <div style={{ ...MONO, fontSize: 56, fontWeight: 700, marginTop: 6 }}>0.50 MB</div>
              <div style={{ ...MONO, fontSize: 18, color: "#CBD5E1", marginTop: 6 }}>98% INTERNAL ENCODING BUDGET</div>
            </div>
          </div>

          <div
            style={{
              background: C.subtle,
              border: `3px solid ${C.ink}`,
              borderRadius: 12,
              padding: "18px 20px",
            }}
          >
            <div style={{ ...MONO, fontSize: 18, fontWeight: 700, color: C.spin }}>00 // LAUNDRY FLOW</div>
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 8, lineHeight: 1.35 }}>
              {picked
                ? "BOTH runs RMBG-1.4 AI cutout, then fits output cleanly below 0.50 MB."
                : "Hover or click any pod for live mode guidance — zero guesswork."}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ ...MONO, fontSize: 21, fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
              <span>{started ? "WEBGPU WORKER SPINNING..." : "READY ON MODEL KW-01"}</span>
              <span>{Math.round(prog)}%</span>
            </div>
            <div style={{ height: 20, borderRadius: 8, border: `3px solid ${C.ink}`, background: C.subtle, overflow: "hidden" }}>
              <div style={{ width: `${Math.round(prog)}%`, height: "100%", background: C.wash }} />
            </div>
            <NeoBtn accent={C.both} down={pressed(f, tStart, 10)} size={28} style={{ width: "100%" }}>
              ▶ START CYCLE
            </NeoBtn>
          </div>
        </NeoPanel>

        <Cursor x={cur.x} y={cur.y} ripple={Math.max(rip(f, tPick), rip(f, tStart))} accent={C.spin} />
      </div>
    </AbsoluteFill>
  );
};

/** GIF STEP 03 // COLLECT: Side-by-side Drying Line (Media) & Pickup Counter (PDF). */
export const GifCollect: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pLeft = pop(f, fps, 6, 13);
  const pRight = pop(f, fps, 16, 13);
  const sway = Math.sin(f * 0.1) * 2.5;

  return (
    <AbsoluteFill style={{ padding: "48px 72px" }}>
      <GifStepHeader step={3} subtitle="STEP 03 // COLLECT AT DRYING LINE (MEDIA) OR PICKUP COUNTER (PDF)" accent={C.clarify} />

      <div style={{ display: "flex", gap: 30, flex: 1 }}>
        {/* Left: Drying Line Media Result */}
        <NeoPanel
          shadow={10}
          style={{
            flex: 1,
            background: C.machine,
            padding: 30,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 18,
            opacity: pLeft,
            transform: `translateY(${(1 - pLeft) * 24}px)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <NeoChip accent={C.wash} active size={22}>02 // DRYING LINE (MEDIA)</NeoChip>
            <span style={{ ...MONO, fontSize: 22, fontWeight: 700, color: "#15803D" }}>4.82 → 0.46 MB</span>
          </div>

          <div
            style={{
              flex: 1,
              borderRadius: 14,
              border: `3.5px solid ${C.ink}`,
              ...CHECKERBOARD,
              display: "grid",
              placeItems: "center",
              position: "relative",
            }}
          >
            <div style={{ position: "absolute", top: 28, left: 0, right: 0, height: 4, background: C.ink }} />
            {[240, 560].map((px) => (
              <div
                key={px}
                style={{
                  position: "absolute",
                  top: 12,
                  left: px,
                  width: 20,
                  height: 40,
                  background: "#EAB308",
                  border: `3px solid ${C.ink}`,
                  borderRadius: 4,
                }}
              />
            ))}
            <div style={{ marginTop: 20, transform: `rotate(${sway.toFixed(1)}deg)` }}>
              <SneakerArt size={335} showBg={false} stickerOutline dropShadow />
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "space-between" }}>
            <NeoChip accent={C.spin} active size={20}>BLEACH / PATCH</NeoChip>
            <NeoChip accent={C.both} active size={20}>HANGER STUDIO FX</NeoChip>
            <NeoChip accent={C.clarify} active size={20}>COPY PNG / ZIP</NeoChip>
          </div>
        </NeoPanel>

        {/* Right: Pickup Counter PDF Result */}
        <NeoPanel
          shadow={10}
          style={{
            flex: 1,
            background: C.machine,
            padding: 30,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 18,
            opacity: pRight,
            transform: `translateY(${(1 - pRight) * 24}px)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <NeoChip accent={C.spin} active size={22}>02 // PICKUP COUNTER (PDF)</NeoChip>
            <NeoChip accent={C.clarify} active size={22}>✓ TARGET MET</NeoChip>
          </div>

          {/* Mini PDF Page Preview + Care Tag */}
          <div style={{ flex: 1, display: "flex", gap: 20 }}>
            <div
              style={{
                width: 245,
                flex: "none",
                background: "#FFFFFF",
                border: `3.5px solid ${C.ink}`,
                borderRadius: 12,
                padding: 16,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div style={{ ...MONO, fontSize: 16, fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
                <span>PG 01/14</span>
                <span style={{ color: C.spin }}>ZOOM</span>
              </div>
              <div style={{ flex: 1, margin: "12px 0", borderRadius: 8, background: `linear-gradient(135deg, ${C.wash}, ${C.both})`, border: `3px solid ${C.ink}` }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ height: 10, width: "90%", background: C.ink, borderRadius: 3 }} />
                <div style={{ height: 10, width: "65%", background: "#94A3B8", borderRadius: 3 }} />
              </div>
            </div>

            <div
              style={{
                flex: 1,
                background: C.card,
                border: `3.5px solid ${C.ink}`,
                boxShadow: `6px 6px 0 ${C.ink}`,
                borderRadius: 12,
                padding: 22,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                ...MONO,
                fontSize: 21,
              }}
            >
              <div>
                <div style={{ fontSize: 17, color: C.muted, fontWeight: 700 }}>CARE TAG RECEIPT</div>
                <div style={{ fontWeight: 700, fontSize: 22, marginTop: 4 }}>portfolio-brochure.pdf</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: C.muted }}>ORIGINAL</span>
                  <strong>6.61 MB</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: C.muted }}>BYTE CAP</span>
                  <strong>2,000,000 B</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", color: C.spin }}>
                  <span>FINAL</span>
                  <strong>1,532,533 B</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: C.muted }}>SAVED</span>
                  <strong style={{ color: "#15803D" }}>−76.8%</strong>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 14 }}>
            <NeoBtn accent={C.both} size={22} style={{ flex: 1 }}>PREVIEW &amp; ZOOM</NeoBtn>
            <NeoBtn accent={C.clarify} size={22} style={{ flex: 1 }}>↓ DOWNLOAD PDF</NeoBtn>
          </div>
        </NeoPanel>
      </div>
    </AbsoluteFill>
  );
};
