// Builds voiceover/skillday-walkthrough.json from the recorded narration lines.
//
//   npm run script
//
// Reads   public/clips/<role>.marks.json   (narration lines with their video time)
// Writes  voiceover/skillday-walkthrough.json  (input of tools/voiceover.mts)

import { readFileSync, writeFileSync } from "node:fs";

type Mark = { t: number; text: string };

const ROLES = ["visitor", "student", "business", "admin"] as const;

const INTRO =
  "This is SkillDay, a marketplace that connects university students with small businesses. In this walkthrough, you will follow each of the four roles: the visitor, the student, the business owner, and the admin.";

const CARDS: Record<(typeof ROLES)[number], string> = {
  visitor: "First, the visitor. No account is needed to look around.",
  student: "Second, the student. Students are approved by the team, then apply for tasks and deliver the work.",
  business: "Third, the business owner. Owners post scoped tasks, choose one student, and review the result.",
  admin: "Fourth, the admin. The team approves students, tracks payments, and reads the feedback.",
};

const OUTRO =
  "That is the whole flow of SkillDay. Clearly scoped tasks, reviewed students, a visible price, and a shareable record of the work. Try it at skill day dot vercel dot app.";

// What is spoken can differ from what is shown: abbreviations are spelled out.
const spoken = (text: string) => text.replace(/\bCSV\b/g, "C-S-V");

const scenes: { id: string; text: string }[] = [{ id: "intro", text: spoken(INTRO) }];

for (const role of ROLES) {
  scenes.push({ id: `${role}-card`, text: spoken(CARDS[role]) });
  const marks: Mark[] = JSON.parse(readFileSync(`public/clips/${role}.marks.json`, "utf8"));
  marks.forEach((mark, i) => {
    scenes.push({ id: `${role}-${String(i + 1).padStart(2, "0")}`, text: spoken(mark.text) });
  });
}

scenes.push({ id: "outro", text: spoken(OUTRO) });

writeFileSync(
  "voiceover/skillday-walkthrough.json",
  JSON.stringify({ scenes }, null, 2) + "\n",
);

const chars = scenes.reduce((n, s) => n + s.text.length, 0);
console.log(`${scenes.length} scenes, ${chars} characters, about ${Math.round(chars / 15 / 60 * 10) / 10} minutes of speech`);
