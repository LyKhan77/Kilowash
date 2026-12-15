import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChapterFrame, Cursor, MONO, NeoChip, NeoPanel, Sfx, type SceneProps } from "../kit";
import { C, ease, pop, rip, track } from "../theme";

/** Crisp geometric Swiss poster rendered both blurry (Before) and razor-sharp (After 4x). */
const SwissPoster: React.FC<{ blurry?: boolean }> = ({ blurry = false }) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      background: "#1E293B",
      padding: 26,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      filter: blurry ? "blur(6.5px) contrast(0.82)" : undefined,
      transform: blurry ? "scale(1.03)" : undefined,
    }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ ...MONO, fontSize: 18, fontWeight: 700, color: C.both }}>EXPO // 24H</span>
      <span style={{ ...MONO, fontSize: 18, fontWeight: 700, color: C.wash }}>NO. 04</span>
    </div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
      <div>
        <div style={{ fontSize: 56, fontWeight: 800, color: "#FFFDF8", lineHeight: 0.92, letterSpacing: "-0.04em" }}>
          SWISS
          <br />
          PRINT
        </div>
        <div style={{ ...MONO, fontSize: 19, color: C.clarify, marginTop: 10, fontWeight: 700 }}>
          VECTOR-GRADE EDGES
        </div>
      </div>
      <svg width="175" height="175" viewBox="0 0 180 180">
        <circle cx="90" cy="90" r="76" fill={C.spin} stroke="#FFFDF8" strokeWidth="6" />
        <polygon points="90,26 150,136 30,136" fill={C.both} stroke={C.ink} strokeWidth="6" />
        <circle cx="90" cy="100" r="24" fill={C.wash} stroke={C.ink} strokeWidth="5" />
      </svg>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", borderTop: "3px solid rgba(255,255,255,0.28)", paddingTop: 10 }}>
      <span style={{ ...MONO, fontSize: 17, color: "#CBD5E1" }}>vintage-poster-blur.jpg</span>
      <span style={{ ...MONO, fontSize: 17, color: C.both, fontWeight: 700 }}>1920 × 2560</span>
    </div>
  </div>
);

export const Clarify: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (r: number) => Math.round(dur * r);

  const tMode = at(0.18);
  const tWipeStart = at(0.32);
  const tWipeEnd = at(0.74);
  const tStack = at(0.76);

  const modeOn = f >= tMode;
  const splitPct = ease(f, tWipeStart, tWipeEnd, 14, 86);
  const stackPop = pop(f, fps, tStack, 12);

  const cur = track(f, [
    [0, 120, 440],
    [tMode, 250, 88],
    [tWipeStart, 145, 295],
    [tWipeEnd, 755, 295],
  ]);

  return (
    <ChapterFrame
      num={num}
      label="Clarify HD 4×"
      accent={C.clarify}
      title="Rescue blurry shots locally."
      sub="Steam DSP or AI 4× upscale — stackable with Wash & Spin."
    >
      <Sfx name="sfx_dial" at={tMode} vol={0.54} />
      <Sfx name="sfx_wipe" at={tWipeStart} vol={0.34} dur={34} />
      <Sfx name="sfx_pop" at={tStack} vol={0.5} />

      <NeoPanel shadow={10} style={{ background: C.machine, padding: 24 }}>
        {/* Top Clarify controls */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <NeoChip accent={C.clarify} active={modeOn} size={20}>CLARIFY • HD 4X</NeoChip>
            <NeoChip accent={C.both} active={false} size={20}>STEAM DSP</NeoChip>
          </div>
          <div
            style={{
              ...MONO,
              fontSize: 19,
              fontWeight: 700,
              background: C.ink,
              color: C.clarify,
              padding: "6px 14px",
              borderRadius: 8,
            }}
          >
            480×640 → 1920×2560 (4×)
          </div>
        </div>

        {/* Interactive Before/After Split Comparison Stage */}
        <div
          style={{
            height: 330,
            borderRadius: 14,
            border: `4px solid ${C.ink}`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Base layer: Blurry Before */}
          <div style={{ position: "absolute", inset: 0 }}>
            <SwissPoster blurry />
          </div>

          {/* Revealed layer: Razor-Sharp After 4x */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              clipPath: `inset(0 ${(100 - splitPct).toFixed(2)}% 0 0)`,
            }}
          >
            <SwissPoster blurry={false} />
          </div>

          {/* Vertical Split Handle */}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${splitPct.toFixed(2)}%`,
              width: 5,
              background: C.clarify,
              boxShadow: `0 0 0 2.5px ${C.ink}`,
            }}
          >
            <div
              style={{
                ...MONO,
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: C.clarify,
                border: `3.5px solid ${C.ink}`,
                display: "grid",
                placeItems: "center",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              ↔
            </div>
          </div>

          {/* Corner Labels */}
          <div
            style={{
              ...MONO,
              position: "absolute",
              top: 14,
              left: 16,
              background: C.clarify,
              border: `2.5px solid ${C.ink}`,
              padding: "4px 12px",
              borderRadius: 6,
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            AFTER · AI 4×
          </div>
          <div
            style={{
              ...MONO,
              position: "absolute",
              top: 14,
              right: 16,
              background: C.ink,
              color: "#FFFDF8",
              padding: "4px 12px",
              borderRadius: 6,
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            BEFORE · BLURRY
          </div>
        </div>

        {/* Stackable pipeline pills */}
        <div
          style={{
            marginTop: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: 0.35 + 0.65 * stackPop,
            transform: `translateY(${(1 - stackPop) * 12}px)`,
          }}
        >
          <span style={{ ...MONO, fontSize: 19, fontWeight: 700, color: C.muted }}>STACKABLE WITH:</span>
          <div style={{ display: "flex", gap: 10 }}>
            <NeoChip accent={C.wash} active={f >= tStack} size={19}>+ BG AI</NeoChip>
            <NeoChip accent={C.spin} active={f >= tStack} size={19}>+ TARGET MB</NeoChip>
          </div>
        </div>

        <Cursor x={cur.x} y={cur.y} ripple={rip(f, tMode)} accent={C.clarify} />
      </NeoPanel>
    </ChapterFrame>
  );
};
