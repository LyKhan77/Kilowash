import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND } from "../brand";
import { Backdrop, CHECKERBOARD, Logo, MONO, NeoChip, NeoPanel, SneakerArt } from "../kit";
import { C } from "../theme";

/** Crisp 1280x640 GitHub Social Preview (Open Graph banner). */
export const SocialPreview: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: BRAND.fonts.sans, color: C.ink, overflow: "hidden" }}>
    <Backdrop />
    <AbsoluteFill
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "46px 56px",
        gap: 36,
      }}
    >
      {/* Left Brand & Claims */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span
            style={{
              ...MONO,
              background: C.ink,
              color: C.both,
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.12em",
            }}
          >
            OPEN 24H · 100% IN-BROWSER
          </span>
          <span
            style={{
              ...MONO,
              background: C.spin,
              color: C.ink,
              border: `2.5px solid ${C.ink}`,
              padding: "4px 10px",
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            NEW: PDF SPIN
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Logo size={78} spinDeg={-18} />
          <div>
            <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 0.96 }}>KILOWASH</div>
            <div style={{ ...MONO, fontSize: 18, fontWeight: 700, color: C.spin, letterSpacing: "0.14em", marginTop: 4 }}>
              // SYS-24H · DIGITAL LAUNDROMAT
            </div>
          </div>
        </div>

        <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.32, color: C.ink, maxWidth: 620 }}>
          Client-side AI Background Remover, 4× Clarify Upscaler &amp; Exact-Target Image / GIF / Video / PDF Compressor.
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 2 }}>
          <NeoChip accent={C.wash} active size={16}>WASH • BG AI</NeoChip>
          <NeoChip accent={C.spin} active size={16}>SPIN • TARGET MB</NeoChip>
          <NeoChip accent={C.both} active size={16}>BOTH • FULL</NeoChip>
          <NeoChip accent={C.clarify} active size={16}>CLARIFY • HD 4X</NeoChip>
          <NeoChip accent={C.spin} active size={16}>PDF SPIN • BYTES</NeoChip>
        </div>

        <div style={{ ...MONO, fontSize: 17, fontWeight: 700, color: C.muted, marginTop: 6, whiteSpace: "nowrap" }}>
          LIVE ▸ kilowash-lee.vercel.app · 0 Uploads · WebGPU / WASM
        </div>
      </div>

      {/* Right Mini Washer + Care Tag showcase */}
      <div style={{ width: 430, flex: "none", display: "flex", flexDirection: "column", gap: 16 }}>
        <NeoPanel shadow={8} style={{ background: C.machine, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ ...MONO, fontSize: 14, fontWeight: 700, color: C.muted }}>MODEL KW-01</span>
            <span
              style={{
                ...MONO,
                fontSize: 13,
                fontWeight: 700,
                background: C.ink,
                color: C.wash,
                padding: "4px 10px",
                borderRadius: 6,
              }}
            >
              RMBG-1.4 · WEBGPU
            </span>
          </div>
          <div
            style={{
              height: 220,
              borderRadius: 14,
              border: `3.5px solid ${C.ink}`,
              ...CHECKERBOARD,
              display: "grid",
              placeItems: "center",
              position: "relative",
            }}
          >
            <SneakerArt size={245} showBg={false} stickerOutline dropShadow />
            <div
              style={{
                ...MONO,
                position: "absolute",
                bottom: 10,
                right: 10,
                background: C.both,
                border: `2.5px solid ${C.ink}`,
                padding: "4px 10px",
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              4.82 MB → 0.46 MB (−90.5%)
            </div>
          </div>
        </NeoPanel>

        <NeoPanel shadow={6} style={{ background: C.card, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ ...MONO, fontSize: 13, fontWeight: 700, color: C.muted }}>PICKUP COUNTER // PDF SPIN</div>
            <div style={{ ...MONO, fontSize: 18, fontWeight: 700, marginTop: 2 }}>6.61 MB → 1,532,533 B</div>
          </div>
          <div
            style={{
              ...MONO,
              background: C.clarify,
              border: `2.5px solid ${C.ink}`,
              padding: "6px 12px",
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            TARGET MET
          </div>
        </NeoPanel>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
