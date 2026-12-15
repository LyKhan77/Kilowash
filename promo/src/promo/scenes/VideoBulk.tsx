import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChapterFrame, CHECKERBOARD, MONO, NeoBtn, NeoChip, NeoPanel, Sfx, type SceneProps } from "../kit";
import { C, ease, pop } from "../theme";

export const VideoBulk: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (r: number) => Math.round(dur * r);

  const trimRight = ease(f, at(0.14), at(0.45), 95, 76);
  const doneCount = Math.min(12, Math.floor(ease(f, at(0.18), at(0.76), 1, 12.99)));
  const zipReady = f >= at(0.78);
  const zipPop = pop(f, fps, at(0.78), 11);
  const bounceY = Math.abs(Math.sin(f * 0.24)) * -20;

  return (
    <ChapterFrame
      num={num}
      label="GIF & Bulk ZIP"
      accent={C.wash}
      title="Animated GIFs & 12-file batches."
      sub="Up to 8s video/GIF cutouts and 12-image ZIP exports."
    >
      <Sfx name="sfx_pop" at={at(0.24)} vol={0.36} />
      <Sfx name="sfx_pop" at={at(0.48)} vol={0.4} />
      <Sfx name="sfx_chime" at={at(0.78)} vol={0.48} />

      <div style={{ display: "flex", gap: 22, alignItems: "stretch" }}>
        {/* Left Panel: Video/GIF Trimmer + Cutout */}
        <NeoPanel shadow={9} style={{ flex: 1, background: C.machine, padding: 22, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <NeoChip accent={C.wash} active size={18}>MEME VID · GIF</NeoChip>
            <span style={{ ...MONO, fontSize: 18, fontWeight: 700, color: C.muted }}>≤ 8s · 12 FPS</span>
          </div>

          {/* Animated cat cutout preview */}
          <div
            style={{
              height: 205,
              borderRadius: 12,
              border: `3.5px solid ${C.ink}`,
              ...CHECKERBOARD,
              display: "grid",
              placeItems: "center",
              position: "relative",
            }}
          >
            <svg width="150" height="145" viewBox="0 0 160 150" style={{ transform: `translateY(${bounceY.toFixed(1)}px)` }}>
              {/* Cute Neo-Brutalist geometric cat */}
              <polygon points="34,58 46,16 74,46" fill={C.both} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />
              <polygon points="126,58 114,16 86,46" fill={C.both} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />
              <rect x="30" y="44" width="100" height="84" rx="22" fill={C.both} stroke={C.ink} strokeWidth="6" />
              <circle cx="62" cy="80" r="8" fill={C.ink} />
              <circle cx="98" cy="80" r="8" fill={C.ink} />
              <polygon points="80,88 73,98 87,98" fill={C.spin} stroke={C.ink} strokeWidth="3" />
              <rect x="44" y="106" width="72" height="10" rx="5" fill={C.wash} stroke={C.ink} strokeWidth="3" />
            </svg>
            <div
              style={{
                ...MONO,
                position: "absolute",
                bottom: 8,
                left: 10,
                background: C.ink,
                color: C.wash,
                padding: "3px 10px",
                borderRadius: 6,
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              TIGHT SUBJECT 50%
            </div>
          </div>

          {/* Trim bar */}
          <div>
            <div style={{ ...MONO, fontSize: 17, fontWeight: 700, display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span>cat-reaction-clip.mp4</span>
              <span>0.0s — 6.2s</span>
            </div>
            <div style={{ height: 22, borderRadius: 8, border: `3px solid ${C.ink}`, background: C.subtle, position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  left: "4%",
                  width: `${(trimRight - 4).toFixed(1)}%`,
                  top: 0,
                  bottom: 0,
                  background: C.wash,
                  borderRight: `4px solid ${C.ink}`,
                }}
              />
            </div>
          </div>

          <div
            style={{
              ...MONO,
              background: C.both,
              border: `3px solid ${C.ink}`,
              borderRadius: 10,
              padding: "10px 14px",
              fontSize: 19,
              fontWeight: 700,
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>GIF ALPHA</span>
            <span>8.4 MB → 0.78 MB</span>
          </div>
        </NeoPanel>

        {/* Right Panel: Bulk Basket 12-Image Queue -> ZIP */}
        <NeoPanel shadow={9} style={{ flex: 1, background: C.machine, padding: 22, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <NeoChip accent={C.both} active size={18}>BULK BASKET</NeoChip>
            <span style={{ ...MONO, fontSize: 20, fontWeight: 700 }}>{doneCount} / 12 DONE</span>
          </div>

          {/* 4x3 Grid of 12 Batch Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {Array.from({ length: 12 }, (_, idx) => {
              const ready = idx < doneCount;
              return (
                <div
                  key={idx}
                  style={{
                    height: 74,
                    borderRadius: 8,
                    border: `3px solid ${C.ink}`,
                    background: ready ? C.clarify : C.subtle,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    ...MONO,
                    fontSize: 18,
                    fontWeight: 700,
                  }}
                >
                  <span>#{String(idx + 1).padStart(2, "0")}</span>
                  <span style={{ fontSize: 15 }}>{ready ? "✓ OK" : "..."}</span>
                </div>
              );
            })}
          </div>

          <div style={{ transform: `scale(${zipReady ? 0.92 + 0.08 * zipPop : 1})` }}>
            <NeoBtn accent={zipReady ? C.clarify : C.subtle} size={20} style={{ width: "100%" }}>
              {zipReady ? "↓ kilowash-batch-12.zip" : "SEQUENTIAL WORKER QUEUE..."}
            </NeoBtn>
          </div>
        </NeoPanel>
      </div>
    </ChapterFrame>
  );
};
