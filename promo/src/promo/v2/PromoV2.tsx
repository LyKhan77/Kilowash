import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useVideoConfig } from "remotion";
import "../fonts";
import { BRAND } from "../brand";
import { AudioEnabledContext, Backdrop, OrientationContext, SpinWipe, type SceneProps } from "../kit";
import { C } from "../theme";
import { Hook } from "../scenes/Hook";
import { CUTS_V2, type CutNameV2, type SceneIdV2 } from "./timelineV2";
import {
  ClarifyV2,
  DayNightV2,
  DryingStudioV2,
  OutroV2,
  PdfSpinV2,
  PowerPackV2,
  RevealV2,
  WashSpinV2,
} from "./ScenesV2";
import { GifRealCollect, GifRealLoad, GifRealSpin } from "./GifTutorialV2";

const SCENES_V2: Record<SceneIdV2, React.FC<SceneProps>> = {
  hook: Hook,
  reveal: RevealV2,
  washSpin: WashSpinV2,
  dryingStudio: DryingStudioV2,
  clarify: ClarifyV2,
  pdfSpin: PdfSpinV2,
  dayNight: DayNightV2,
  powerPack: PowerPackV2,
  outro: OutroV2,
  gifRealLoad: GifRealLoad,
  gifRealSpin: GifRealSpin,
  gifRealCollect: GifRealCollect,
};

const WIPE_ACCENTS: Record<SceneIdV2, string> = {
  hook: C.spin,
  reveal: C.wash,
  washSpin: C.wash,
  dryingStudio: C.both,
  clarify: C.clarify,
  pdfSpin: C.spin,
  dayNight: C.wash,
  powerPack: C.both,
  outro: C.clarify,
  gifRealLoad: C.wash,
  gifRealSpin: C.both,
  gifRealCollect: C.clarify,
};

const UNNUMBERED: SceneIdV2[] = ["hook", "reveal", "outro", "gifRealLoad", "gifRealSpin", "gifRealCollect"];

export const PromoV2: React.FC<{ cut: CutNameV2 }> = ({ cut }) => {
  const { fps, width, height } = useVideoConfig();
  const { scenes } = CUTS_V2[cut];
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
              const Scene = SCENES_V2[s.id];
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
