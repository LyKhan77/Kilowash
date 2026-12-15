import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BRAND } from "../brand";
import { Logo, MONO, NeoChip, NeoPanel } from "../kit";
import { C } from "../theme";

/**
 * Creative V2 GitHub Social Preview (1280x640):
 * Diagonal real Day Shift <-> Night Shift KILOWASH laundromat split behind a bold Swiss hero card.
 */
export const SocialPreviewV2: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: BRAND.fonts.sans, color: C.ink, overflow: "hidden", background: C.nightWall }}>
    {/* Base right half: Real Night Shift Washer Room */}
    <AbsoluteFill>
      <Img
        src={staticFile("real/shot_washer_night.png")}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "52% 45%", filter: "brightness(0.92)" }}
      />
    </AbsoluteFill>

    {/* Left diagonal half: Real Day Shift Washer Room */}
    <AbsoluteFill style={{ clipPath: "polygon(0 0, 58% 0, 44% 100%, 0 100%)" }}>
      <Img
        src={staticFile("real/shot_washer_day.png")}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "48% 45%", filter: "brightness(0.96)" }}
      />
    </AbsoluteFill>

    {/* Bold Neo-Brutalist diagonal divider stripe */}
    <svg width="1280" height="640" viewBox="0 0 1280 640" style={{ position: "absolute", inset: 0 }}>
      <line x1="742" y1="-10" x2="563" y2="650" stroke={C.ink} strokeWidth="20" />
      <line x1="742" y1="-10" x2="563" y2="650" stroke={C.wash} strokeWidth="9" />
    </svg>

    {/* Top corner shift tags */}
    <div style={{ position: "absolute", top: 24, left: 28 }}>
      <div
        style={{
          ...MONO,
          background: C.both,
          border: `3px solid ${C.ink}`,
          boxShadow: `4px 4px 0 ${C.ink}`,
          padding: "5px 14px",
          borderRadius: 8,
          fontSize: 15,
          fontWeight: 700,
        }}
      >
        ☀ DAY SHIFT · REAL 2.5D UI
      </div>
    </div>
    <div style={{ position: "absolute", top: 24, right: 28 }}>
      <div
        style={{
          ...MONO,
          background: C.nightInk,
          color: C.wash,
          border: `3px solid ${C.wash}`,
          boxShadow: `4px 4px 0 ${C.ink}`,
          padding: "5px 14px",
          borderRadius: 8,
          fontSize: 15,
          fontWeight: 700,
        }}
      >
        ☾ NIGHT SHIFT · OPEN 24H
      </div>
    </div>

    {/* Centered floating Swiss Neo-Brutalist Hero Card */}
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 80px" }}>
      <NeoPanel
        shadow={12}
        style={{
          width: 790,
          background: "rgba(255, 253, 248, 0.97)",
          padding: "28px 36px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Logo size={74} spinDeg={-18} />
            <div>
              <div style={{ fontSize: 60, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 0.94 }}>KILOWASH</div>
              <div style={{ ...MONO, fontSize: 16, fontWeight: 700, color: C.spin, letterSpacing: "0.12em", marginTop: 4, whiteSpace: "nowrap" }}>
                // SYS-24H · MEDIA LAUNDROMAT
              </div>
            </div>
          </div>

          <div
            style={{
              ...MONO,
              background: C.ink,
              color: C.both,
              padding: "8px 14px",
              borderRadius: 8,
              fontSize: 14.5,
              fontWeight: 700,
              textAlign: "right",
              whiteSpace: "nowrap",
            }}
          >
            <div>0 SERVER UPLOADS</div>
            <div style={{ color: C.wash, marginTop: 2 }}>WEBGPU · WASM</div>
          </div>
        </div>

        <div style={{ fontSize: 22, fontWeight: 700, color: C.ink, lineHeight: 1.32 }}>
          AI Background Remover (RMBG-1.4), 4× Clarify Upscaler &amp; Exact-Target Image / GIF / Video / PDF Compressor.
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <NeoChip accent={C.wash} active size={15}>WASH • BG AI</NeoChip>
          <NeoChip accent={C.spin} active size={15}>SPIN • TARGET MB</NeoChip>
          <NeoChip accent={C.both} active size={15}>BOTH • FULL</NeoChip>
          <NeoChip accent={C.clarify} active size={15}>CLARIFY • HD 4X</NeoChip>
          <NeoChip accent={C.spin} active size={15}>PDF SPIN • BYTES</NeoChip>
        </div>

        <div
          style={{
            ...MONO,
            background: C.ink,
            color: C.both,
            borderRadius: 8,
            padding: "9px 16px",
            fontSize: 17,
            fontWeight: 700,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>TRY LIVE ▸ kilowash-lee.vercel.app</span>
          <span style={{ color: C.wash }}>github.com/LyKhan77/Kilowash</span>
        </div>
      </NeoPanel>
    </AbsoluteFill>
  </AbsoluteFill>
);
