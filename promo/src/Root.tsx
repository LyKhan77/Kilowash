import React from "react";
import { Composition, Still } from "remotion";
import "./promo/fonts";
import { Promo } from "./promo/Promo";
import { SocialPreview } from "./promo/scenes/SocialPreview";
import { CUTS } from "./promo/timeline";

const FPS = 60;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Promo16x9"
      component={Promo}
      fps={FPS}
      width={1920}
      height={1080}
      durationInFrames={Math.round(CUTS.master.total * FPS)}
      defaultProps={{ cut: "master" as const }}
    />
    <Composition
      id="Promo9x16"
      component={Promo}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={Math.round(CUTS.cut.total * FPS)}
      defaultProps={{ cut: "cut" as const }}
    />
    <Composition
      id="PromoGif"
      component={Promo}
      fps={FPS}
      width={1920}
      height={1080}
      durationInFrames={Math.round(CUTS.gif.total * FPS)}
      defaultProps={{ cut: "gif" as const }}
    />
    <Still id="SocialPreview" component={SocialPreview} width={1280} height={640} />
  </>
);
