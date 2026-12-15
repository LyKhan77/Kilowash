import React from "react";
import { Composition, Still } from "remotion";
import "./promo/fonts";
import { Promo } from "./promo/Promo";
import { SocialPreview } from "./promo/scenes/SocialPreview";
import { CUTS } from "./promo/timeline";
import { PromoV2 } from "./promo/v2/PromoV2";
import { SocialPreviewV2 } from "./promo/v2/SocialPreviewV2";
import { CUTS_V2 } from "./promo/v2/timelineV2";

const FPS = 60;

export const RemotionRoot: React.FC = () => (
  <>
    {/* Version 1 (preserved archival flat-vector explainer) */}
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

    {/* Version 2 (Real-UI Hybrid: live captured KILOWASH app inside motion framing) */}
    <Composition
      id="PromoV2-16x9"
      component={PromoV2}
      fps={FPS}
      width={1920}
      height={1080}
      durationInFrames={Math.round(CUTS_V2.master.total * FPS)}
      defaultProps={{ cut: "master" as const }}
    />
    <Composition
      id="PromoV2-9x16"
      component={PromoV2}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={Math.round(CUTS_V2.cut.total * FPS)}
      defaultProps={{ cut: "cut" as const }}
    />
    <Composition
      id="PromoV2-Gif"
      component={PromoV2}
      fps={FPS}
      width={1920}
      height={1080}
      durationInFrames={Math.round(CUTS_V2.gif.total * FPS)}
      defaultProps={{ cut: "gif" as const }}
    />
    <Still id="SocialPreviewV2" component={SocialPreviewV2} width={1280} height={640} />
  </>
);
