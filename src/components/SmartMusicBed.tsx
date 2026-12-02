import React from "react";
import { interpolate } from "remotion";
import { Audio } from "@remotion/media";
import { asset } from "../assets";

export interface SilenceCut {
  /** لحظة بدء الكتم الدرامي بالثواني (عند الهوك أو نزول الختم) */
  atSec: number;
  /** مدة الكتم الدرامي (محصورة افتراضياً بين 0.2s و 0.4s) */
  durationSec?: number;
  /** زمن التنعيم على الحواف بالثواني لتفادي الطقطقة الصوتية */
  fadeSec?: number;
}

export interface SmartMusicBedProps {
  /** مسار ملف الموسيقى داخل public/ (مثلاً "music/upbeat_1.mp3") */
  src: string;
  /** مستوى الصوت الأساسي بالديسيبل (بين -24 و -28 dB، الافتراضي -26) */
  baseDb?: number;
  /** مقدار الخفض الإضافي أثناء وجود التعليق الصوتي بالديسيبل (الافتراضي -5 dB) */
  duckDb?: number;
  /** فترات الكلام النشط بالثواني [[startSec, endSec], ...] لتطبيق Auto-Ducking */
  speechRangesSec?: [number, number][];
  /** تفعيل الخفض العام طوال الفيديو إذا لم تُمرّر فترات محددة */
  alwaysDuckUnderVo?: boolean;
  /** لحظات الكتم الدرامي المؤقت (Silence Cuts: 0.2s–0.4s) */
  silenceCuts?: SilenceCut[];
  /** معدل الإطارات (افتراضي 30) */
  fps?: number;
  /** المدة الكلية للفيديو بالإطارات لحساب الخروج الناعم (Fade Out) */
  totalFrames: number;
}

const dbToLinear = (db: number) => Math.pow(10, db / 20);

/**
 * فرشة موسيقية تفاعلية (SmartMusicBed) للفيديوهات القادمة (video_02+):
 * - تثبيت مستوى منخفض آمن (-24dB إلى -28dB) تحت الصوت البشري
 * - تطبيق Auto-Ducking سلس أثناء جمل التعليق الصوتي
 * - دعم Silence Cuts لكتم الموسيقى 0.2s–0.4s في اللحظات المفصلية ثم عودتها بنعومة
 */
export const SmartMusicBed: React.FC<SmartMusicBedProps> = ({
  src,
  baseDb = -26,
  duckDb = -5,
  speechRangesSec = [],
  alwaysDuckUnderVo = true,
  silenceCuts = [],
  fps = 30,
  totalFrames,
}) => {
  const safeBaseDb = Math.max(-28, Math.min(-4, baseDb));
  const baseAmp = dbToLinear(safeBaseDb);
  const duckedAmp = dbToLinear(safeBaseDb + duckDb);

  const volumeFn = (frame: number): number => {
    const tSec = frame / fps;
    const totalSec = totalFrames / fps;

    // 1. دخول وخروج ناعمان للفرشة الموسيقية
    const introFade = interpolate(tSec, [0, 0.45], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const outroFade = interpolate(
      tSec,
      [Math.max(0, totalSec - 0.85), Math.max(0.05, totalSec - 0.03)],
      [1, 0],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );

    // 2. حساب Auto-Ducking بناءً على القرب من فترات الكلام
    let duckMultiplier = baseAmp;
    if (speechRangesSec.length > 0) {
      const distSec = Math.min(
        ...speechRangesSec.map(([a, b]) => (tSec < a ? a - tSec : tSec > b ? tSec - b : 0))
      );
      const release = interpolate(distSec, [0, 0.3], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      duckMultiplier = duckedAmp + (baseAmp - duckedAmp) * release;
    } else if (alwaysDuckUnderVo) {
      duckMultiplier = duckedAmp;
    }

    // 3. تطبيق Silence Cuts (0.2s–0.4s كتم درامي عند الهوك أو نزول الختم)
    let silenceGain = 1;
    for (const cut of silenceCuts) {
      const dur = Math.max(0.2, Math.min(0.4, cut.durationSec ?? 0.3));
      const fade = Math.max(0.04, Math.min(0.12, cut.fadeSec ?? 0.06));
      const start = cut.atSec;
      const end = start + dur;

      if (tSec >= start - fade && tSec <= end + fade) {
        if (tSec < start) {
          silenceGain = Math.min(
            silenceGain,
            interpolate(tSec, [start - fade, start], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          );
        } else if (tSec <= end) {
          silenceGain = 0;
        } else {
          silenceGain = Math.min(
            silenceGain,
            interpolate(tSec, [end, end + fade], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          );
        }
      }
    }

    return duckMultiplier * introFade * outroFade * silenceGain;
  };

  return <Audio src={asset(src)} volume={volumeFn} loop />;
};
