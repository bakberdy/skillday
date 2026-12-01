// Computes the edit: which part of which clip plays under which voice line.
//
//   npm run timeline
//
// Reads   voiceover/skillday-walkthrough.json, public/voiceover/skillday-walkthrough/*.mp3,
//         public/clips/<role>.webm and <role>.marks.json
// Writes  src/timeline.json  (frame-accurate scene list used by the composition)

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const FPS = 30;
const ROLES = ["visitor", "student", "business", "admin"] as const;
const VOICE_DIR = "public/voiceover/skillday-walkthrough";
const LEAD = 0.25; // start each clip segment slightly before its marker
const PAD = 0.35; // silence after each voice line
const MAX_RATE = 2.5; // fastest playback of a clip segment
const MIN_RATE = 0.6; // slowest playback of a clip segment

type Mark = { t: number; text: string };
type Scene = { id: string; text: string };

const probe = (file: string): number =>
  Number(
    execFileSync("npx", ["remotion", "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file])
      .toString()
      .trim(),
  );

const voice: { scenes: Scene[] } = JSON.parse(readFileSync("voiceover/skillday-walkthrough.json", "utf8"));
const textOf = new Map(voice.scenes.map((s) => [s.id, s.text]));
const audioSec = (id: string) => probe(`${VOICE_DIR}/${id}.mp3`);
const frames = (sec: number) => Math.max(1, Math.round(sec * FPS));

type TimelineScene =
  | { type: "intro" | "outro"; id: string; text: string; from: number; dur: number }
  | { type: "section"; role: string; index: number; id: string; text: string; from: number; dur: number }
  | {
      type: "clip";
      role: string;
      id: string;
      text: string;
      clip: string;
      srcStart: number;
      srcEnd: number;
      rate: number;
      line: number;
      lines: number;
      from: number;
      dur: number;
    };

const scenes: TimelineScene[] = [];
let cursor = 0;
const push = (scene: Omit<TimelineScene, "from"> & { dur: number }) => {
  scenes.push({ ...scene, from: cursor } as TimelineScene);
  cursor += scene.dur;
};

push({ type: "intro", id: "intro", text: textOf.get("intro")!, dur: frames(Math.max(audioSec("intro") + 1.2, 4)) });

ROLES.forEach((role, roleIndex) => {
  const cardId = `${role}-card`;
  push({
    type: "section",
    role,
    index: roleIndex,
    id: cardId,
    text: textOf.get(cardId)!,
    dur: frames(Math.max(audioSec(cardId) + 0.8, 3)),
  });

  const marks: Mark[] = JSON.parse(readFileSync(`public/clips/${role}.marks.json`, "utf8"));
  const clipLength = probe(`public/clips/${role}.webm`);

  marks.forEach((mark, i) => {
    const id = `${role}-${String(i + 1).padStart(2, "0")}`;
    const srcStart = i === 0 ? Math.max(0, mark.t - 0.4) : Math.max(0, mark.t - LEAD);
    const srcEnd = i === marks.length - 1 ? clipLength : Math.max(srcStart + 0.5, marks[i + 1].t - LEAD);
    const segment = srcEnd - srcStart;
    const target = audioSec(id) + PAD;
    const rate = Math.min(MAX_RATE, Math.max(MIN_RATE, segment / target));
    const outSec = Math.max(segment / rate, target);
    push({
      type: "clip",
      role,
      id,
      text: mark.text, // caption: the shown text, not the spoken one
      clip: `clips/${role}.webm`,
      srcStart: Number(srcStart.toFixed(3)),
      srcEnd: Number(srcEnd.toFixed(3)),
      rate: Number(rate.toFixed(4)),
      line: i + 1,
      lines: marks.length,
      dur: frames(outSec),
    });
  });
});

push({ type: "outro", id: "outro", text: textOf.get("outro")!, dur: frames(Math.max(audioSec("outro") + 1.5, 5)) });

writeFileSync("src/timeline.json", JSON.stringify({ fps: FPS, total: cursor, scenes }, null, 2) + "\n");
console.log(`${scenes.length} scenes, ${cursor} frames, ${(cursor / FPS / 60).toFixed(1)} minutes`);
