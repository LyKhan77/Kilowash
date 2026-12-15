import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticTitle, MONO, useIsV } from "../kit";
import { C, ease, pop } from "../theme";

/**
 * Neo-Brutalist Swiss Browser Chrome wrapping real captured KILOWASH UI video or screenshots.
 * Supports smooth camera zoom & focal-point panning so real app details stay razor-sharp on mobile too.
 */
export const RealBrowserWindow: React.FC<{
  videoSrc?: string;
  imgSrc?: string;
  startFromSec?: number;
  playbackRate?: number;
  zoom?: number;
  focusX?: number; // percentage 0..100
  focusY?: number; // percentage 0..100
  urlLabel?: string;
  statusPill?: string;
  pillAccent?: string;
  dark?: boolean;
  height?: number;
}> = ({
  videoSrc,
  imgSrc,
  startFromSec = 0,
  playbackRate = 1,
  zoom = 1,
  focusX = 50,
  focusY = 50,
  urlLabel = "kilowash-lee.vercel.app",
  statusPill = "LIVE APP CAPTURE",
  pillAccent = C.clarify,
  dark = false,
  height = 640,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const blink = Math.floor(f / 18) % 2 === 0;

  return (
    <div
      style={{
        width: "100%",
        background: dark ? C.nightCard : C.card,
        border: `4px solid ${dark ? C.wash : C.ink}`,
        borderRadius: 16,
        boxShadow: `10px 10px 0 ${dark ? C.nightInk : C.ink}`,
        overflow: "hidden",
      }}
    >
      {/* Browser Top Chrome */}
      <div
        style={{
          height: 50,
          background: dark ? C.nightInk : C.ink,
          color: "#FFFDF8",
          padding: "0 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `3px solid ${dark ? C.wash : C.ink}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span style={{ width: 14, height: 14, borderRadius: "50%", background: C.spin, border: "2px solid #FFFDF8" }} />
          <span style={{ width: 14, height: 14, borderRadius: "50%", background: C.both, border: "2px solid #FFFDF8" }} />
          <span style={{ width: 14, height: 14, borderRadius: "50%", background: C.clarify, border: "2px solid #FFFDF8" }} />
        </div>

        <div
          style={{
            ...MONO,
            background: dark ? C.nightSubtle : "#262626",
            color: C.both,
            padding: "4px 18px",
            borderRadius: 6,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.04em",
          }}
        >
          https://{urlLabel}
        </div>

        <div style={{ ...MONO, display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 700, color: pillAccent }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: pillAccent,
              opacity: blink ? 1 : 0.35,
            }}
          />
          <span>{statusPill}</span>
        </div>
      </div>

      {/* Real UI Viewport with smooth cinematic zoom/focus */}
      <div
        style={{
          width: "100%",
          height,
          overflow: "hidden",
          position: "relative",
          background: dark ? C.nightWall : C.wall,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `scale(${zoom.toFixed(4)})`,
            transformOrigin: `${focusX.toFixed(1)}% ${focusY.toFixed(1)}%`,
          }}
        >
          {videoSrc ? (
            <OffthreadVideo
              src={staticFile(videoSrc)}
              startFrom={Math.round(startFromSec * fps)}
              playbackRate={playbackRate}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : imgSrc ? (
            <Img src={staticFile(imgSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : null}
        </div>
      </div>
    </div>
  );
};

/**
 * V2 Editorial Chapter Layout optimized for REAL UI showcase:
 * - 16:9: Crisp left editorial strip (490px) + HUGE 1180px real-UI browser stage on the right!
 * - 9:16: Safe-zone stacked layout (y 220..1500) with punchy title on top + large zoomed real-UI viewport below!
 */
export const RealChapterFrame: React.FC<{
  num: string;
  label: string;
  accent: string;
  title: string;
  sub: string;
  proofPill?: string;
  dark?: boolean;
  children: React.ReactNode;
}> = ({ num, label, accent, title, sub, proofPill, dark = false, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const bar = ease(f, 3, 22, 0, 1);
  const subIn = pop(f, fps, 12, 18);
  const stageIn = pop(f, fps, 4, 16);
  const pillIn = pop(f, fps, 24, 13);

  const text = (
    <div style={{ width: isV ? "100%" : 500, flex: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            ...MONO,
            background: accent,
            color: C.ink,
            border: `3px solid ${C.ink}`,
            boxShadow: `4px 4px 0 ${C.ink}`,
            padding: "6px 14px",
            borderRadius: 8,
            fontSize: isV ? 23 : 20,
            fontWeight: 700,
          }}
        >
          {num} // {label.toUpperCase()}
        </div>
        <div style={{ height: 4, width: 64 * bar, background: dark ? accent : C.ink, borderRadius: 2 }} />
      </div>

      <div style={{ marginTop: isV ? 16 : 22 }}>
        <KineticTitle text={title} size={isV ? 68 : 66} delay={4} color={dark ? C.nightText : C.ink} />
      </div>

      <div
        style={{
          marginTop: isV ? 14 : 18,
          fontSize: isV ? 30 : 26,
          fontWeight: 600,
          lineHeight: 1.34,
          color: dark ? C.nightMuted : C.muted,
          opacity: subIn,
          transform: `translateY(${(1 - subIn) * 14}px)`,
        }}
      >
        {sub}
      </div>

      {proofPill && (
        <div
          style={{
            ...MONO,
            marginTop: isV ? 16 : 24,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            background: dark ? C.nightInk : C.ink,
            color: accent,
            border: `3px solid ${dark ? accent : C.ink}`,
            boxShadow: `4px 4px 0 ${accent}`,
            padding: "10px 18px",
            borderRadius: 10,
            fontSize: isV ? 22 : 20,
            fontWeight: 700,
            opacity: pillIn,
            transform: `translateY(${(1 - pillIn) * 14}px)`,
          }}
        >
          <span>▸</span>
          <span>{proofPill}</span>
        </div>
      )}
    </div>
  );

  const stage = (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: stageIn,
        transform: `translateY(${(1 - stageIn) * 28}px) scale(${0.96 + stageIn * 0.04})`,
      }}
    >
      {children}
    </div>
  );

  return isV ? (
    <AbsoluteFill style={{ flexDirection: "column", padding: "225px 62px 405px", gap: 30 }}>
      {text}
      {stage}
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", padding: "0 76px 0 88px", gap: 48 }}>
      {text}
      {stage}
    </AbsoluteFill>
  );
};
