import React from "react";
import { spring, useVideoConfig } from "remotion";
import { useFrame } from "../time";
import { useBrand } from "../brand";
import { IconTile } from "../components/DrawIcon";
import { Words } from "./Words";

// أيقونة كبيرة بتنط وبتنرسم + جملة تحتها
export const Icon: React.FC<{ icon: string; text: string; highlight?: string[] }> = ({ icon, text, highlight }) => {
  const brand = useBrand();
  const frame = useFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 10, stiffness: 150 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 90, width: "100%" }}>
      <div style={{ transform: `scale(${p}) rotate(${(1 - p) * -25}deg)` }}>
        <IconTile name={icon} size={320} bg={brand.primary} fg="#fff" />
      </div>
      <Words text={text} highlight={highlight} delay={14} size={88} />
    </div>
  );
};
