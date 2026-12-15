import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  ChapterFrame,
  CHECKERBOARD,
  Cursor,
  MONO,
  NeoBtn,
  NeoChip,
  NeoPanel,
  Sfx,
  SneakerArt,
  type SceneProps,
} from "../kit";
import { C, ease, pop, pressed, rip, track } from "../theme";

export const DryingStudio: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (r: number) => Math.round(dur * r);

  const tArm = at(0.16);
  const tBrushStart = at(0.28);
  const tBrushEnd = at(0.42);
  const tSticker = at(0.54);
  const tShadow = at(0.66);
  const tCopy = at(0.8);

  const armed = f >= tArm && f < tSticker;
  const speckErased = f >= at(0.37);
  const stickerOn = f >= tSticker;
  const shadowOn = f >= tShadow;
  const copied = f >= tCopy;
  const copiedPop = pop(f, fps, tCopy, 11);

  // Subtle clothesline sway pauses while Touch-Up brush is armed (exact app rule!)
  const sway = armed ? 0 : Math.sin(f * 0.08) * 2.2;

  const cur = track(f, [
    [0, 120, 480],
    [tArm, 155, 435],
    [tBrushStart, 475, 165],
    [tBrushEnd, 525, 205],
    [tSticker, 710, 185],
    [tShadow, 710, 260],
    [tCopy, 725, 376],
  ]);

  const brushCircle = f >= tBrushStart && f <= tBrushEnd;
  const clickRipple = Math.max(rip(f, tArm), rip(f, tSticker), rip(f, tShadow), rip(f, tCopy));

  return (
    <ChapterFrame
      num={num}
      label="Drying Studio"
      accent={C.both}
      title="Fix edges. Style for export."
      sub="Spot Bleach, Fabric Patch, sticker outlines & clipboard PNG."
    >
      <Sfx name="sfx_click" at={tArm} vol={0.5} />
      <Sfx name="sfx_brush" at={tBrushStart} vol={0.55} dur={32} />
      <Sfx name="sfx_click" at={tSticker} vol={0.52} />
      <Sfx name="sfx_click" at={tShadow} vol={0.52} />
      <Sfx name="sfx_pop" at={tCopy} vol={0.55} />

      <NeoPanel shadow={10} style={{ background: C.machine, padding: 26 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <span style={{ ...MONO, fontSize: 21, fontWeight: 700 }}>02 // DRYING LINE &amp; HANGER STUDIO</span>
          <span
            style={{
              ...MONO,
              fontSize: 18,
              fontWeight: 700,
              background: armed ? C.spin : C.ink,
              color: armed ? C.ink : C.both,
              padding: "4px 12px",
              borderRadius: 6,
            }}
          >
            {armed ? "TOUCH-UP // BLEACH ARMED" : "SWAY LOCK READY"}
          </span>
        </div>

        <div style={{ display: "flex", gap: 24, alignItems: "stretch" }}>
          {/* Left: Clothesline Preview + Touch-Up Shelf */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                height: 315,
                borderRadius: 14,
                border: `3.5px solid ${C.ink}`,
                ...CHECKERBOARD,
                position: "relative",
                overflow: "hidden",
                display: "grid",
                placeItems: "center",
              }}
            >
              {/* Clothesline wire + 2 wooden clothespins */}
              <div style={{ position: "absolute", top: 28, left: 0, right: 0, height: 4, background: C.ink }} />
              {[155, 365].map((px) => (
                <div
                  key={px}
                  style={{
                    position: "absolute",
                    top: 12,
                    left: px,
                    width: 18,
                    height: 36,
                    background: "#EAB308",
                    border: `2.5px solid ${C.ink}`,
                    borderRadius: 4,
                  }}
                />
              ))}

              {/* Hanging sneaker cutout */}
              <div style={{ marginTop: 22, transform: `rotate(${sway.toFixed(2)}deg)`, transformOrigin: "top center" }}>
                <SneakerArt
                  size={290}
                  showBg={false}
                  showSpeck={!speckErased}
                  stickerOutline={stickerOn}
                  dropShadow={shadowOn}
                />
              </div>

              {/* Active brush ring indicator */}
              {brushCircle && (
                <div
                  style={{
                    position: "absolute",
                    left: ease(f, tBrushStart, tBrushEnd, 365, 420),
                    top: ease(f, tBrushStart, tBrushEnd, 118, 160),
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    border: `4px solid ${C.spin}`,
                    background: "rgba(255,84,22,0.22)",
                    transform: "translate(-50%, -50%)",
                  }}
                />
              )}
            </div>

            {/* Spot Bleach & Fabric Patch Tool Shelf */}
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <NeoChip accent={C.spin} active={armed} size={20}>BLEACH −</NeoChip>
              <NeoChip accent={C.wash} active={false} size={20}>PATCH +</NeoChip>
              <div
                style={{
                  ...MONO,
                  marginLeft: "auto",
                  fontSize: 18,
                  fontWeight: 700,
                  color: C.muted,
                }}
              >
                BRUSH 28PX · 10× UNDO
              </div>
            </div>
          </div>

          {/* Right: Hanger Studio FX + Clipboard Export */}
          <div style={{ width: 315, flex: "none", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
            <div
              style={{
                background: C.card,
                border: `3px solid ${C.ink}`,
                borderRadius: 12,
                padding: 16,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ ...MONO, fontSize: 18, fontWeight: 700, color: C.muted }}>HANGER STUDIO // FX</div>
              <div
                style={{
                  ...MONO,
                  padding: "12px 14px",
                  borderRadius: 8,
                  border: `3px solid ${C.ink}`,
                  background: stickerOn ? C.both : C.subtle,
                  fontSize: 20,
                  fontWeight: 700,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>STICKER OUTLINE</span>
                <span>{stickerOn ? "ON" : "OFF"}</span>
              </div>
              <div
                style={{
                  ...MONO,
                  padding: "12px 14px",
                  borderRadius: 8,
                  border: `3px solid ${C.ink}`,
                  background: shadowOn ? C.wash : C.subtle,
                  fontSize: 20,
                  fontWeight: 700,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>DROP SHADOW</span>
                <span>{shadowOn ? "ON" : "OFF"}</span>
              </div>
            </div>

            {/* Export Actions */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <NeoBtn accent={copied ? C.clarify : C.both} down={pressed(f, tCopy, 10)} size={22} style={{ width: "100%" }}>
                {copied ? "✓ PNG COPIED" : "COPY PNG"}
              </NeoBtn>
              <div
                style={{
                  ...MONO,
                  fontSize: 18,
                  fontWeight: 700,
                  textAlign: "center",
                  color: copied ? C.ink : C.muted,
                  whiteSpace: "nowrap",
                  transform: `scale(${copied ? 0.92 + 0.08 * copiedPop : 1})`,
                }}
              >
                RECEIPT UPDATED · 0.44 MB
              </div>
            </div>
          </div>
        </div>

        <Cursor x={cur.x} y={cur.y} ripple={clickRipple} accent={C.spin} />
      </NeoPanel>
    </ChapterFrame>
  );
};
