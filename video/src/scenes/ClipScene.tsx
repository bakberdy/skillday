import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { Caption } from "../components/Caption";
import { Fade } from "../components/Fade";
import { RoleBar } from "../components/RoleBar";
import { roleOf } from "../theme";
import type { TimelineScene } from "../types";

type ClipSceneData = Extract<TimelineScene, { type: "clip" }>;

export const ClipScene: React.FC<{ scene: ClipSceneData }> = ({ scene }) => {
  const { fps } = useVideoConfig();
  const role = roleOf(scene.role);
  const first = scene.line === 1;
  const last = scene.line === scene.lines;

  const trimBefore = Math.round(scene.srcStart * fps);
  const playFrames = Math.min(scene.dur, Math.max(1, Math.round(((scene.srcEnd - scene.srcStart) / scene.rate) * fps)));
  const holdFrames = scene.dur - playFrames;
  const lastSourceFrame = Math.max(trimBefore, Math.round(scene.srcEnd * fps) - 1);

  return (
    <Fade fadeIn={first ? 10 : 0} fadeOut={last ? 10 : 0}>
      <AbsoluteFill style={{ backgroundColor: "#ffffff" }}>
        <Sequence durationInFrames={playFrames} layout="none">
          <OffthreadVideo
            src={staticFile(scene.clip)}
            trimBefore={trimBefore}
            playbackRate={scene.rate}
            muted
            style={{ width: 1920, height: 1080 }}
          />
        </Sequence>
        {holdFrames > 0 && (
          <Sequence from={playFrames} layout="none">
            <Freeze frame={0}>
              <OffthreadVideo
                src={staticFile(scene.clip)}
                trimBefore={lastSourceFrame}
                muted
                style={{ width: 1920, height: 1080 }}
              />
            </Freeze>
          </Sequence>
        )}
      </AbsoluteFill>
      <RoleBar active={scene.role} line={scene.line} lines={scene.lines} />
      <Caption text={scene.text} accent={role.color} />
    </Fade>
  );
};
