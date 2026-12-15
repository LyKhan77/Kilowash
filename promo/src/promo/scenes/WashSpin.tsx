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

const STAGES = [
  "01 // FILLING WATER",
  "02 // RMBG-1.4 AI SCRUB",
  "03 // RINSING DIRTY BG",
  "04 // HIGH-SPEED SPIN",
  "05 // HANGING TO DRY",
];

export const WashSpin: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (r: number) => Math.round(dur * r);

  const tDrop = at(0.14);
  const tPod = at(0.28);
  const tStart = at(0.42);
  const tSpinEnd = at(0.76);
  const tReceipt = at(0.78);

  const dropP = pop(f, fps, tDrop, 13);
  const podSelected = f >= tPod;
  const started = f >= tStart;
  const done = f >= tReceipt;

  const spinProg = ease(f, tStart, tSpinEnd, 0, 1);
  const stageIdx = Math.min(STAGES.length - 1, Math.floor(spinProg * STAGES.length));
  const drumAngle = started && !done ? ease(f, tStart, tSpinEnd, 0, 1080) : 0;
  const scanY = started && !done ? ((f - tStart) * 5.2) % 240 : -40;
  const bgRemoved = spinProg > 0.45;
  const receiptPop = pop(f, fps, tReceipt, 12);

  // Cursor targets in 920px logical stage space
  const cur = track(f, [
    [0, 110, 560],
    [tDrop, 230, 290],
    [tPod, 665, 135],
    [tStart, 710, 420],
    [at(0.84), 760, 460],
  ]);
  const clickRipple = Math.max(rip(f, tDrop), rip(f, tPod), rip(f, tStart));

  return (
    <ChapterFrame
      num={num}
      label="Wash + Spin"
      accent={C.wash}
      title="Cut out & hit your MB cap."
      sub="RMBG-1.4 AI runs in a Web Worker — zero server uploads."
    >
      <Sfx name="sfx_latch" at={tDrop} vol={0.48} />
      <Sfx name="sfx_dial" at={tPod} vol={0.55} />
      <Sfx name="sfx_click" at={tStart} vol={0.58} />
      <Sfx name="sfx_spin" at={tStart + 4} vol={0.34} dur={Math.max(30, tSpinEnd - tStart)} />
      <Sfx name="sfx_chime" at={tReceipt} vol={0.46} />

      <NeoPanel shadow={10} style={{ background: C.machine, padding: 26 }}>
        {/* Top KW-01 Machine Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `3px solid ${C.ink}`,
            paddingBottom: 14,
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ ...MONO, fontSize: 22, fontWeight: 700 }}>MODEL KW-01</span>
            <span
              style={{
                ...MONO,
                fontSize: 18,
                fontWeight: 700,
                background: C.ink,
                color: C.wash,
                padding: "4px 12px",
                borderRadius: 6,
              }}
            >
              RMBG-1.4 · WEBGPU FP16
            </span>
          </div>
          <span style={{ ...MONO, fontSize: 19, fontWeight: 700, color: C.muted }}>IMG · GIF · VID · PDF</span>
        </div>

        {/* Main 2-column washer stage */}
        <div style={{ display: "flex", gap: 26, alignItems: "stretch" }}>
          {/* Left: Circular Front-Load Drum */}
          <div
            style={{
              width: 390,
              flex: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: C.panel,
              border: `3.5px solid ${C.ink}`,
              borderRadius: 16,
              padding: 20,
              position: "relative",
            }}
          >
            <div
              style={{
                width: 310,
                height: 310,
                borderRadius: "50%",
                border: `12px solid ${C.ink}`,
                boxShadow: `inset 0 0 0 8px ${started ? C.wash : C.machineSide}`,
                overflow: "hidden",
                position: "relative",
                display: "grid",
                placeItems: "center",
                ...(bgRemoved ? CHECKERBOARD : { background: "#FFFDF8" }),
              }}
            >
              {/* Loaded sneaker rotating during spin */}
              <div
                style={{
                  transform: `scale(${0.4 + 0.6 * dropP}) rotate(${drumAngle}deg)`,
                  opacity: dropP,
                }}
              >
                <SneakerArt size={220} showBg={!bgRemoved} />
              </div>

              {/* Cyan AI laser scan bar */}
              {started && !done && (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: scanY,
                    height: 8,
                    background: C.wash,
                    boxShadow: `0 0 20px 6px ${C.wash}`,
                  }}
                />
              )}

              {/* Water suds rim during cycle */}
              {started && !done && (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${28 + Math.sin(f * 0.35) * 8}%`,
                    background: "rgba(0, 229, 255, 0.24)",
                    borderTop: `3px solid ${C.wash}`,
                  }}
                />
              )}
            </div>

            <div
              style={{
                ...MONO,
                marginTop: 14,
                fontSize: 20,
                fontWeight: 700,
                background: C.card,
                border: `2.5px solid ${C.ink}`,
                padding: "6px 14px",
                borderRadius: 8,
              }}
            >
              sneaker-drop-raw.png · 4.82 MB
            </div>
          </div>

          {/* Right: Dispenser Pods, Target Scale, START & Care Tag */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            {/* Detergent Pods */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ ...MONO, fontSize: 18, fontWeight: 700, color: C.muted }}>01 // DETERGENT POD</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <NeoChip accent={C.wash} active={!podSelected} size={20}>WASH • BG AI</NeoChip>
                <NeoChip accent={C.both} active={podSelected} size={20}>BOTH • FULL CYCLE</NeoChip>
              </div>
            </div>

            {/* Digital Target-MB Scale */}
            <div
              style={{
                background: C.ink,
                color: C.both,
                border: `3px solid ${C.ink}`,
                borderRadius: 12,
                padding: "14px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ ...MONO, fontSize: 16, color: C.wash, fontWeight: 700 }}>TARGET MB LIMIT</div>
                <div style={{ ...MONO, fontSize: 34, fontWeight: 700, marginTop: 2 }}>0.50 MB</div>
              </div>
              <div style={{ ...MONO, fontSize: 19, fontWeight: 700, color: C.machine, textAlign: "right" }}>
                <div>WEBP ALPHA</div>
                <div style={{ fontSize: 16, color: C.wash }}>BUDGET 98%</div>
              </div>
            </div>

            {/* Progress LED or Care Tag Result */}
            {!done ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div
                  style={{
                    ...MONO,
                    background: C.subtle,
                    border: `3px solid ${C.ink}`,
                    borderRadius: 10,
                    padding: "12px 16px",
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
                    <span>{started ? STAGES[stageIdx] : "READY TO LOAD"}</span>
                    <span>{started ? `${Math.round(spinProg * 100)}%` : "0%"}</span>
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      height: 14,
                      borderRadius: 6,
                      border: `2.5px solid ${C.ink}`,
                      background: C.card,
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ width: `${Math.round(spinProg * 100)}%`, height: "100%", background: C.wash }} />
                  </div>
                </div>
                <NeoBtn accent={C.both} down={pressed(f, tStart, 10)} size={24} style={{ width: "100%" }}>
                  ▶ START CYCLE
                </NeoBtn>
              </div>
            ) : (
              <div
                style={{
                  background: C.clarify,
                  border: `3.5px solid ${C.ink}`,
                  boxShadow: `6px 6px 0 ${C.ink}`,
                  borderRadius: 12,
                  padding: "16px 20px",
                  transform: `scale(${0.8 + 0.2 * receiptPop})`,
                  opacity: receiptPop,
                }}
              >
                <div style={{ ...MONO, fontSize: 18, fontWeight: 700 }}>CARE TAG // DRYING LINE READY</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 6 }}>
                  <span style={{ ...MONO, fontSize: 34, fontWeight: 700 }}>0.46 MB</span>
                  <span
                    style={{
                      ...MONO,
                      fontSize: 22,
                      fontWeight: 700,
                      background: C.ink,
                      color: C.both,
                      padding: "4px 12px",
                      borderRadius: 6,
                    }}
                  >
                    −90.5% SAVED
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <Cursor x={cur.x} y={cur.y} ripple={clickRipple} opacity={done ? 0 : 1} accent={C.spin} />
      </NeoPanel>
    </ChapterFrame>
  );
};
