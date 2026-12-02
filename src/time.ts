import { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";

// سرعة حركة المشهد: كل الأنيميشن بتقرا الفريم من هون (1 = عادي، 1.5 = أسرع، 0.7 = أبطأ)
const SpeedCtx = createContext(1);
export const SpeedProvider = SpeedCtx.Provider;
export const useFrame = () => useCurrentFrame() * useContext(SpeedCtx);
