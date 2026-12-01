import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { ClipScene } from "./scenes/ClipScene";
import { Intro } from "./scenes/Intro";
import { Outro } from "./scenes/Outro";
import { SectionCard } from "./scenes/SectionCard";
import timelineJson from "./timeline.json";
import { COLORS } from "./theme";
import type { Timeline } from "./types";

const timeline = timelineJson as Timeline;
const VOICE_DELAY = 5; // frames before a voice line starts

export const Walkthrough: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
    {timeline.scenes.map((scene) => (
      <Sequence key={scene.id} from={scene.from} durationInFrames={scene.dur} name={scene.id}>
        {scene.type === "intro" && <Intro scene={scene} />}
        {scene.type === "section" && <SectionCard scene={scene} />}
        {scene.type === "clip" && <ClipScene scene={scene} />}
        {scene.type === "outro" && <Outro scene={scene} />}
        <Sequence from={VOICE_DELAY}>
          <Audio src={staticFile(`voiceover/skillday-walkthrough/${scene.id}.mp3`)} />
        </Sequence>
      </Sequence>
    ))}
  </AbsoluteFill>
);
