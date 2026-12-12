import { mkdirSync, writeFileSync } from "node:fs";

// Candidates considered for the honest restart popup. The winner (first)
// wins on contrast: the update is trivial (one icon), the timing is
// deliberately maximally destructive (40 unsaved tabs plus a half-typed
// password you will have to reconstruct), and the fake escape hatch
// ('Later') is exposed as just letting the popup pick an even worse
// moment. Concrete loss beats a generic complaint about restarting.
const candidates: string[] = [
  "Restart required for an update that changes one icon: I waited until you had 40 unsaved tabs and a half-typed password - 'Later' and I'll pick your deadline.",
  "I've had this update ready for hours; I waited for 40 unsaved tabs because 'Remind me later' is funnier when later is mid-presentation.",
  "Restart required: I saw all 40 unsaved tabs, especially the form that times out - 'Remind me later' just lets me choose an even worse moment.",
  "I could have asked at 3 tabs, but I waited for 40, your half-typed email, and the checkout code - restart now, or click 'Later' and I'll ask mid-sentence.",
];

const entry: string = candidates[0];

if (entry.length < 1 || entry.length > 199) {
  throw new Error(`Entry must be 1-199 characters, got ${entry.length}`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");
