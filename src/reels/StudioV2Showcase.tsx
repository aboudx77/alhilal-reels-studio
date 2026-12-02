import React from "react";
import { Sequence } from "remotion";
import { ReelStage } from "../components/ReelStage";
import {
  CompleteCTACard,
  DocumentFolderSVG,
  GeoRouteSVG,
  KineticHeader,
  StatefulHeroWindow,
} from "../components/v2";

export const STUDIO_V2_SHOWCASE_FRAMES = 270; // 9 ثوانٍ @ 30fps

const SCENE_DUR = 90; // 3 ثوانٍ لكل مشهد

const Scene01LightAdvisory: React.FC = () => {
  return (
    <ReelStage
      themePreset="academic-navy"
      surface="light"
      chromeMode="clean"
      overlay={{
        mode: "light",
        grainOpacity: 0.028,
        paperOpacity: 0.04,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 34,
        }}
      >
        <KineticHeader
          eyebrow="القبول الطبي المباشر"
          lines={[
            { text: "ادرس الطب البشري" },
            { text: "أو الصيدلة بتكلفة أوفر", highlight: "بتكلفة أوفر" },
          ]}
          highlightFrame={12}
          startFrame={0}
          mode="light"
          fontSize={58}
        />

        <StatefulHeroWindow
          windowTitle="ملف الطالب الاستشاري"
          tabs={[
            { id: "req", label: "الأوراق والشروط" },
            { id: "cost", label: "القسط السنوي" },
          ]}
          initialTabIndex={0}
          nextTabIndex={1}
          tabSwitchFrame={20}
          statusBefore="قيد المراجعة"
          statusAfter="مكتمل ✓"
          completeFrame={38}
          progressStartFrame={0}
          items={[
            {
              id: "gpa",
              title: "الشهادة الثانوية",
              subtitle: "قبول مباشر بدون سنة تحضيرية",
              badge: "معتمد",
            },
            {
              id: "lang",
              title: "الدراسة بالإنجليزية",
              subtitle: "جامعات حكومية معترف بها",
              badge: "100%",
            },
            {
              id: "visa",
              title: "ملف التأشيرة والسكن",
              subtitle: "متابعة كاملة من المطار للجامعة",
              badge: "جاهز",
            },
          ]}
          morphFrame={34}
          heroMetric={{
            label: "القسط السنوي المبدئي في كازاخستان",
            value: 3200,
            prefix: "$",
            caption: "شامل إجراءات القبول والاستقبال الجامعي",
          }}
          mode="light"
        />
      </div>
    </ReelStage>
  );
};

const Scene02DarkRouteAndFolder: React.FC = () => {
  return (
    <ReelStage
      themePreset="academic-navy"
      surface="dark"
      concentricRings={true}
      chromeMode="clean"
      overlay={{
        mode: "dark",
        grainOpacity: 0.03,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28,
        }}
      >
        <KineticHeader
          eyebrow="رحلتك الأكاديمية من الباب للجامعة"
          lines={[{ text: "مسار قبولك خطوة بخطوة", highlight: "خطوة بخطوة" }]}
          highlightFrame={10}
          startFrame={0}
          mode="dark"
          fontSize={54}
        />

        <GeoRouteSVG
          nodes={[
            { id: "origin", label: "سوريا / تركيا", sublabel: "تجهيز الأوراق" },
            { id: "embassy", label: "السفارة", sublabel: "اعتماد التأشيرة" },
            { id: "dest", label: "كازاخستان", sublabel: "استقبال وسكن" },
          ]}
          startFrame={2}
          endFrame={40}
          mode="dark"
        />

        <DocumentFolderSVG
          documents={["الشهادة", "جواز السفر", "الترجمة"]}
          stampLabel="ملفك جاهز ✓"
          mergeStartFrame={6}
          stampFrame={24}
          mode="dark"
        />
      </div>
    </ReelStage>
  );
};

const Scene03CompleteCTA: React.FC = () => {
  return (
    <ReelStage
      themePreset="academic-navy"
      surface="dark"
      concentricRings={true}
      chromeMode="clean"
      overlay={{
        mode: "dark",
        grainOpacity: 0.03,
      }}
    >
      <CompleteCTACard
        headline="احجز استشارتك المجانية الآن"
        subtitle="فريق الهلال يجهز قبولك وملف التأشيرة من البداية"
        whatsappNumber="+90 534 732 8625"
        handle="@alhilal.education"
        clickFrame={36}
        showCursor={true}
      />
    </ReelStage>
  );
};

/**
 * كومبوزيشن اختباري قصير (9 ثوانٍ / 270 فريم @ 30fps)
 * للتحقق من محرك Studio Engine V2 عبر 3 مشاهد متتابعة (light -> dark -> CTA).
 */
export const StudioV2Showcase: React.FC = () => {
  return (
    <>
      <Sequence from={0} durationInFrames={SCENE_DUR}>
        <Scene01LightAdvisory />
      </Sequence>
      <Sequence from={SCENE_DUR} durationInFrames={SCENE_DUR}>
        <Scene02DarkRouteAndFolder />
      </Sequence>
      <Sequence from={SCENE_DUR * 2} durationInFrames={SCENE_DUR}>
        <Scene03CompleteCTA />
      </Sequence>
    </>
  );
};
