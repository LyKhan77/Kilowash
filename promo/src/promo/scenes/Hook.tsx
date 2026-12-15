import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../brand";
import { MONO, Sfx, useIsV, type SceneProps } from "../kit";
import { C, ease, pop } from "../theme";

/** Generic pain-point chaos cards (never imitating any real competitor). */
const ChaosCard: React.FC<{ f: number; idx: number }> = ({ f, idx }) => {
  if (idx === 0) {
    return (
      <div
        style={{
          width: 340,
          background: C.card,
          border: `3.5px solid ${C.ink}`,
          boxShadow: `6px 6px 0 ${C.ink}`,
          borderRadius: 12,
          padding: 16,
        }}
      >
        <div style={{ ...MONO, display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700, color: C.muted }}>
          <span>POPUP AD</span>
          <span>✕</span>
        </div>
        <div
          style={{
            marginTop: 10,
            height: 74,
            borderRadius: 8,
            border: `2.5px solid ${C.ink}`,
            background: `repeating-linear-gradient(45deg, ${C.both} 0 14px, ${C.machine} 14px 28px)`,
            display: "grid",
            placeItems: "center",
            fontWeight: 800,
            fontSize: 22,
          }}
        >
          FREE* DOWNLOAD!!
        </div>
      </div>
    );
  }
  if (idx === 1) {
    const blink = Math.floor(f / 6) % 2 === 0;
    return (
      <div
        style={{
          width: 350,
          background: blink ? "#FEE2E2" : C.card,
          border: `3.5px solid ${C.ink}`,
          boxShadow: `6px 6px 0 ${C.ink}`,
          borderRadius: 12,
          padding: 18,
        }}
      >
        <div style={{ ...MONO, fontSize: 17, fontWeight: 700, color: C.spin }}>⚠ UPLOAD REJECTED</div>
        <div style={{ fontSize: 23, fontWeight: 800, marginTop: 6 }}>File exceeds 2.00 MB limit</div>
      </div>
    );
  }
  return (
    <div
      style={{
        width: 340,
        background: C.card,
        border: `3.5px solid ${C.ink}`,
        boxShadow: `6px 6px 0 ${C.ink}`,
        borderRadius: 12,
        padding: 16,
      }}
    >
      <div style={{ ...MONO, fontSize: 16, fontWeight: 700, color: C.muted }}>CLOUD_QUEUE // WAIT 42s</div>
      <div style={{ marginTop: 10, height: 18, borderRadius: 6, border: `2.5px solid ${C.ink}`, background: C.subtle, overflow: "hidden" }}>
        <div style={{ width: `${22 + (f % 40)}%`, height: "100%", background: C.spin }} />
      </div>
    </div>
  );
};

export const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const lines = BRAND.problems;
  const starts = [0, Math.round(dur * 0.2), Math.round(dur * 0.4)];
  const strikeStart = Math.round(dur * 0.68);

  const positions = isV
    ? [
        { left: 68, top: 270 },
        { right: 68, top: 1180 },
        { left: 95, top: 1410 },
      ]
    : [
        { left: 95, top: 96 },
        { right: 110, top: 110 },
        { left: 720, top: 825 },
      ];

  return (
    <AbsoluteFill>
      <Sfx name="sfx_pop" at={starts[0]} vol={0.42} />
      <Sfx name="sfx_pop" at={starts[1]} vol={0.46} />
      <Sfx name="sfx_pop" at={starts[2]} vol={0.5} />
      <Sfx name="sfx_stamp" at={strikeStart} vol={0.68} />

      {positions.map((pos, i) => {
        const a = pop(f, fps, starts[i], 12);
        const shake = Math.sin(f * 1.3 + i * 2) * 1.8 * a;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              ...pos,
              opacity: 0.72 * a,
              transform: `rotate(${[-6, 5, -3][i] + shake}deg) scale(${0.75 + 0.25 * a})`,
            }}
          >
            <ChaosCard f={f} idx={i} />
          </div>
        );
      })}

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: isV ? "0 65px" : "0 120px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: isV ? 26 : 20 }}>
          {lines.map((line, i) => {
            const p = pop(f, fps, starts[i], 13);
            const strike = ease(f, strikeStart + i * 3, Math.round(dur * 0.84) + i * 3, 0, 1);
            return (
              <div
                key={line}
                style={{
                  position: "relative",
                  fontSize: isV ? 68 : 82,
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                  lineHeight: 1.06,
                  textAlign: "center",
                  color: strike > 0.5 ? C.muted : C.ink,
                  background: C.machine,
                  border: `4px solid ${C.ink}`,
                  boxShadow: `7px 7px 0 ${C.ink}`,
                  padding: isV ? "14px 26px" : "14px 34px",
                  borderRadius: 12,
                  opacity: p,
                  transform: `scale(${1.22 - 0.22 * p}) rotate(${[-1.2, 0.9, -0.7][i]}deg)`,
                }}
              >
                {line}
                <div
                  style={{
                    position: "absolute",
                    left: -10,
                    top: "50%",
                    height: 11,
                    width: `calc(${strike * 100}% + ${strike * 20}px)`,
                    background: C.spin,
                    border: strike > 0.04 ? `2.5px solid ${C.ink}` : "none",
                    borderRadius: 4,
                    transform: "translateY(-50%)",
                  }}
                />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
