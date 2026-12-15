import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../brand";
import { KineticTitle, Logo, MONO, NeoChip, Sfx, useIsV, type SceneProps } from "../kit";
import { C, ease, pop } from "../theme";

const CHIP_ACCENTS = [C.wash, C.both, C.clarify];

export const Reveal: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const ring = ease(f, 0, Math.round(dur * 0.45), 0, 1);
  const logoPop = pop(f, fps, 0, 11);
  const spinDeg = ease(f, 0, Math.round(dur * 0.55), -260, 0);
  const signPop = pop(f, fps, Math.round(dur * 0.12), 14);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Sfx name="sfx_stamp" at={0} vol={0.55} />
      <Sfx name="sfx_chime" at={Math.round(dur * 0.34)} vol={0.42} />

      {/* Expanding Swiss drum burst ring */}
      <div
        style={{
          position: "absolute",
          width: isV ? 1100 : 1450,
          height: isV ? 1100 : 1450,
          borderRadius: "50%",
          border: `8px solid ${C.ink}`,
          boxShadow: `inset 0 0 0 10px ${C.wash}`,
          transform: `scale(${0.08 + ring * 0.98})`,
          opacity: 0.45 * (1 - ring),
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: isV ? 26 : 22,
          padding: "0 65px",
          transform: `scale(${ease(f, 0, dur, 0.99, 1.03)})`,
        }}
      >
        {/* Neon open sign */}
        <div
          style={{
            ...MONO,
            background: C.ink,
            color: C.both,
            border: `3.5px solid ${C.ink}`,
            boxShadow: `5px 5px 0 ${C.wash}`,
            padding: "8px 20px",
            borderRadius: 8,
            fontSize: isV ? 24 : 22,
            fontWeight: 700,
            letterSpacing: "0.14em",
            opacity: signPop,
            transform: `translateY(${(1 - signPop) * -20}px)`,
          }}
        >
          OPEN 24H // SELF-SERVICE MEDIA LAUNDROMAT
        </div>

        {/* Drum logo + Brand wordmark */}
        <div style={{ display: "flex", alignItems: "center", gap: isV ? 22 : 28, transform: `scale(${logoPop})` }}>
          <Logo size={isV ? 128 : 138} spinDeg={spinDeg} />
          <div>
            <KineticTitle text={BRAND.name} size={isV ? 118 : 142} delay={6} />
            <div
              style={{
                ...MONO,
                fontSize: isV ? 28 : 26,
                fontWeight: 700,
                letterSpacing: "0.16em",
                color: C.spin,
                marginTop: 2,
              }}
            >
              // {BRAND.badge}
            </div>
          </div>
        </div>

        {/* Tagline */}
        <div style={{ maxWidth: isV ? 900 : 1120 }}>
          <KineticTitle
            text={BRAND.tagline}
            size={isV ? 48 : 50}
            weight={700}
            color={C.muted}
            delay={Math.round(dur * 0.22)}
            stagger={2}
            align="center"
          />
        </div>

        {/* 3 proof chips */}
        <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap", justifyContent: "center" }}>
          {BRAND.chips.map((chip, i) => {
            const delay = Math.round(dur * 0.36) + i * 6;
            const p = pop(f, fps, delay, 12);
            return (
              <div key={chip} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
                <NeoChip accent={CHIP_ACCENTS[i]} active size={isV ? 26 : 24}>
                  {chip}
                </NeoChip>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
