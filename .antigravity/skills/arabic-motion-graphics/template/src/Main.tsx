import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { BrandProvider, mergeBrand, useBrand } from "./brand";
import { asset } from "./assets";
import { Background, Watermark } from "./components/Background";
import { Decor } from "./components/Decor";
import { NeonBackground, DepthDecor, Ghost } from "./neon/kit";
import { renderNeon } from "./neon/scenes";
import { SceneShell } from "./components/SceneShell";
import { FontGate } from "./components/FontLoader";
import { Pop } from "./scenes/Pop";
import { Words } from "./scenes/Words";
import { Counter } from "./scenes/Counter";
import { List } from "./scenes/List";
import { Alert } from "./scenes/Alert";
import { Cta } from "./scenes/Cta";
import { Icon } from "./scenes/Icon";
import { Features } from "./scenes/Features";
import { ImageScene } from "./scenes/ImageScene";
import { Scene, VideoData, sceneStarts } from "./types";
import { sceneSfx } from "./sfx";
import { SpeedProvider } from "./time";

const renderScene = (s: Scene, style: string) => {
  if (style === "neon") return renderNeon(s);
  switch (s.type) {
    case "pop": return <Pop text={s.text} bgWord={s.bgWord} />;
    case "words": return <Words text={s.text} highlight={s.highlight} />;
    case "counter": return <Counter to={s.to} from={s.from} prefix={s.prefix} suffix={s.suffix} label={s.label} />;
    case "list": return <List title={s.title} items={s.items} />;
    case "alert": return <Alert text={s.text} />;
    case "cta": return <Cta text={s.text} sub={s.sub} />;
    case "icon": return <Icon icon={s.icon} text={s.text} highlight={s.highlight} />;
    case "features": return <Features title={s.title} items={s.items} />;
    case "image": return <ImageScene src={s.src} text={s.text} highlight={s.highlight} mode={s.mode} textPosition={s.textPosition} />;
    default: return renderNeon(s);
  }
};

const Progress: React.FC = () => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", top: 0, right: 0, height: 10, background: brand.primary,
    width: `${(frame / durationInFrames) * 100}%`, borderRadius: "0 0 0 6px" }} />;
};


export const Main: React.FC<VideoData> = (data) => {
  const { scenes, fps = 30, music, confetti = "full", progress = true, watermark = true, background = "dots", blobs = true,
    musicVolume = 0.35, duck = true, sfxEnabled = true, sfxVolume = 0.7, voiceover, voVolume = 1, theme, sfxMap } = data;
  const style = data.style ?? "neon";
  const decor = (data.decor ?? (confetti === "none" ? "none" : style === "neon" ? "depth" : "orbs")) as string;
  const base = mergeBrand(theme, undefined, undefined, style);
  const autoGhost = (s: any) => s.ghost ?? (style === "neon" && ["pop", "words", "icon", "cta"].includes(s.type)
    ? (String(s.bgWord || s.text || "").split(/\s+/).sort((a: string, b: string) => b.length - a.length)[0] || undefined) : undefined);
  const starts = sceneStarts(scenes, fps);
  // فترات التعليق الصوتي (لتوطية الموسيقى)
  const voRanges = voiceover ? [[0, 1e9]] : scenes.flatMap((s, i) => s.voSrc ? [[
    starts[i].from + Math.round((s.voDelay ?? 0.15) * fps),
    starts[i].from + Math.round(((s.voDelay ?? 0.15) + (s.voDur ?? starts[i].d / fps)) * fps)]] : []);
  const musicVol = (f: number) => {
    if (!duck || voRanges.length === 0) return musicVolume;
    const dist = Math.min(...voRanges.map(([a, b]) => (f < a ? a - f : f > b ? f - b : 0)));
    return musicVolume * interpolate(dist, [0, 10], [0.3, 1], { extrapolateRight: "clamp" });
  };
  return (
    <BrandProvider value={base}>
    <FontGate font={{ family: base.font, file: base.fontFile || undefined, faces: base.fontFaces?.length ? base.fontFaces : undefined }}>
    <AbsoluteFill>
      {style === "neon" ? <NeonBackground blobs={blobs} pattern={data.background ?? "plain"} /> : <Background style={background} blobs={blobs} />}
      {scenes.map((s, i) => {
        const { from, d } = starts[i];
        return (
          <Sequence key={i} from={from} durationInFrames={d} name={`${i + 1}. ${s.type}`}>
            <BrandProvider value={mergeBrand(theme, s.color, s.textColor, style)}>
            <SpeedProvider value={s.speed || 1}>
              {s.bg && <AbsoluteFill style={{ background: s.bg }} />}
              {style === "neon" && <Ghost text={autoGhost(s)} />}
              {decor !== "none" && confetti !== "none" && s.confetti !== false && (decor === "depth" || decor === "sparkles"
                ? <DepthDecor seed={`scene-${i}`} kind={decor as any} amount={confetti === "light" || ["list", "features", "image", "burst", "chart"].includes(s.type) ? "light" : "full"} />
                : <Decor style={decor as any} seed={`scene-${i}`} amount={confetti === "light" || ["list", "features", "image"].includes(s.type) ? "light" : "full"} />)}
              <SceneShell cam={style === "neon"} duration={d} scale={s.scale} offsetX={s.offsetX} offsetY={s.offsetY} rotate={s.rotate} transition={s.transition}>
                <Sequence from={Math.round((s.delay ?? 0) * fps)} layout="none" name="content">{renderScene(s, style)}</Sequence>
              </SceneShell>
            </SpeedProvider>
            </BrandProvider>
            {sfxEnabled && sceneSfx(s, fps, sfxMap).filter((h) => h.frame < d).map((h, k) => (
              <Sequence key={k} from={h.frame} name={h.src}>
                <Audio src={asset(h.src)} volume={h.volume * sfxVolume} />
              </Sequence>
            ))}
            {s.voSrc && !voiceover && (
              <Sequence from={Math.round((s.voDelay ?? 0.15) * fps)} name="voiceover">
                <Audio src={asset(s.voSrc)} volume={(s.voVolume ?? 1) * voVolume} />
              </Sequence>
            )}
          </Sequence>
        );
      })}
      {watermark && <Watermark />}
      {progress && <Progress />}
      {voiceover && <Audio src={asset(voiceover)} volume={voVolume} />}
      {music && <Audio src={asset(music)} volume={musicVol} loop />}
    </AbsoluteFill>
    </FontGate>
    </BrandProvider>
  );
};
