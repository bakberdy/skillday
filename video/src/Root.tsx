import { Composition } from "remotion";
import timelineJson from "./timeline.json";
import type { Timeline } from "./types";
import { Walkthrough } from "./Walkthrough";

const timeline = timelineJson as Timeline;

export const Root: React.FC = () => (
  <Composition
    id="walkthrough"
    component={Walkthrough}
    durationInFrames={timeline.total}
    fps={timeline.fps}
    width={1920}
    height={1080}
  />
);
