import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../brand";
import { Backdrop, KineticTitle, Logo, MONO, NeoChip, NeoPanel, Sfx, useIsV, type SceneProps } from "../kit";
import { C, ease, pop } from "../theme";
import { RealBrowserWindow, RealChapterFrame } from "./RealFrame";

/** V2 REVEAL: Teases curiosity ("WAIT... THIS IS A REAL WEB APP.") with the real 2.5D Day Shift Washer Room! */
export const RevealV2: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const winPop = pop(f, fps, 6, 13);
  const badgePop = pop(f, fps, 0, 12);
  const zoom = ease(f, 0, dur, 1.02, 1.1);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: isV ? "225px 58px 405px" : "44px 86px",
        gap: isV ? 24 : 20,
      }}
    >
      <Sfx name="sfx_stamp" at={0} vol={0.55} />
      <Sfx name="sfx_chime" at={Math.round(dur * 0.34)} vol={0.42} />

      {/* Top curiosity eyebrow + lockup */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div
          style={{
            ...MONO,
            background: C.ink,
            color: C.both,
            border: `3px solid ${C.ink}`,
            boxShadow: `5px 5px 0 ${C.wash}`,
            padding: "7px 20px",
            borderRadius: 8,
            fontSize: isV ? 24 : 22,
            fontWeight: 700,
            letterSpacing: "0.1em",
            opacity: badgePop,
            transform: `translateY(${(1 - badgePop) * -18}px)`,
          }}
        >
          YES — THIS IS A REAL 2.5D WEB APP
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Logo size={isV ? 68 : 64} spinDeg={ease(f, 0, Math.round(dur * 0.55), -220, 0)} />
          <KineticTitle text="KILOWASH // SYS-24H" size={isV ? 74 : 78} delay={4} align="center" />
        </div>
      </div>

      {/* Real KILOWASH Washer Room Hero Capture */}
      <div
        style={{
          width: isV ? "100%" : 1220,
          opacity: winPop,
          transform: `scale(${0.86 + 0.14 * winPop}) translateY(${(1 - winPop) * 26}px)`,
        }}
      >
        <RealBrowserWindow
          imgSrc="real/shot_washer_day.png"
          zoom={isV ? zoom * 1.12 : zoom}
          focusX={50}
          focusY={54}
          height={isV ? 640 : 620}
          statusPill="LIVE PRODUCTION UI"
          pillAccent={C.wash}
        />
      </div>

      {/* 3 Proof Chips */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
        {BRAND.chips.map((chip, i) => {
          const p = pop(f, fps, Math.round(dur * 0.34) + i * 5, 12);
          return (
            <div key={chip} style={{ opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
              <NeoChip accent={[C.wash, C.both, C.clarify][i]} active size={isV ? 23 : 21}>
                {chip}
              </NeoChip>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** 01 // REAL WASH + SPIN: Live recording of Model KW-01 running RMBG-1.4 AI cutout -> Drying Line! */
export const WashSpinV2: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const isV = useIsV();
  const at = (r: number) => Math.round(dur * r);

  // Smooth zoom right onto the KW-01 washer drum while spinning, then pull back for Drying Line reveal
  const zoom =
    f < at(0.68)
      ? ease(f, 0, at(0.68), isV ? 1.18 : 1.03, isV ? 1.38 : 1.16)
      : ease(f, at(0.68), at(0.86), isV ? 1.38 : 1.16, isV ? 1.08 : 1.02);

  return (
    <RealChapterFrame
      num={num}
      label="Wash + Spin AI"
      accent={C.wash}
      title="Drop it in. Watch it scrub."
      sub="Real Model KW-01 drum runs RMBG-1.4 AI in a Web Worker — zero server uploads."
      proofPill="AI CUTOUT + TARGET MB"
    >
      <Sfx name="sfx_latch" at={at(0.12)} vol={0.44} />
      <Sfx name="sfx_spin" at={at(0.28)} vol={0.28} dur={Math.max(30, at(0.68) - at(0.28))} />
      <Sfx name="sfx_chime" at={at(0.76)} vol={0.46} />

      <RealBrowserWindow
        videoSrc="real/clip_wash.mp4"
        playbackRate={dur < 360 ? 1.25 : 1.0}
        zoom={zoom}
        focusX={48}
        focusY={58}
        height={isV ? 740 : 720}
        statusPill="RMBG-1.4 · LIVE CYCLE"
        pillAccent={C.wash}
      />
    </RealChapterFrame>
  );
};

/** 02 // REAL DRYING STUDIO: Live recording of hanging cutout + Sticker Outline, Drop Shadow & Spot Bleach! */
export const DryingStudioV2: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const isV = useIsV();
  const at = (r: number) => Math.round(dur * r);
  const zoom = ease(f, 0, dur, isV ? 1.26 : 1.08, isV ? 1.34 : 1.15);

  return (
    <RealChapterFrame
      num={num}
      label="Drying Studio"
      accent={C.both}
      title="Style & touch up live."
      sub="Clothesline preview with Spot Bleach, Hanger Studio sticker FX & 1-click Copy PNG."
      proofPill="BLEACH · PATCH · STICKER FX"
    >
      <Sfx name="sfx_click" at={at(0.18)} vol={0.46} />
      <Sfx name="sfx_click" at={at(0.36)} vol={0.46} />
      <Sfx name="sfx_brush" at={at(0.72)} vol={0.48} dur={28} />

      <RealBrowserWindow
        videoSrc="real/clip_drying_studio.mp4"
        playbackRate={dur < 280 ? 1.4 : 1.0}
        zoom={zoom}
        focusX={35}
        focusY={56}
        height={isV ? 740 : 720}
        statusPill="02 // DRYING LINE"
        pillAccent={C.both}
      />
    </RealChapterFrame>
  );
};

/** 03 // REAL CLARIFY HD 4X: Live 2X loupe split comparison slider sweeping blurry -> sharp! */
export const ClarifyV2: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const isV = useIsV();
  const at = (r: number) => Math.round(dur * r);
  const zoom = ease(f, 0, dur, isV ? 1.38 : 1.18, isV ? 1.54 : 1.28);

  return (
    <RealChapterFrame
      num={num}
      label="Clarify HD 4×"
      accent={C.clarify}
      title="Rescue blurry shots locally."
      sub="Real-time before/after loupe with Steam DSP or AI 4× — stackable with +BG AI & +MB."
      proofPill="STEAM DSP OR AI 4×"
    >
      <Sfx name="sfx_dial" at={at(0.16)} vol={0.48} />
      <Sfx name="sfx_wipe" at={at(0.32)} vol={0.3} dur={28} />

      <RealBrowserWindow
        videoSrc="real/clip_clarify.mp4"
        playbackRate={dur < 310 ? 1.28 : 1.0}
        zoom={zoom}
        focusX={34}
        focusY={48}
        height={isV ? 740 : 720}
        statusPill="CLARIFY · 2× LOUPE"
        pillAccent={C.clarify}
      />
    </RealChapterFrame>
  );
};

/** 04 // REAL PDF SPIN & PICKUP COUNTER: Real built-in PDF -> TARGET MET -> PDF.js Page Preview! */
export const PdfSpinV2: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const isV = useIsV();
  const at = (r: number) => Math.round(dur * r);
  const zoom = ease(f, 0, dur, isV ? 1.15 : 1.04, isV ? 1.28 : 1.12);

  return (
    <RealChapterFrame
      num={num}
      label="PDF Spin · New"
      accent={C.spin}
      title="Even PDFs get a Pickup Counter."
      sub="Set MB or exact byte cap, verify TARGET MET on the Care Tag, and zoom pages locally."
      proofPill="EXACT BYTES · PAGE PREVIEW"
    >
      <Sfx name="sfx_click" at={at(0.14)} vol={0.46} />
      <Sfx name="sfx_stamp" at={at(0.58)} vol={0.56} />
      <Sfx name="sfx_chime" at={at(0.64)} vol={0.42} />

      <RealBrowserWindow
        videoSrc="real/clip_pdf_spin.mp4"
        playbackRate={dur < 360 ? 1.28 : 1.0}
        zoom={zoom}
        focusX={50}
        focusY={50}
        height={isV ? 740 : 720}
        statusPill="PDF SPIN · PICKUP COUNTER"
        pillAccent={C.spin}
      />
    </RealChapterFrame>
  );
};

/** 05 // REAL DAY <-> NIGHT SHIFT + CARE GUIDE & 4-STEP TOUR! */
export const DayNightV2: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const isV = useIsV();
  const at = (r: number) => Math.round(dur * r);
  const nightMorph = ease(f, at(0.24), at(0.38), 0, 1);
  const isDark = nightMorph > 0.5;

  return (
    <AbsoluteFill>
      <Backdrop night={nightMorph} />
      <Sfx name="sfx_switch" at={at(0.24)} vol={0.56} />
      <Sfx name="sfx_click" at={at(0.52)} vol={0.48} />

      <RealChapterFrame
        num={num}
        label="24H Room UX"
        accent={isDark ? C.wash : C.both}
        title="Day or Night. Built to explore."
        sub="Flip Day & Night shifts live, open ? GUIDE anytime, or take the 4-Step Room Tour."
        proofPill="CARE GUIDE · 4-STEP TOUR · SFX"
        dark={isDark}
      >
        <RealBrowserWindow
          videoSrc="real/clip_day_night_guide.mp4"
          playbackRate={dur < 280 ? 1.55 : 1.0}
          zoom={isV ? 1.12 : 1.02}
          focusX={50}
          focusY={46}
          height={isV ? 740 : 720}
          statusPill={isDark ? "NIGHT SHIFT · OPEN 24H" : "DAY SHIFT · OPEN 24H"}
          pillAccent={C.wash}
          dark={isDark}
        />
      </RealChapterFrame>
    </AbsoluteFill>
  );
};

/** 06 // DEEP FEATURE RECAP (Master 16:9): Shows real UI glimpses + Bulk 12-ZIP, <=8s GIF, Offline AI & 3D Operator! */
export const PowerPackV2: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = [
    {
      tag: "BULK BASKET",
      title: "12 Images → 1 ZIP",
      desc: "Sequential worker queue + per-file receipts → kilowash-batch-12.zip",
      accent: C.both,
    },
    {
      tag: "VIDEO & GIF",
      title: "≤ 8s Alpha Cutouts",
      desc: "Pre-treat focus crop, 10/12/15 FPS trim, GIF Transparent & #00FF00 Green Screen",
      accent: C.wash,
    },
    {
      tag: "OFFLINE SAFE",
      title: "WebGPU + Sobel Fallback",
      desc: "RMBG-1.4 caches locally — even offline, Sobel segmentation keeps working",
      accent: C.clarify,
    },
    {
      tag: "2.5D CRAFT",
      title: "3D Operator & Web Audio",
      desc: "State-reactive Three.js voxel operator + procedural laundry SFX",
      accent: C.spin,
    },
  ];

  return (
    <RealChapterFrame
      num={num}
      label="Under The Hood"
      accent={C.both}
      title="Packed way deeper than it looks."
      sub="No account. No backend. Every tool runs privately in your browser tab."
      proofPill="OPEN SOURCE · MIT LICENSE"
    >
      <Sfx name="sfx_pop" at={8} vol={0.4} />
      <Sfx name="sfx_pop" at={22} vol={0.44} />

      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Top strip: Real Day + Night + Pickup real UI mini thumbnails */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
          {[
            { src: "real/shot_washer_night.png", cap: "NIGHT SHIFT LAB" },
            { src: "real/shot_care_guide.png", cap: "SWISS CARE GUIDE" },
            { src: "real/shot_pdf_preview.png", cap: "LOCAL PDF.JS ZOOM" },
          ].map((item, idx) => {
            const p = pop(f, fps, 4 + idx * 6, 13);
            return (
              <div
                key={item.cap}
                style={{
                  border: `3.5px solid ${C.ink}`,
                  boxShadow: `6px 6px 0 ${C.ink}`,
                  borderRadius: 12,
                  overflow: "hidden",
                  background: C.nightWall,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 20}px)`,
                }}
              >
                <div style={{ height: 185, overflow: "hidden" }}>
                  <Img src={staticFile(item.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div style={{ ...MONO, background: C.ink, color: C.both, padding: "6px 12px", fontSize: 16, fontWeight: 700 }}>
                  {item.cap}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom 2x2 feature cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {cards.map((c, idx) => {
            const p = pop(f, fps, 16 + idx * 6, 12);
            return (
              <NeoPanel
                key={c.tag}
                shadow={7}
                style={{
                  background: C.machine,
                  padding: "20px 22px",
                  opacity: p,
                  transform: `scale(${0.9 + 0.1 * p})`,
                }}
              >
                <NeoChip accent={c.accent} active size={17}>{c.tag}</NeoChip>
                <div style={{ fontSize: 28, fontWeight: 800, marginTop: 10, letterSpacing: "-0.02em" }}>{c.title}</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: C.muted, marginTop: 6, lineHeight: 1.32 }}>{c.desc}</div>
              </NeoPanel>
            );
          })}
        </div>
      </div>
    </RealChapterFrame>
  );
};

/** V2 OUTRO: Real Night Shift Laundromat subtly behind high-impact curiosity CTA! */
export const OutroV2: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const url = BRAND.cta.url;
  const typed = Math.floor(ease(f, Math.round(dur * 0.2), Math.round(dur * 0.54), 0, url.length));
  const ctaPop = pop(f, fps, Math.round(dur * 0.56), 13);

  return (
    <AbsoluteFill style={{ background: C.nightWall }}>
      {/* Softly darkened real Night Shift Laundromat backdrop for unmistakable curiosity */}
      <AbsoluteFill style={{ opacity: 0.34 }}>
        <Img
          src={staticFile("real/shot_washer_night.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(3px) saturate(1.15)" }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: "radial-gradient(80% 70% at 50% 45%, rgba(11,17,26,0.45) 0%, rgba(6,10,18,0.88) 100%)",
        }}
      />

      <Sfx name="sfx_chime" at={4} vol={0.48} />

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: isV ? "220px 60px 380px" : "0 85px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: isV ? 30 : 24 }}>
          <div
            style={{
              ...MONO,
              background: C.wash,
              color: C.ink,
              border: `3px solid ${C.ink}`,
              boxShadow: `5px 5px 0 ${C.ink}`,
              padding: "7px 20px",
              borderRadius: 8,
              fontSize: isV ? 24 : 22,
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            STEP INSIDE THE LAUNDROMAT — FREE IN YOUR BROWSER
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Logo size={isV ? 74 : 70} spinDeg={f * 1.4} />
            <div style={{ fontSize: isV ? 64 : 62, fontWeight: 800, letterSpacing: "-0.04em", color: "#FFFDF8" }}>
              {BRAND.name} <span style={{ ...MONO, color: C.wash, fontSize: isV ? 34 : 32 }}>// {BRAND.badge}</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: isV ? 20 : 30, justifyContent: "center" }}>
            {BRAND.stats.map(([val, label], i) => {
              const p = pop(f, fps, 6 + i * 5, 11);
              return (
                <NeoPanel
                  key={label}
                  shadow={7}
                  style={{
                    background: [C.wash, C.both, C.clarify][i],
                    color: C.ink,
                    padding: isV ? "18px 24px" : "20px 38px",
                    textAlign: "center",
                    minWidth: isV ? 270 : 300,
                    opacity: p,
                    transform: `scale(${0.78 + 0.22 * p})`,
                  }}
                >
                  <div style={{ fontSize: isV ? 88 : 94, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1 }}>
                    {val}
                  </div>
                  <div style={{ ...MONO, fontSize: isV ? 20 : 20, fontWeight: 700, marginTop: 6 }}>{label}</div>
                </NeoPanel>
              );
            })}
          </div>

          <NeoPanel
            dark
            shadow={8}
            style={{
              background: C.nightInk,
              padding: isV ? "20px 26px" : "22px 36px",
              minWidth: isV ? 880 : 940,
            }}
          >
            <div style={{ ...MONO, fontSize: isV ? 30 : 36, fontWeight: 700, color: C.both, display: "flex", alignItems: "center" }}>
              <span style={{ color: C.wash, marginRight: 14 }}>TRY LIVE ▸</span>
              <span>{url.slice(0, typed)}</span>
              <span
                style={{
                  display: "inline-block",
                  width: 14,
                  height: 36,
                  background: C.wash,
                  marginLeft: 6,
                  opacity: Math.floor(f / 14) % 2 ? 1 : 0.2,
                }}
              />
            </div>
          </NeoPanel>

          <div
            style={{
              ...MONO,
              fontSize: isV ? 26 : 25,
              fontWeight: 700,
              color: C.ink,
              background: C.both,
              border: `3px solid ${C.ink}`,
              boxShadow: `5px 5px 0 ${C.ink}`,
              padding: "10px 24px",
              borderRadius: 10,
              opacity: ctaPop,
              transform: `translateY(${(1 - ctaPop) * 14}px)`,
            }}
          >
            OPEN SOURCE · {BRAND.cta.repo}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
