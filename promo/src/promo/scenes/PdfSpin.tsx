import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChapterFrame, Cursor, MONO, NeoBtn, NeoChip, NeoPanel, Sfx, type SceneProps } from "../kit";
import { C, ease, pop, pressed, rip, track } from "../theme";

export const PdfSpin: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (r: number) => Math.round(dur * r);

  const tBytes = at(0.18);
  const tTypeStart = at(0.24);
  const tTypeEnd = at(0.42);
  const tStart = at(0.48);
  const tPickup = at(0.66);
  const tStamp = at(0.74);

  const isBytes = f >= tBytes;
  const targetStr = "2000000";
  const typedCount = Math.floor(ease(f, tTypeStart, tTypeEnd, 0, targetStr.length));
  const spinning = f >= tStart && f < tPickup;
  const showPickup = f >= tPickup;
  const spinProg = ease(f, tStart, tPickup, 0, 1);
  const pickupPop = pop(f, fps, tPickup, 13);
  const stampPop = pop(f, fps, tStamp, 9);

  const cur = track(f, [
    [0, 140, 440],
    [tBytes, 515, 198],
    [tStart, 745, 395],
    [tPickup, 745, 435],
  ]);

  return (
    <ChapterFrame
      num={num}
      label="PDF Spin · New"
      accent={C.spin}
      title="Shrink PDFs to exact bytes."
      sub="Target MB or exact byte cap. Page preview at Pickup Counter."
    >
      <Sfx name="sfx_click" at={tBytes} vol={0.54} />
      <Sfx name="sfx_click" at={tStart} vol={0.58} />
      <Sfx name="sfx_spin" at={tStart + 3} vol={0.28} dur={Math.max(24, tPickup - tStart)} />
      <Sfx name="sfx_stamp" at={tStamp} vol={0.62} />
      <Sfx name="sfx_chime" at={tStamp + 6} vol={0.44} />

      <NeoPanel shadow={10} style={{ background: C.machine, padding: 26 }}>
        {!showPickup ? (
          /* Phase 1: Washer PDF Spin configuration */
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <NeoChip accent={C.spin} active size={21}>PDF SPIN // DEDICATED WORKER</NeoChip>
              <span style={{ ...MONO, fontSize: 19, fontWeight: 700, color: C.muted }}>STATIC PDF · ZERO UPLOADS</span>
            </div>

            {/* Loaded PDF Card */}
            <div
              style={{
                background: C.card,
                border: `3.5px solid ${C.ink}`,
                borderRadius: 12,
                padding: "18px 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div
                  style={{
                    ...MONO,
                    width: 68,
                    height: 82,
                    borderRadius: 8,
                    background: C.spin,
                    border: `3px solid ${C.ink}`,
                    boxShadow: `4px 4px 0 ${C.ink}`,
                    display: "grid",
                    placeItems: "center",
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  PDF
                </div>
                <div>
                  <div style={{ ...MONO, fontSize: 24, fontWeight: 700 }}>portfolio-brochure-2026.pdf</div>
                  <div style={{ ...MONO, fontSize: 20, color: C.muted, marginTop: 4 }}>
                    14 PAGES · ORIGINAL 6.61 MB (6,612,948 bytes)
                  </div>
                </div>
              </div>
            </div>

            {/* MB vs Exact BYTES target input */}
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div
                style={{
                  flex: 1,
                  background: C.ink,
                  color: C.both,
                  borderRadius: 12,
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ ...MONO, fontSize: 16, color: C.wash, fontWeight: 700 }}>EXACT UPLOAD CAP</div>
                  <div style={{ ...MONO, fontSize: 34, fontWeight: 700, marginTop: 2 }}>
                    {isBytes ? (targetStr.slice(0, typedCount) || "2000000") : "2.00"}
                    <span style={{ fontSize: 22, color: C.machine, marginLeft: 10 }}>{isBytes ? "BYTES" : "MB"}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <NeoChip accent={C.both} active={!isBytes} size={20}>MB</NeoChip>
                  <NeoChip accent={C.wash} active={isBytes} size={20}>BYTES</NeoChip>
                </div>
              </div>
            </div>

            {/* Spin Progress + START */}
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div
                style={{
                  flex: 1,
                  background: C.subtle,
                  border: `3px solid ${C.ink}`,
                  borderRadius: 10,
                  padding: "12px 16px",
                }}
              >
                <div style={{ ...MONO, fontSize: 18, fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
                  <span>{spinning ? "COMPRESSING PDF WORKER..." : "98% ENCODING BUDGET LOCKED"}</span>
                  <span>{spinning ? `${Math.round(spinProg * 100)}%` : "READY"}</span>
                </div>
                <div style={{ marginTop: 8, height: 14, borderRadius: 6, border: `2.5px solid ${C.ink}`, background: C.card, overflow: "hidden" }}>
                  <div style={{ width: `${Math.round(spinProg * 100)}%`, height: "100%", background: C.spin }} />
                </div>
              </div>
              <NeoBtn accent={C.spin} down={pressed(f, tStart, 10)} size={23}>▶ START</NeoBtn>
            </div>
          </div>
        ) : (
          /* Phase 2: Pickup Counter Receipt & Page Preview */
          <div style={{ opacity: pickupPop, transform: `scale(${0.92 + 0.08 * pickupPop})` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span style={{ ...MONO, fontSize: 23, fontWeight: 700 }}>02 // PICKUP COUNTER</span>
              <span
                style={{
                  ...MONO,
                  fontSize: 18,
                  fontWeight: 700,
                  background: C.ink,
                  color: C.clarify,
                  padding: "5px 14px",
                  borderRadius: 6,
                }}
              >
                SPIN COMPLETE
              </span>
            </div>

            <div style={{ display: "flex", gap: 22 }}>
              {/* Left: Brochure Page Preview Thumbnail */}
              <div
                style={{
                  width: 340,
                  flex: "none",
                  background: C.subtle,
                  border: `3.5px solid ${C.ink}`,
                  borderRadius: 12,
                  padding: 16,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    height: 245,
                    background: "#FFFFFF",
                    border: `3px solid ${C.ink}`,
                    borderRadius: 8,
                    padding: 16,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", ...MONO, fontSize: 15, fontWeight: 700 }}>
                    <span>PAGE 01 / 14</span>
                    <span style={{ color: C.spin }}>ZOOM 150%</span>
                  </div>
                  <div style={{ height: 100, borderRadius: 6, background: `linear-gradient(135deg, ${C.wash}, ${C.both})`, border: `2.5px solid ${C.ink}` }} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ height: 10, width: "86%", background: C.ink, borderRadius: 3 }} />
                    <div style={{ height: 10, width: "64%", background: "#94A3B8", borderRadius: 3 }} />
                  </div>
                </div>
                <NeoBtn accent={C.both} size={19} style={{ width: "100%" }}>PREVIEW PDF · 14 PAGES</NeoBtn>
              </div>

              {/* Right: Exact-Byte Care Tag */}
              <div
                style={{
                  flex: 1,
                  background: C.card,
                  border: `3.5px solid ${C.ink}`,
                  boxShadow: `6px 6px 0 ${C.ink}`,
                  borderRadius: 12,
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ ...MONO, fontSize: 22, fontWeight: 700 }}>CARE TAG</span>
                  <div
                    style={{
                      ...MONO,
                      background: C.clarify,
                      border: `3px solid ${C.ink}`,
                      boxShadow: `4px 4px 0 ${C.ink}`,
                      padding: "6px 14px",
                      borderRadius: 8,
                      fontSize: 20,
                      fontWeight: 700,
                      transform: `scale(${0.4 + 0.6 * stampPop}) rotate(-3deg)`,
                      opacity: stampPop,
                    }}
                  >
                    ✓ TARGET MET
                  </div>
                </div>

                <div style={{ ...MONO, display: "flex", flexDirection: "column", gap: 10, fontSize: 21, margin: "12px 0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: C.muted }}>ORIGINAL</span>
                    <strong>6.61 MB</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: C.muted }}>TARGET CAP</span>
                    <strong>2,000,000 B</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", color: C.spin }}>
                    <span>FINAL SIZE</span>
                    <strong>1,532,533 B (1.46 MB)</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: C.muted }}>SAVED</span>
                    <strong style={{ color: "#15803D" }}>−76.8%</strong>
                  </div>
                </div>

                <NeoBtn accent={C.clarify} size={21} style={{ width: "100%" }}>↓ DOWNLOAD PDF</NeoBtn>
              </div>
            </div>
          </div>
        )}

        <Cursor x={cur.x} y={cur.y} ripple={Math.max(rip(f, tBytes), rip(f, tStart))} opacity={showPickup ? 0 : 1} accent={C.spin} />
      </NeoPanel>
    </ChapterFrame>
  );
};
