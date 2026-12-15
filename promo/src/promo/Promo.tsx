import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useVideoConfig } from "remotion";
import "./fonts";
import { BRAND } from "./brand";
import { AudioEnabledContext, Backdrop, OrientationContext, SpinWipe, type SceneProps } from "./kit";
import { C } from "./theme";
import { CUTS, type CutName, type SceneId } from "./timeline";
import { Hook } from "./scenes/Hook";
import { Reveal } from "./scenes/Reveal";
import { WashSpin } from "./scenes/WashSpin";
import { DryingStudio } from "./scenes/DryingStudio";
import { Clarify } from "./scenes/Clarify";
import { PdfSpin } from "./scenes/PdfSpin";
import { VideoBulk } from "./scenes/VideoBulk";
import { RoomUx } from "./scenes/RoomUx";
import { Outro } from "./scenes/Outro";
import { GifCollect, GifCycle, GifLoad } from "./scenes/GifTutorial";

const SCENES: Record<SceneId, React.FC<SceneProps>> = {
  hook: Hook,
  reveal: Reveal,
  washSpin: WashSpin,
  dryingStudio: DryingStudio,
  clarify: Clarify,
  pdfSpin: PdfSpin,
  videoBulk: VideoBulk,
  roomUx: RoomUx,
  outro: Outro,
  gifLoad: GifLoad,
  gifCycle: GifCycle,
  gifCollect: GifCollect,
};

const WIPE_ACCENTS: Record<SceneId, string> = {
  hook: C.spin,
  reveal: C.wash,
  washSpin: C.wash,
  dryingStudio: C.both,
  clarify: C.clarify,
  pdfSpin: C.spin,
  videoBulk: C.wash,
  roomUx: C.both,
  outro: C.clarify,
  gifLoad: C.wash,
  gifCycle: C.both,
  gifCollect: C.clarify,
};

const UNNUMBERED: SceneId[] = ["hook", "reveal", "outro", "gifLoad", "gifCycle", "gifCollect"];

export const Promo: React.FC<{ cut: CutName }> = ({ cut }) => {
  const { fps, width, height } = useVideoConfig();
  const { scenes } = CUTS[cut];
  const isGif = cut === "gif";
  let n = 0;
  let acc = 0;

  return (
    <OrientationContext.Provider value={height > width}>
      <AudioEnabledContext.Provider value={!isGif}>
        <AbsoluteFill style={{ background: C.wall, color: C.ink, fontFamily: BRAND.fonts.sans, overflow: "hidden" }}>
          <Backdrop />
          {!isGif && (
            <Audio src={staticFile(cut === "cut" ? BRAND.music.cut : BRAND.music.master)} volume={0.78} />
          )}
          <Series>
            {scenes.map((s, i) => {
              const from = Math.round(acc * fps);
              acc += s.sec;
              const d = Math.round(acc * fps) - from;
              const Scene = SCENES[s.id];
              if (!UNNUMBERED.includes(s.id)) n++;
              return (
                <Series.Sequence key={i} durationInFrames={d}>
                  <SpinWipe
                    dur={d}
                    accent={WIPE_ACCENTS[s.id]}
                    enter={isGif || i > 0}
                    exit={isGif || i < scenes.length - 1}
                  >
                    <Scene dur={d} num={String(n).padStart(2, "0")} />
                  </SpinWipe>
                </Series.Sequence>
              );
            })}
          </Series>
        </AbsoluteFill>
      </AudioEnabledContext.Provider>
    </OrientationContext.Provider>
  );
};
