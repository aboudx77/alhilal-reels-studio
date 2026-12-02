import React from "react";
import { Composition } from "remotion";
import { StudioTemplate, STUDIO_TEMPLATE_FRAMES } from "./reels/StudioTemplate";
import {
  StudioV2Showcase,
  STUDIO_V2_SHOWCASE_FRAMES,
} from "./reels/StudioV2Showcase";
import { Video01, VIDEO01_FRAMES } from "./reels/Video01";
import { Video02, VIDEO02_FRAMES } from "./reels/Video02";
import { Video03, VIDEO03_FRAMES } from "./reels/Video03";
import { Video04, VIDEO04_FRAMES } from "./reels/Video04";
import { ClaudeMotion, TOTAL } from "./demo/ClaudeMotion";
import { SkillStory, STORY_TOTAL } from "./demo/SkillStory";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="StudioV2Showcase"
      component={StudioV2Showcase}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={STUDIO_V2_SHOWCASE_FRAMES}
    />
    <Composition
      id="Video04"
      component={Video04}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={VIDEO04_FRAMES}
    />
    <Composition
      id="Video03"
      component={Video03}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={VIDEO03_FRAMES}
    />
    <Composition
      id="Video02"
      component={Video02}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={VIDEO02_FRAMES}
    />
    <Composition
      id="Video01"
      component={Video01}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={VIDEO01_FRAMES}
    />
    <Composition
      id="StudioTemplate"
      component={StudioTemplate}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={STUDIO_TEMPLATE_FRAMES}
    />
    <Composition
      id="SkillStory"
      component={SkillStory}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={STORY_TOTAL}
    />
    <Composition
      id="ClaudeMotion"
      component={ClaudeMotion}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={TOTAL}
    />
  </>
);
