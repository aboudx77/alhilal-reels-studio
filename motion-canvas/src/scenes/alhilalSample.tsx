import { Rect, Txt, makeScene2D } from "@motion-canvas/2d";
import { createRef, easeOutExpo, waitFor } from "@motion-canvas/core";

/**
 * مشهد تجريبي مهيأ لبيئة Motion Canvas وفق هوية شركة الهلال التعليمية (academic-navy)
 * جاهز لتوليد شروحات الخطوات والمسارات الأكاديمية وتصديرها للدمج في Remotion.
 */
export default makeScene2D(function* (view) {
  view.fill("#F7F4EF");

  const card = createRef<Rect>();
  const title = createRef<Txt>();

  view.add(
    <Rect
      ref={card}
      width={880}
      height={320}
      radius={28}
      fill="#FFFFFF"
      stroke="#C99732"
      lineWidth={3}
      opacity={0}
      y={40}
    >
      <Txt
        ref={title}
        text="مسار القبول الجامعي — شركة الهلال"
        fontFamily="Alexandria, IBM Plex Sans Arabic, sans-serif"
        fontSize={44}
        fontWeight={700}
        fill="#14213D"
      />
    </Rect>
  );

  yield* card().opacity(1, 0.5, easeOutExpo);
  yield* card().y(0, 0.5, easeOutExpo);
  yield* waitFor(1.5);
});
