import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop, ChapterFrame, Cursor, MONO, NeoChip, NeoPanel, Sfx, type SceneProps } from "../kit";
import { C, ease, pop, rip, track } from "../theme";

export const RoomUx: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (r: number) => Math.round(dur * r);

  const tFlip = at(0.34);
  const tGuide = at(0.56);
  const night = ease(f, tFlip, tFlip + 18, 0, 1);
  const isNight = night > 0.5;
  const guidePop = pop(f, fps, tGuide, 13);

  const cur = track(f, [
    [0, 180, 390],
    [tFlip, 770, 62],
    [tGuide, 555, 62],
  ]);

  return (
    <AbsoluteFill>
      {/* Own synchronized Backdrop so this scene smoothly morphs Day -> Night! */}
      <Backdrop night={night} />

      <Sfx name="sfx_switch" at={tFlip} vol={0.58} />
      <Sfx name="sfx_click" at={tGuide} vol={0.5} />

      <ChapterFrame
        num={num}
        label="24H Room UX"
        accent={isNight ? C.wash : C.both}
        title="Day or Night. Zero guesswork."
        sub="24H Neo-Brutalist room, 4-step tour & procedural audio."
        dark={isNight}
      >
        <NeoPanel dark={isNight} shadow={10} style={{ padding: 24 }}>
          {/* Simulated Top Laundromat Header Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 16,
              borderBottom: `3px solid ${isNight ? C.wash : C.ink}`,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                ...MONO,
                background: isNight ? C.nightInk : C.ink,
                color: isNight ? C.wash : C.both,
                border: `2.5px solid ${isNight ? C.wash : C.ink}`,
                boxShadow: isNight ? `0 0 18px rgba(0,229,255,0.45)` : "none",
                padding: "6px 14px",
                borderRadius: 8,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              KILOWASH // OPEN 24H
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <NeoChip accent={C.both} active={f >= tGuide} size={19}>? GUIDE</NeoChip>
              <NeoChip accent={C.clarify} active size={19}>SFX ON</NeoChip>
              {/* Animated Day/Night Shift pill */}
              <div
                style={{
                  ...MONO,
                  width: 158,
                  height: 46,
                  borderRadius: 999,
                  border: `3px solid ${isNight ? C.wash : C.ink}`,
                  background: isNight ? "#0F172A" : "#38BDF8",
                  padding: "0 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  color: isNight ? C.both : C.ink,
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                <span>{isNight ? "☾ NIGHT" : "☀ DAY"}</span>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    background: isNight ? C.wash : C.both,
                    border: `2.5px solid ${C.ink}`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* 2-Card Showcase: Care Guide / 4-Step Tour + Procedural Web Audio */}
          <div style={{ display: "flex", gap: 20 }}>
            {/* Care Guide + Spotlight Tour Card */}
            <div
              style={{
                flex: 1.25,
                background: isNight ? C.nightSubtle : C.subtle,
                border: `3px solid ${isNight ? C.wash : C.ink}`,
                borderRadius: 12,
                padding: 18,
                transform: `scale(${0.96 + 0.04 * guidePop})`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ ...MONO, fontSize: 19, fontWeight: 700, color: isNight ? C.wash : C.ink }}>
                  CARE GUIDE &amp; 4-STEP TOUR
                </span>
                <span
                  style={{
                    ...MONO,
                    background: C.spin,
                    color: C.ink,
                    border: `2px solid ${C.ink}`,
                    padding: "2px 10px",
                    borderRadius: 6,
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  NEW: PDF
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, ...MONO, fontSize: 18 }}>
                {[
                  ["01", "BASKET", "Drop files or click MEME / BLUR / PDF tags"],
                  ["02", "WALL RACK", "Pick cycle pod + live mode hints"],
                  ["03", "KW-01 DRUM", "Press START — 100% browser workers"],
                  ["04", "OUTPUT", "Drying Line Studio or PDF Pickup"],
                ].map(([n, k, d]) => (
                  <div
                    key={n}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background: isNight ? C.nightCard : C.card,
                      border: `2.5px solid ${isNight ? "rgba(148,163,184,0.35)" : C.ink}`,
                      borderRadius: 8,
                      padding: "8px 12px",
                    }}
                  >
                    <span style={{ background: C.both, color: C.ink, padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>
                      {n}
                    </span>
                    <strong style={{ minWidth: 96 }}>{k}</strong>
                    <span style={{ fontSize: 16, color: isNight ? C.nightMuted : C.muted }}>{d}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Procedural Audio & 3D Operator Card */}
            <div
              style={{
                flex: 0.75,
                background: isNight ? C.nightSubtle : C.subtle,
                border: `3px solid ${isNight ? C.both : C.ink}`,
                borderRadius: 12,
                padding: 18,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div style={{ ...MONO, fontSize: 18, fontWeight: 700, color: isNight ? C.both : C.ink }}>
                WEB AUDIO SFX
              </div>
              {/* Live procedural waveform bars */}
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: 118, gap: 8, padding: "8px 0" }}>
                {Array.from({ length: 10 }, (_, i) => {
                  const h = 24 + Math.abs(Math.sin(f * 0.22 + i * 0.75)) * 86;
                  return (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${h.toFixed(0)}px`,
                        background: i % 2 === 0 ? C.wash : C.both,
                        border: `2.5px solid ${C.ink}`,
                        borderRadius: 4,
                      }}
                    />
                  );
                })}
              </div>
              <div style={{ ...MONO, fontSize: 17, color: isNight ? C.nightMuted : C.muted, lineHeight: 1.4 }}>
                Zero audio files · Mechanical clicks, spin hum &amp; chime.
              </div>
            </div>
          </div>

          <Cursor x={cur.x} y={cur.y} ripple={Math.max(rip(f, tFlip), rip(f, tGuide))} accent={C.wash} />
        </NeoPanel>
      </ChapterFrame>
    </AbsoluteFill>
  );
};
