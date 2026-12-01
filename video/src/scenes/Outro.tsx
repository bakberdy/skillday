import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Fade } from "../components/Fade";
import { COLORS, FONT, ROLES } from "../theme";
import type { TimelineScene } from "../types";

const POINTS = ["Clearly scoped tasks", "Reviewed students", "A visible price", "A shareable completion record"];

export const Outro: React.FC<{ scene: Extract<TimelineScene, { type: "outro" }> }> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const url = spring({ frame: frame - 70, fps, config: { damping: 14, stiffness: 110 } });
  return (
    <Fade fadeIn={10} fadeOut={0}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1200px 700px at 50% 35%, ${COLORS.bgSoft}, ${COLORS.bg})`,
          fontFamily: FONT,
          color: COLORS.text,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -3, opacity: head }}>
          Skill<span style={{ color: "#38bdf8" }}>Day</span>
        </div>
        <div style={{ marginTop: 46, display: "flex", flexDirection: "column", gap: 18 }}>
          {POINTS.map((point, i) => {
            const p = spring({ frame: frame - (18 + i * 10), fps, config: { damping: 200 } });
            const role = ROLES[i];
            return (
              <div key={point} style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 46, fontWeight: 600, opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-40, 0])}px)` }}>
                <span style={{ width: 22, height: 22, borderRadius: 999, background: role.color, display: "inline-block" }} />
                {point}
              </div>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 70,
            padding: "22px 56px",
            borderRadius: 28,
            background: "#38bdf8",
            color: "#0b1220",
            fontSize: 64,
            fontWeight: 800,
            opacity: url,
            transform: `scale(${0.8 + 0.2 * url})`,
          }}
        >
          skillday.vercel.app
        </div>
        <div style={{ marginTop: 34, fontSize: 28, color: COLORS.muted, opacity: url }}>Built for SDU CSS 468 Digital Marketing</div>
      </AbsoluteFill>
    </Fade>
  );
};
