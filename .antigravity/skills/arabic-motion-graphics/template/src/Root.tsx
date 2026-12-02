import React from "react";
import { Composition } from "remotion";
import { Main } from "./Main";
import { FORMATS, VideoData, totalFrames } from "./types";
import data from "./video.json";
import { ClaudeMotion, TOTAL } from "./demo/ClaudeMotion";
import { SkillStory, STORY_TOTAL } from "./demo/SkillStory";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="SkillStory" component={SkillStory} width={1080} height={1920} fps={30} durationInFrames={STORY_TOTAL} />
  <Composition id="ClaudeMotion" component={ClaudeMotion} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
  <Composition
    id="Main"
    component={Main as any}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={300}
    defaultProps={data as VideoData}
    calculateMetadata={({ props }) => {
      const p = props as VideoData;
      const [width, height] = FORMATS[p.format ?? "9:16"] ?? FORMATS["9:16"];
      return { fps: p.fps ?? 30, durationInFrames: totalFrames(p), width, height };
    }}
  />
  </>
);
