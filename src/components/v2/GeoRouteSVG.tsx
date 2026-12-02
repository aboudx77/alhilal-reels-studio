import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../../brand";

export interface GeoRouteNode {
  id: string;
  label: string;
  sublabel?: string;
}

export interface GeoRouteSVGProps {
  /** العقد المسمّاة بالترتيب (2 إلى 3 عقد، مثلاً: سوريا / تركيا -> كازاخستان أو القبول -> السفارة -> المطار) */
  nodes: GeoRouteNode[];
  /** إطار بدء انطلاق المسار */
  startFrame?: number;
  /** إطار وصول المسار للنهاية */
  endFrame?: number;
  /** وضع الإضاءة */
  mode?: "light" | "dark";
}

interface Point {
  x: number;
  y: number;
}

const quadBezier = (p0: Point, p1: Point, p2: Point, t: number): Point => {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
};

const quadTangentDeg = (p0: Point, p1: Point, p2: Point, t: number): number => {
  const dx = 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

/**
 * خريطة وأقواس جغرافية متجهة (SVG نقي):
 * - مسار منحني متقطع يتحرك بـ stroke-dashoffset.
 * - أيقونة طائرة تتحرك على المسار وتضيء كل محطة عند الوصول مع قائمة خطوات متزامنة.
 */
export const GeoRouteSVG: React.FC<GeoRouteSVGProps> = ({
  nodes,
  startFrame = 4,
  endFrame = 62,
  mode,
}) => {
  const brand = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMode = mode ?? (brand.isDark ? "dark" : "light");
  const isLight = resolvedMode === "light";

  const travelP = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const width = 920;
  const height = 280;
  // في الواجهة العربية RTL: ينطلق المسار من اليمين إلى اليسار
  const startPt: Point = { x: 790, y: 185 };
  const ctrlPt: Point = { x: 460, y: 38 };
  const endPt: Point = { x: 130, y: 175 };

  const planePos = quadBezier(startPt, ctrlPt, endPt, travelP);
  const planeAngle = quadTangentDeg(startPt, ctrlPt, endPt, travelP);

  const count = Math.max(2, nodes.length);
  const stationTs = nodes.map((_, idx) => idx / (count - 1));

  const primaryStroke = isLight ? "#14213D" : "#EDC065";
  const trackStroke = isLight
    ? "rgba(20, 33, 61, 0.16)"
    : "rgba(250, 248, 244, 0.2)";
  const cardBg = isLight
    ? "rgba(255, 255, 255, 0.92)"
    : "rgba(20, 34, 66, 0.86)";
  const cardBorder = isLight
    ? "rgba(20, 33, 61, 0.1)"
    : "rgba(237, 192, 101, 0.28)";
  const textColor = isLight ? "#14213D" : "#FAF8F4";
  const mutedColor = isLight ? "#5A6578" : "#CBD5E1";

  const dashOffset = -(frame * 2.4);

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        direction: "rtl",
      }}
    >
      <div
        style={{
          width: "100%",
          borderRadius: 28,
          background: cardBg,
          border: `1.5px solid ${cardBorder}`,
          padding: "18px 20px 12px",
          boxShadow: isLight
            ? "0 18px 40px rgba(20, 33, 61, 0.08)"
            : "0 20px 44px rgba(4, 9, 22, 0.45)",
        }}
      >
        <svg
          width="100%"
          viewBox={`0 0 ${width} ${height}`}
          style={{ display: "block", overflow: "visible" }}
        >
          {/* شبكة جغرافية خفيفة داخل الخريطة */}
          <ellipse
            cx={width / 2}
            cy={height / 2 + 25}
            rx={380}
            ry={110}
            fill="none"
            stroke={trackStroke}
            strokeWidth={1.2}
            strokeDasharray="6 8"
          />

          {/* المسار الخلفي المتقطع المتحرك */}
          <path
            d={`M ${startPt.x} ${startPt.y} Q ${ctrlPt.x} ${ctrlPt.y} ${endPt.x} ${endPt.y}`}
            fill="none"
            stroke={trackStroke}
            strokeWidth={4}
            strokeDasharray="10 10"
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
          />

          {/* المسار المكتمل المضيء */}
          <path
            d={`M ${startPt.x} ${startPt.y} Q ${ctrlPt.x} ${ctrlPt.y} ${endPt.x} ${endPt.y}`}
            fill="none"
            stroke={primaryStroke}
            strokeWidth={5}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - travelP}
          />

          {/* المحطات المسمّاة */}
          {nodes.map((node, idx) => {
            const st = stationTs[idx];
            const pt = quadBezier(startPt, ctrlPt, endPt, st);
            const reached = travelP >= st - 0.02;
            const arriveFrame = startFrame + Math.round(st * (endFrame - startFrame));
            const pulse = spring({
              frame: Math.max(0, frame - arriveFrame),
              fps,
              config: { damping: 14, stiffness: 170, mass: 0.7 },
            });

            return (
              <g key={node.id}>
                {reached && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={18 + pulse * 14}
                    fill="none"
                    stroke={primaryStroke}
                    strokeWidth={2}
                    opacity={Math.max(0, 0.55 - pulse * 0.4)}
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={reached ? 13 : 10}
                  fill={reached ? primaryStroke : isLight ? "#FAF8F4" : "#101B33"}
                  stroke={primaryStroke}
                  strokeWidth={3.5}
                />
                <text
                  x={pt.x}
                  y={pt.y + 42}
                  textAnchor="middle"
                  fill={reached ? textColor : mutedColor}
                  fontFamily="Alexandria, IBM Plex Sans Arabic, sans-serif"
                  fontSize={24}
                  fontWeight={700}
                >
                  {node.label}
                </text>
              </g>
            );
          })}

          {/* أيقونة الطائرة المتحركة على المسار */}
          <g
            transform={`translate(${planePos.x}, ${planePos.y}) rotate(${planeAngle})`}
          >
            <circle r={22} fill={primaryStroke} opacity={0.18} />
            <path
              d="M 16 0 L -8 -11 L -3 -2 L -14 -2 L -18 -7 L -21 -7 L -18 0 L -21 7 L -18 7 L -14 2 L -3 2 L -8 11 Z"
              fill={primaryStroke}
            />
          </g>
        </svg>
      </div>

      {/* قائمة الخطوات المتزامنة أسفل الخريطة */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${nodes.length}, 1fr)`,
          gap: 12,
        }}
      >
        {nodes.map((node, idx) => {
          const st = stationTs[idx];
          const active = travelP >= st - 0.02;
          return (
            <div
              key={`step-${node.id}`}
              style={{
                padding: "14px 16px",
                borderRadius: 18,
                backgroundColor: active
                  ? isLight
                    ? "#FFFFFF"
                    : "rgba(237, 192, 101, 0.14)"
                  : isLight
                    ? "rgba(255, 255, 255, 0.55)"
                    : "rgba(255, 255, 255, 0.04)",
                border: `1.5px solid ${
                  active
                    ? isLight
                      ? "#8F6514"
                      : "#EDC065"
                    : cardBorder
                }`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 4,
              }}
            >
              <span
                style={{
                  fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 20,
                  fontWeight: 700,
                  color: active ? (isLight ? "#8F6514" : "#EDC065") : mutedColor,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                0{idx + 1}
              </span>
              <span
                style={{
                  fontFamily: `"Alexandria", "IBM Plex Sans Arabic", sans-serif`,
                  fontSize: 23,
                  fontWeight: 700,
                  color: textColor,
                }}
              >
                {node.label}
              </span>
              {node.sublabel && (
                <span
                  style={{
                    fontFamily: `"IBM Plex Sans Arabic", sans-serif`,
                    fontSize: 19,
                    color: mutedColor,
                  }}
                >
                  {node.sublabel}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
