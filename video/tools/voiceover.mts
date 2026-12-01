// Generates per-scene voiceover MP3s for a video.
//
//   npm run voice -- <video-id>            draft voice (free, macOS `say`)
//   npm run voice -- <video-id> --final    ElevenLabs (spends credits)
//   options: --only <scene-id>  --force
//
// Reads   voiceover/<video-id>.json
// Writes  public/voiceover/<video-id>/<scene-id>.mp3 + manifest.json
// A scene is regenerated only when its text, voice, model or mode changed.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

type Scene = { id: string; text: string };
type Config = {
  voiceId?: string;
  modelId?: string;
  draftVoice?: string;
  draftRate?: number;
  voiceSettings?: Record<string, number | boolean>;
  scenes: Scene[];
};
type ManifestEntry = { id: string; file: string; hash: string; mode: "draft" | "final" };

const args = process.argv.slice(2);
const videoId = args.find((a) => !a.startsWith("--"));
const final = args.includes("--final");
const force = args.includes("--force");
const onlyIdx = args.indexOf("--only");
const only = onlyIdx >= 0 ? args[onlyIdx + 1] : undefined;

if (!videoId) {
  console.error("Usage: npm run voice -- <video-id> [--final] [--only <scene-id>] [--force]");
  process.exit(1);
}

const configPath = join("voiceover", `${videoId}.json`);
if (!existsSync(configPath)) {
  console.error(`Not found: ${configPath}`);
  process.exit(1);
}
const config: Config = JSON.parse(readFileSync(configPath, "utf8"));

const ids = new Set<string>();
for (const s of config.scenes) {
  if (!/^[a-z0-9-]+$/.test(s.id)) throw new Error(`Bad scene id "${s.id}": use a-z, 0-9, -`);
  if (ids.has(s.id)) throw new Error(`Duplicate scene id "${s.id}"`);
  ids.add(s.id);
}

const mode = final ? "final" : "draft";
const voiceId = config.voiceId ?? process.env.ELEVENLABS_VOICE_ID;
const modelId = config.modelId ?? "eleven_multilingual_v2";
const draftVoice = config.draftVoice ?? "Daniel";
const draftRate = config.draftRate ?? 165;
const voiceSettings = config.voiceSettings ?? {
  stability: 0.5,
  similarity_boost: 0.75,
  style: 0.2,
  use_speaker_boost: true,
};

if (final) {
  if (!process.env.ELEVENLABS_API_KEY) {
    console.error("ELEVENLABS_API_KEY is missing. Put it in .env (see .env.example).");
    process.exit(1);
  }
  if (!voiceId) {
    console.error("No voice: set voiceId in the config or ELEVENLABS_VOICE_ID in .env.");
    process.exit(1);
  }
}

const outDir = join("public", "voiceover", videoId);
mkdirSync(outDir, { recursive: true });
const manifestPath = join(outDir, "manifest.json");
const previous: ManifestEntry[] = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, "utf8")).scenes
  : [];

const hashOf = (s: Scene) =>
  createHash("sha256")
    .update(
      JSON.stringify(
        final
          ? { mode, text: s.text, voiceId, modelId, voiceSettings }
          : { mode, text: s.text, draftVoice, draftRate },
      ),
    )
    .digest("hex")
    .slice(0, 16);

const toMp3 = (input: string, output: string) =>
  execFileSync(
    "npx",
    ["remotion", "ffmpeg", "-y", "-loglevel", "error", "-i", input, "-codec:a", "libmp3lame", "-b:a", "128k", output],
    { stdio: "inherit" },
  );

async function generateFinal(scene: Scene, index: number, file: string) {
  const prev = config.scenes[index - 1]?.text;
  const next = config.scenes[index + 1]?.text;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY!,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: scene.text,
        model_id: modelId,
        voice_settings: voiceSettings,
        // Neighbouring text keeps intonation continuous across scene files.
        ...(prev ? { previous_text: prev } : {}),
        ...(next ? { next_text: next } : {}),
      }),
    },
  );
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

function generateDraft(scene: Scene, file: string) {
  const tmp = join(tmpdir(), `voice-${process.pid}-${scene.id}.wav`);
  execFileSync("say", ["-v", draftVoice, "-r", String(draftRate), "--data-format=LEI16@22050", "-o", tmp, scene.text]);
  toMp3(tmp, file);
  rmSync(tmp, { force: true });
}

const manifest: ManifestEntry[] = [];
let generated = 0;
let chars = 0;

for (const [index, scene] of config.scenes.entries()) {
  const file = join(outDir, `${scene.id}.mp3`);
  const hash = hashOf(scene);
  const old = previous.find((p) => p.id === scene.id);
  const skip = (only && only !== scene.id) || (!force && old?.hash === hash && existsSync(file));

  if (skip) {
    if (old) manifest.push(old);
    continue;
  }

  process.stdout.write(`${mode} ${scene.id} … `);
  if (final) await generateFinal(scene, index, file);
  else generateDraft(scene, file);
  console.log("ok");

  manifest.push({ id: scene.id, file: `voiceover/${videoId}/${scene.id}.mp3`, hash, mode });
  generated++;
  chars += scene.text.length;
}

writeFileSync(manifestPath, JSON.stringify({ videoId, scenes: manifest }, null, 2) + "\n");

const drafts = manifest.filter((m) => m.mode === "draft").length;
console.log(
  `\n${generated} generated (${chars} chars), ${manifest.length - generated} unchanged.` +
    (drafts ? ` ${drafts} scene(s) still on draft voice.` : " All scenes final."),
);
