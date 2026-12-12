import { mkdirSync, writeFileSync } from "node:fs";

// Candidates considered for the honest restart popup. The winner (first)
// wins on contrast: the update is trivial (one icon), the timing is
// deliberately maximally destructive (40 unsaved tabs plus a half-typed
// password you will have to reconstruct), and the fake escape hatch
// ('Later') is exposed as just letting the popup pick an even worse
// moment. Concrete loss beats a generic complaint about restarting.
//
// Iteration 2: the first version ended on the vague threat "I'll pick
// your deadline". The rewrite spends the unused character budget on a
// concrete, scheduled humiliation instead -- returning mid-presentation,
// five minutes before the deadline -- so 'Later' reads as a timed threat
// rather than a shrug. Validation was hardened at the same time (below).
const candidates: string[] = [
  "Restart required for an update that changes one icon: I waited for 40 unsaved tabs and a half-typed password - click 'Later' and I'll return mid-presentation, five minutes before your deadline.",
  "I've had this update ready for hours; I waited for 40 unsaved tabs because 'Remind me later' is funnier when later is mid-presentation.",
  "Restart required: I saw all 40 unsaved tabs, especially the form that times out - 'Remind me later' just lets me choose an even worse moment.",
  "I could have asked at 3 tabs, but I waited for 40, your half-typed email, and the checkout code - restart now, or click 'Later' and I'll ask mid-sentence.",
];

// The bounty wants ONE line of at most 199 characters. Length alone is
// not enough: a stray newline, leading/trailing whitespace, doubled
// spaces, or a second sentence would all slip past a length check and
// break the one-line popup format, so reject each explicitly. Every
// candidate is validated, not just the winner, so reordering the list
// can never promote an invalid line.
function validateEntry(entry: string, label: string): void {
  if (entry.length < 1 || entry.length > 199) {
    throw new Error(`${label} must be 1-199 characters, got ${entry.length}`);
  }
  if (entry !== entry.trim()) {
    throw new Error(`${label} must not have leading or trailing whitespace`);
  }
  if (/[\r\n\t]/.test(entry)) {
    throw new Error(`${label} must be a single line (no newline or tab)`);
  }
  if (/ {2,}/.test(entry)) {
    throw new Error(`${label} must not contain doubled spaces`);
  }
  // Exactly one sentence: a single terminator, and it must be final.
  const terminators = entry.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(entry)) {
    throw new Error(
      `${label} must be exactly one sentence ending in . ! or ?, got ${terminators.length} terminator(s)`,
    );
  }
}

candidates.forEach((candidate, i) => validateEntry(candidate, `Candidate ${i}`));

if (new Set(candidates).size !== candidates.length) {
  throw new Error("Candidates must be unique");
}

const entry: string = candidates[0];

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");
