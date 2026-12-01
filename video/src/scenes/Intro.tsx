import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Fade } from "../components/Fade";
import { COLORS, FONT, ROLES } from "../theme";
import type { TimelineScene } from "../types";

export const Intro: React.FC<{ scene: Extract<TimelineScene, { type: "intro" }> }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 110 } });
  const sub = spring({ frame: frame - 22, fps, config: { damping: 200 } });
  return (
    <Fade fadeIn={0} fadeOut={10}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1200px 700px at 50% 35%, ${COLORS.bgSoft}, ${COLORS.bg})`,
          fontFamily: FONT,
          color: COLORS.text,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ fontSize: 190, fontWeight: 800, letterSpacing: -4, transform: `scale(${0.7 + 0.3 * title})`, opacity: title }}>
          Skill<span style={{ color: "#38bdf8" }}>Day</span>
        </div>
        <div style={{ marginTop: 10, fontSize: 48, color: COLORS.muted, fontWeight: 500, opacity: sub, transform: `translateY(${interpolate(sub, [0, 1], [20, 0])}px)` }}>
          Short paid digital tasks for university students
        </div>
        <div style={{ display: "flex", gap: 20, marginTop: 72 }}>
          {ROLES.map((role, i) => {
            const p = spring({ frame: frame - (48 + i * 9), fps, config: { damping: 18 } });
            return (
              <div
                key={role.id}
                style={{
                  padding: "16px 34px",
                  borderRadius: 999,
                  background: role.color,
                  color: "#0b1220",
                  fontSize: 34,
                  fontWeight: 700,
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
                }}
              >
                {role.label}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Fade>
  );
};
