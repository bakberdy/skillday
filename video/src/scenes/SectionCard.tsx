import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Fade } from "../components/Fade";
import { COLORS, FONT, roleOf } from "../theme";
import type { TimelineScene } from "../types";

export const SectionCard: React.FC<{ scene: Extract<TimelineScene, { type: "section" }> }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const role = roleOf(scene.role);
  const pop = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 120 } });
  const sub = spring({ frame: frame - 18, fps, config: { damping: 200 } });
  return (
    <Fade fadeIn={10} fadeOut={10}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1000px 620px at 30% 40%, ${role.color}33, ${COLORS.bg})`,
          fontFamily: FONT,
          color: COLORS.text,
          justifyContent: "center",
          paddingLeft: 190,
        }}
      >
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 40,
            background: role.color,
            color: "#0b1220",
            fontSize: 96,
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${0.6 + 0.4 * pop})`,
            opacity: pop,
          }}
        >
          {scene.index + 1}
        </div>
        <div style={{ marginTop: 44, fontSize: 150, fontWeight: 800, letterSpacing: -3, opacity: pop, transform: `translateX(${interpolate(pop, [0, 1], [-60, 0])}px)` }}>
          {role.label}
        </div>
        <div style={{ marginTop: 14, fontSize: 52, color: COLORS.muted, fontWeight: 500, opacity: sub }}>{role.tagline}</div>
      </AbsoluteFill>
    </Fade>
  );
};
