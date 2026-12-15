import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../brand";
import { Logo, MONO, NeoPanel, Sfx, useIsV, type SceneProps } from "../kit";
import { C, ease, pop } from "../theme";

const STAT_ACCENTS = [C.wash, C.both, C.clarify];

export const Outro: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const url = BRAND.cta.url;
  const typed = Math.floor(ease(f, Math.round(dur * 0.24), Math.round(dur * 0.56), 0, url.length));
  const repoPop = pop(f, fps, Math.round(dur * 0.58), 15);
  const creditAlpha = ease(f, Math.round(dur * 0.68), Math.round(dur * 0.8), 0, 1);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: isV ? "220px 65px 380px" : "0 90px" }}>
      <Sfx name="sfx_chime" at={4} vol={0.48} />

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: isV ? 34 : 28 }}>
        {/* Header lockup */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Logo size={isV ? 74 : 68} spinDeg={f * 1.4} />
          <div style={{ fontSize: isV ? 60 : 58, fontWeight: 800, letterSpacing: "-0.04em" }}>
            {BRAND.name} <span style={{ ...MONO, color: C.spin, fontSize: isV ? 34 : 32 }}>// {BRAND.badge}</span>
          </div>
        </div>

        {/* 3 bold proof stats */}
        <div style={{ display: "flex", gap: isV ? 22 : 34, flexWrap: "nowrap", justifyContent: "center" }}>
          {BRAND.stats.map(([val, label], i) => {
            const p = pop(f, fps, 6 + i * 6, 11);
            return (
              <NeoPanel
                key={label}
                shadow={7}
                style={{
                  background: STAT_ACCENTS[i],
                  padding: isV ? "20px 26px" : "22px 40px",
                  textAlign: "center",
                  minWidth: isV ? 275 : 310,
                  opacity: p,
                  transform: `scale(${0.75 + 0.25 * p})`,
                }}
              >
                <div style={{ fontSize: isV ? 92 : 98, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1 }}>
                  {val}
                </div>
                <div style={{ ...MONO, fontSize: isV ? 20 : 21, fontWeight: 700, marginTop: 8 }}>{label}</div>
              </NeoPanel>
            );
          })}
        </div>

        {/* Live URL typing bar */}
        <NeoPanel
          shadow={8}
          style={{
            background: C.ink,
            color: C.both,
            padding: isV ? "20px 28px" : "22px 38px",
            minWidth: isV ? 880 : 940,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: ease(f, Math.round(dur * 0.18), Math.round(dur * 0.26), 0, 1),
          }}
        >
          <div style={{ ...MONO, fontSize: isV ? 30 : 36, fontWeight: 700, display: "flex", alignItems: "center" }}>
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

        {/* GitHub repo & music credit */}
        <div
          style={{
            ...MONO,
            fontSize: isV ? 27 : 26,
            fontWeight: 700,
            color: C.ink,
            background: C.machine,
            border: `3px solid ${C.ink}`,
            boxShadow: `4px 4px 0 ${C.ink}`,
            padding: "10px 24px",
            borderRadius: 10,
            opacity: repoPop,
            transform: `translateY(${(1 - repoPop) * 16}px)`,
          }}
        >
          OPEN SOURCE · {BRAND.cta.repo}
        </div>

        <div style={{ ...MONO, fontSize: isV ? 20 : 19, fontWeight: 700, color: C.muted, opacity: creditAlpha }}>
          Audio: {BRAND.musicCredit}
        </div>
      </div>
    </AbsoluteFill>
  );
};
