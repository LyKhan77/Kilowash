import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Logo, MONO, NeoChip, NeoPanel, type SceneProps } from "../kit";
import { C, ease, pop } from "../theme";
import { RealBrowserWindow } from "./RealFrame";

const GifBar: React.FC<{ step: 1 | 2 | 3; subtitle: string; accent: string }> = ({ step, subtitle, accent }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <Logo size={54} spinDeg={step * 70} />
      <div>
        <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1 }}>
          KILOWASH <span style={{ ...MONO, fontSize: 23, color: C.spin }}>// LIVE UI WALKTHROUGH</span>
        </div>
        <div style={{ ...MONO, fontSize: 21, fontWeight: 700, color: C.muted, marginTop: 4 }}>{subtitle}</div>
      </div>
    </div>

    <div style={{ display: "flex", gap: 10 }}>
      {[
        { n: 1, label: "01 LOAD", col: C.wash },
        { n: 2, label: "02 SPIN AI", col: C.both },
        { n: 3, label: "03 COLLECT", col: C.clarify },
      ].map((it) => (
        <NeoChip key={it.n} accent={it.n === step ? accent : it.col} active={it.n === step} size={21}>
          {it.label}
        </NeoChip>
      ))}
    </div>
  </div>
);

/** GIF V2 STEP 01: Real Day/Night Washer Room UI + Basket samples + 5 cycles overview. */
export const GifRealLoad: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const nightWipe = ease(f, Math.round(dur * 0.48), Math.round(dur * 0.72), 0, 100);

  return (
    <AbsoluteFill style={{ padding: "36px 56px" }}>
      <GifBar step={1} subtitle="STEP 01 // DROP IMG · GIF · VID · PDF OR CLICK 1-CLICK SAMPLES" accent={C.wash} />

      <div style={{ display: "flex", gap: 26, flex: 1, alignItems: "stretch" }}>
        {/* Left: Real Day <-> Night Split Browser Window */}
        <div style={{ flex: 1.45, position: "relative" }}>
          <div
            style={{
              height: "100%",
              border: `4px solid ${C.ink}`,
              boxShadow: `10px 10px 0 ${C.ink}`,
              borderRadius: 16,
              overflow: "hidden",
              position: "relative",
              background: C.wall,
            }}
          >
            <Img src={staticFile("real/shot_washer_day.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${(100 - nightWipe).toFixed(1)}%)` }}>
              <Img src={staticFile("real/shot_washer_night.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            {nightWipe > 1 && nightWipe < 99 && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: `${(100 - nightWipe).toFixed(1)}%`,
                  width: 6,
                  background: C.wash,
                  boxShadow: `0 0 0 3px ${C.ink}`,
                }}
              />
            )}
            <div
              style={{
                ...MONO,
                position: "absolute",
                bottom: 18,
                left: 18,
                background: C.ink,
                color: C.both,
                padding: "8px 16px",
                borderRadius: 8,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              REAL 2.5D UI · DAY &amp; NIGHT SHIFTS
            </div>
          </div>
        </div>

        {/* Right: Quick 5-Cycle Reference Card */}
        <NeoPanel shadow={10} style={{ flex: 0.72, background: C.machine, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ ...MONO, fontSize: 20, fontWeight: 700, color: C.muted }}>5 IN-BROWSER CYCLES</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
            {[
              ["WASH • BG AI", "RMBG-1.4 cutout", C.wash],
              ["SPIN • TARGET MB", "Exact MB solver", C.spin],
              ["BOTH • FULL", "Cutout + Target MB", C.both],
              ["CLARIFY • HD 4X", "Steam DSP / AI 4×", C.clarify],
              ["PDF SPIN • NEW", "MB or exact bytes", C.spin],
            ].map(([name, desc, col]) => (
              <div
                key={name}
                style={{
                  flex: 1,
                  background: C.card,
                  border: `3px solid ${C.ink}`,
                  boxShadow: `4px 4px 0 ${C.ink}`,
                  borderRadius: 10,
                  padding: "12px 16px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <div style={{ ...MONO, fontSize: 20, fontWeight: 700, display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 14, height: 14, borderRadius: 4, background: col, border: `2px solid ${C.ink}` }} />
                  <span>{name}</span>
                </div>
                <div style={{ fontSize: 19, fontWeight: 600, color: C.muted, marginTop: 4 }}>{desc}</div>
              </div>
            ))}
          </div>
          <div style={{ ...MONO, fontSize: 19, fontWeight: 700, background: C.ink, color: C.wash, padding: "11px 14px", borderRadius: 8, textAlign: "center" }}>
            0 SERVER UPLOADS · WEBGPU / WASM
          </div>
        </NeoPanel>
      </div>
    </AbsoluteFill>
  );
};

/** GIF V2 STEP 02: Real live video of KW-01 Washer scrubbing & spinning in-browser! */
export const GifRealSpin: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const zoom = ease(f, 0, dur, 1.03, 1.12);

  return (
    <AbsoluteFill style={{ padding: "36px 56px" }}>
      <GifBar step={2} subtitle="STEP 02 // HIT START — WATCH REAL RMBG-1.4 AI SCRUB & SPIN LOCALLY" accent={C.both} />

      <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
        <RealBrowserWindow
          videoSrc="real/clip_wash.mp4"
          startFromSec={0.6}
          playbackRate={1.55}
          zoom={zoom}
          focusX={50}
          focusY={54}
          height={820}
          statusPill="LIVE MODEL KW-01 RECORDING"
          pillAccent={C.both}
        />
      </div>
    </AbsoluteFill>
  );
};

/** GIF V2 STEP 03: Side-by-side REAL Drying Line Studio + REAL PDF Pickup Counter! */
export const GifRealCollect: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p1 = pop(f, fps, 4, 13);
  const p2 = pop(f, fps, 12, 13);

  return (
    <AbsoluteFill style={{ padding: "36px 56px" }}>
      <GifBar step={3} subtitle="STEP 03 // STYLE AT DRYING LINE OR PICK UP EXACT-BYTE PDF" accent={C.clarify} />

      <div style={{ display: "flex", gap: 26, flex: 1 }}>
        <NeoPanel
          shadow={10}
          style={{
            flex: 1,
            background: C.machine,
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            opacity: p1,
            transform: `translateY(${(1 - p1) * 20}px)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <NeoChip accent={C.wash} active size={21}>02 // DRYING LINE STUDIO</NeoChip>
            <span style={{ ...MONO, fontSize: 19, fontWeight: 700, color: C.muted }}>TOUCH-UP · HANGER FX · ZIP</span>
          </div>
          <div style={{ flex: 1, borderRadius: 12, border: `3.5px solid ${C.ink}`, overflow: "hidden" }}>
            <Img src={staticFile("real/shot_drying_line.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "35% 42%" }} />
          </div>
        </NeoPanel>

        <NeoPanel
          shadow={10}
          style={{
            flex: 1,
            background: C.machine,
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            opacity: p2,
            transform: `translateY(${(1 - p2) * 20}px)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <NeoChip accent={C.spin} active size={21}>02 // PDF PICKUP COUNTER</NeoChip>
            <NeoChip accent={C.clarify} active size={20}>✓ TARGET MET</NeoChip>
          </div>
          <div style={{ flex: 1, borderRadius: 12, border: `3.5px solid ${C.ink}`, overflow: "hidden" }}>
            <Img src={staticFile("real/shot_pickup_counter.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%" }} />
          </div>
        </NeoPanel>
      </div>
    </AbsoluteFill>
  );
};
