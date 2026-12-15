import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "./brand";
import { C, ease, pop } from "./theme";

export type SceneProps = { dur: number; num: string };

export const MONO: React.CSSProperties = {
  fontFamily: BRAND.fonts.mono,
  fontVariantNumeric: "tabular-nums",
};

export const OrientationContext = createContext(false);
export const useIsV = () => useContext(OrientationContext);

export const AudioEnabledContext = createContext(true);
export const useAudioEnabled = () => useContext(AudioEnabledContext);

/** Plays a generated KILOWASH WAV SFX at a local scene frame (skipped automatically in GIF/stills). */
export const Sfx: React.FC<{
  name:
    | "sfx_click"
    | "sfx_dial"
    | "sfx_latch"
    | "sfx_stamp"
    | "sfx_wipe"
    | "sfx_spin"
    | "sfx_brush"
    | "sfx_chime"
    | "sfx_pop"
    | "sfx_switch";
  at: number;
  vol?: number;
  dur?: number;
}> = ({ name, at, vol = 0.52, dur = 90 }) => {
  const enabled = useAudioEnabled();
  const from = Math.max(0, Math.round(at));
  if (!enabled) return null;
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
    </Sequence>
  );
};

/** Official KILOWASH washer drum mark from public/favicon.svg, with optional live rotor spin. */
export const Logo: React.FC<{ size?: number; spinDeg?: number }> = ({ size = 64, spinDeg = 0 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    style={{ flex: "none", filter: `drop-shadow(${Math.round(size * 0.06)}px ${Math.round(size * 0.06)}px 0 ${C.ink})` }}
  >
    <rect x="4" y="4" width="56" height="56" rx="10" fill={C.wash} stroke={C.ink} strokeWidth="6" />
    <g transform={`rotate(${spinDeg} 32 32)`}>
      <path d="M18 32 A14 14 0 0 1 42 22" fill="none" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
      <path d="M46 32 A14 14 0 0 1 22 42" fill="none" stroke={C.machine} strokeWidth="6" strokeLinecap="round" />
    </g>
    <circle cx="32" cy="32" r="6" fill={C.both} stroke={C.ink} strokeWidth="3" />
  </svg>
);

/** Architectural Swiss Laundromat Wall Backdrop (Day Shift with optional live Night Shift crossfade). */
export const Backdrop: React.FC<{ night?: number }> = ({ night = 0 }) => {
  const f = useCurrentFrame();
  const drift = (f * 0.22) % 56;
  return (
    <AbsoluteFill style={{ background: C.wall }}>
      {/* Day shift grid + warm diagonal sunbeam */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(to right, ${C.wallGrid} 2px, transparent 2px), linear-gradient(to bottom, ${C.wallGrid} 2px, transparent 2px)`,
          backgroundSize: "56px 56px",
          backgroundPosition: `${drift}px 0px`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(125deg, rgba(255,253,248,0.52) 0%, rgba(255,253,248,0) 42%, rgba(0,229,255,0.06) 100%)",
          opacity: 1 - night,
        }}
      />
      {/* Night shift overlay */}
      {night > 0.001 && (
        <AbsoluteFill style={{ background: C.nightWall, opacity: night }}>
          <AbsoluteFill
            style={{
              backgroundImage: `linear-gradient(to right, ${C.nightWallGrid} 2px, transparent 2px), linear-gradient(to bottom, ${C.nightWallGrid} 2px, transparent 2px)`,
              backgroundSize: "56px 56px",
              backgroundPosition: `${drift}px 0px`,
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(80% 55% at 72% 18%, rgba(0,229,255,0.16) 0%, rgba(18,26,38,0) 68%)",
            }}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Per-word masked slide-up reveal in Space Grotesk 800. */
export const KineticTitle: React.FC<{
  text: string;
  size: number;
  delay?: number;
  stagger?: number;
  weight?: number;
  color?: string;
  align?: "left" | "center";
}> = ({ text, size, delay = 0, stagger = 3, weight = 800, color = C.ink, align = "left" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        fontSize: size,
        fontWeight: weight,
        letterSpacing: "-0.04em",
        lineHeight: 1.03,
        color,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: size * 0.24,
        rowGap: size * 0.04,
      }}
    >
      {text.split(" ").map((w, i) => {
        const p = pop(f, fps, delay + i * stagger, 15);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.08 }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 108}%)` }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Neo-Brutalist Swiss card surface (3.5px ink border + hard offset shadow). */
export const NeoPanel: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  dark?: boolean;
  shadow?: number;
}> = ({ children, style, dark = false, shadow = 8 }) => (
  <div
    style={{
      background: dark ? C.nightCard : C.card,
      color: dark ? C.nightText : C.ink,
      border: `3.5px solid ${dark ? C.wash : C.ink}`,
      borderRadius: 16,
      boxShadow: `${shadow}px ${shadow}px 0 ${dark ? C.nightInk : C.ink}`,
      padding: 26,
      position: "relative",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Neo-Brutalist pill/tag. */
export const NeoChip: React.FC<{
  children: React.ReactNode;
  accent?: string;
  active?: boolean;
  mono?: boolean;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, accent = C.wash, active = false, mono = true, size = 21, style }) => (
  <div
    style={{
      ...(mono ? MONO : {}),
      padding: `${Math.round(size * 0.36)}px ${Math.round(size * 0.68)}px`,
      borderRadius: 8,
      fontSize: size,
      fontWeight: 700,
      border: `3px solid ${C.ink}`,
      background: active ? accent : C.subtle,
      color: C.ink,
      boxShadow: active ? `4px 4px 0 ${C.ink}` : `2px 2px 0 ${C.ink}`,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Neo-Brutalist tactile button. */
export const NeoBtn: React.FC<{
  children: React.ReactNode;
  accent?: string;
  down?: boolean;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, accent = C.wash, down = false, size = 23, style }) => (
  <div
    style={{
      ...MONO,
      height: Math.round(size * 2.25),
      padding: `0 ${Math.round(size * 0.95)}px`,
      borderRadius: 10,
      background: accent,
      border: `3px solid ${C.ink}`,
      boxShadow: down ? `1px 1px 0 ${C.ink}` : `5px 5px 0 ${C.ink}`,
      transform: down ? "translate(3px, 3px)" : "translate(0, 0)",
      color: C.ink,
      fontWeight: 700,
      fontSize: size,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Pointer with Neo-Brutalist ring click ripple in 920px stage space. */
export const Cursor: React.FC<{ x: number; y: number; ripple?: number; opacity?: number; accent?: string }> = ({
  x,
  y,
  ripple = 0,
  opacity = 1,
  accent = C.spin,
}) => (
  <div style={{ position: "absolute", left: x, top: y, zIndex: 80, pointerEvents: "none", opacity }}>
    {ripple > 0 && ripple < 1 && (
      <div
        style={{
          position: "absolute",
          left: -28,
          top: -28,
          width: 56,
          height: 56,
          borderRadius: "50%",
          border: `4px solid ${accent}`,
          transform: `scale(${0.35 + ripple * 1.45})`,
          opacity: 0.95 * (1 - ripple),
        }}
      />
    )}
    <svg
      width="42"
      height="42"
      viewBox="0 0 24 24"
      style={{
        transform: `scale(${ripple > 0 && ripple < 0.35 ? 0.84 : 1})`,
        filter: `drop-shadow(3px 4px 0 rgba(17,17,17,0.45))`,
      }}
    >
      <path d="M4 3L11 20L14 13L21 10L4 3Z" fill={C.both} stroke={C.ink} strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  </div>
);

/**
 * ChapterFrame: Swiss feature chapter layout.
 * 16:9: Left editorial column (580px) + Right stage (920px scaled 1.12x).
 * 9:16: Stacked inside platform safe zone (x 60-960, y 220-1500).
 */
export const ChapterFrame: React.FC<{
  num: string;
  label: string;
  accent: string;
  title: string;
  sub: string;
  dark?: boolean;
  children: React.ReactNode;
}> = ({ num, label, accent, title, sub, dark = false, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const bar = ease(f, 3, 24, 0, 1);
  const subIn = pop(f, fps, 14, 18);
  const stageIn = pop(f, fps, 5, 16);

  const text = (
    <div style={{ width: isV ? "100%" : 570, flex: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            ...MONO,
            background: accent,
            color: C.ink,
            border: `3px solid ${C.ink}`,
            boxShadow: `3px 3px 0 ${C.ink}`,
            padding: "6px 14px",
            borderRadius: 8,
            fontSize: isV ? 24 : 21,
            fontWeight: 700,
          }}
        >
          {num} // {label.toUpperCase()}
        </div>
        <div style={{ height: 4, width: 72 * bar, background: dark ? accent : C.ink, borderRadius: 2 }} />
      </div>
      <div style={{ marginTop: isV ? 20 : 24 }}>
        <KineticTitle text={title} size={isV ? 74 : 74} delay={5} color={dark ? C.nightText : C.ink} />
      </div>
      <div
        style={{
          marginTop: isV ? 16 : 20,
          fontSize: isV ? 31 : 27,
          fontWeight: 500,
          lineHeight: 1.35,
          color: dark ? C.nightMuted : C.muted,
          maxWidth: isV ? 920 : 550,
          opacity: subIn,
          transform: `translateY(${(1 - subIn) * 16}px)`,
        }}
      >
        {sub}
      </div>
    </div>
  );

  const stage = (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: stageIn,
        transform: `translateY(${(1 - stageIn) * 32}px) scale(${0.95 + stageIn * 0.05})`,
      }}
    >
      <div style={{ width: 920, position: "relative", transform: isV ? undefined : "scale(1.10)" }}>{children}</div>
    </div>
  );

  return isV ? (
    <AbsoluteFill style={{ flexDirection: "column", padding: "225px 65px 405px", gap: 38 }}>
      {text}
      {stage}
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", padding: "0 85px 0 110px", gap: 55 }}>
      {text}
      {stage}
    </AbsoluteFill>
  );
};

/**
 * Signature Transition Motif: Spin-Cycle Aperture Wipe.
 * Inspired by KILOWASH's KW-01 front-load washer drum & favicon.svg.
 */
export const SpinWipe: React.FC<{
  dur: number;
  accent?: string;
  enter?: boolean;
  exit?: boolean;
  children: React.ReactNode;
}> = ({ dur, accent = C.wash, enter = true, exit = true, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inLen = Math.round(fps * 0.28);
  const outLen = Math.round(fps * 0.24);
  const opts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const pin = enter ? interpolate(f, [0, inLen], [0, 1], { ...opts, easing: (t) => 1 - Math.pow(1 - t, 3) }) : 1;
  const pout = exit ? interpolate(f, [dur - outLen, dur], [0, 1], { ...opts, easing: (t) => t * t * t }) : 0;

  const vis = Math.min(pin, 1 - pout);
  const ringAlpha = 1 - vis;
  const radius = Math.max(0.5, vis * 125);
  const rot = enter && f < inLen ? (1 - pin) * -140 : pout * 140;

  return (
    <AbsoluteFill>
      {enter && <Sfx name="sfx_wipe" at={0} vol={0.38} dur={32} />}
      <AbsoluteFill
        style={{
          clipPath: vis < 0.995 ? `circle(${radius.toFixed(2)}% at 50% 50%)` : undefined,
          transform: vis < 0.995 ? `scale(${(0.94 + vis * 0.06).toFixed(4)})` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {ringAlpha > 0.03 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: `${Math.max(8, radius * 1.45).toFixed(2)}%`,
            aspectRatio: "1 / 1",
            borderRadius: "50%",
            border: `10px solid ${C.ink}`,
            boxShadow: `inset 0 0 0 8px ${accent}`,
            transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
            opacity: Math.min(1, ringAlpha * 1.4),
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** Transparency checkerboard helper matching src/index.css */
export const CHECKERBOARD: React.CSSProperties = {
  backgroundColor: "#FFFFFF",
  backgroundImage:
    "linear-gradient(45deg, #D7D7D7 25%, transparent 25%), linear-gradient(-45deg, #D7D7D7 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #D7D7D7 75%), linear-gradient(-45deg, transparent 75%, #D7D7D7 75%)",
  backgroundSize: "22px 22px",
  backgroundPosition: "0 0, 0 11px, 11px -11px, -11px 0",
};

/** Reusable Neo-Brutalist Swiss Sneaker subject artwork for Wash+Spin & Drying Studio scenes. */
export const SneakerArt: React.FC<{
  size?: number;
  showBg?: boolean;
  stickerOutline?: boolean;
  dropShadow?: boolean;
  showSpeck?: boolean;
}> = ({ size = 250, showBg = false, stickerOutline = false, dropShadow = false, showSpeck = false }) => {
  const filters: string[] = [];
  if (stickerOutline) {
    filters.push("drop-shadow(0 0 0 #FFFFFF)", "drop-shadow(5px 0 0 #FFFFFF)", "drop-shadow(-5px 0 0 #FFFFFF)", "drop-shadow(0 5px 0 #FFFFFF)", "drop-shadow(0 -5px 0 #FFFFFF)");
  }
  if (dropShadow) {
    filters.push("drop-shadow(10px 14px 0 rgba(17,17,17,0.42))");
  }
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 320 230" style={{ overflow: "visible" }}>
      {showBg && (
        <g>
          <rect x="0" y="0" width="320" height="230" rx="14" fill="#F97316" />
          <path d="M0 170 L320 120 L320 230 L0 230 Z" fill="#FDE047" />
          <circle cx="265" cy="54" r="38" fill="#38BDF8" opacity="0.85" />
          <rect x="18" y="22" width="110" height="16" rx="4" fill="#FFFFFF" opacity="0.5" />
          <rect x="18" y="48" width="76" height="12" rx="4" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}
      <g style={{ filter: filters.length ? filters.join(" ") : undefined }}>
        {/* Sole */}
        <path
          d="M36 164 C36 150, 52 146, 74 146 L262 146 C284 146, 294 156, 294 170 C294 184, 280 192, 256 192 L58 192 C42 192, 36 180, 36 164 Z"
          fill="#FFFDF8"
          stroke={C.ink}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {/* Midsole accent */}
        <path d="M52 174 L276 174" stroke={C.wash} strokeWidth="6" strokeLinecap="round" />
        {/* Upper body */}
        <path
          d="M52 146 L68 74 C72 60, 86 58, 96 68 C114 86, 134 92, 154 78 L166 70 C176 64, 190 74, 204 94 C220 116, 250 116, 274 126 C286 132, 290 140, 286 148 Z"
          fill="#FF5416"
          stroke={C.ink}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {/* Toe box & heel patch */}
        <path d="M214 114 C242 118, 270 124, 286 146 L210 146 Z" fill="#FFE600" stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />
        <path d="M54 146 L68 86 L98 94 L88 146 Z" fill="#00E5FF" stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />
        {/* Swiss racing stripes */}
        <path d="M120 146 L142 98 M144 146 L166 96 M168 146 L186 106" stroke="#FFFDF8" strokeWidth="8" strokeLinecap="round" />
        {/* Laces */}
        <path d="M168 80 L186 72 M178 92 L196 84 M188 104 L206 96" stroke={C.ink} strokeWidth="5.5" strokeLinecap="round" />
      </g>
      {showSpeck && (
        <g>
          <path d="M250 64 Q266 54 274 72 Q264 88 248 80 Z" fill="#F97316" stroke={C.ink} strokeWidth="4" />
          <circle cx="278" cy="88" r="7" fill="#FDE047" stroke={C.ink} strokeWidth="3" />
        </g>
      )}
    </svg>
  );
};
