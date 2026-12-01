import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT } from "../theme";

export const Caption: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 14 });
  const y = interpolate(enter, [0, 1], [24, 0]);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 56,
        display: "flex",
        justifyContent: "center",
        opacity: enter,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 1560,
          padding: "22px 40px",
          borderRadius: 22,
          background: COLORS.card,
          borderLeft: `8px solid ${accent}`,
          color: COLORS.text,
          fontFamily: FONT,
          fontSize: 38,
          fontWeight: 600,
          lineHeight: 1.3,
          textAlign: "center",
          boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
        }}
      >
        {text}
      </div>
    </div>
  );
};
