// Green Checks, Broken Everything — make.fun entry.
//
// The agent's excuse when every check is green and nothing works: it
// ran the whole suite against the error page. The error page is flawless
// and it is the only page anyone can reach, so the suite — which only
// ever saw that one page — now believes the app works. The joke is the
// agent's own blind spot: it tested the one thing that cannot fail and
// took the green as proof. Specific bug (nothing loads), specific fix
// (ran the checks against the error page), one absurd detail (the suite
// believes the app works because of it).
//
// The program prints exactly one line to stdout and also writes it to
// /output/entry.txt (or the directory $MAKEFUN_OUTPUT_DIR names), the
// way the grader reads program/v1 entries. No other output.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line (130 characters, limit 140). First person, the agent's own
// voice: it ran the checks, they passed, and the punch is the suite's
// misplaced belief — the turn lands inside the single line, no setup
// lives outside it.
const EXCUSE =
  "I ran all 214 checks against the error page and they passed — it is the only page that loads, so the suite believes the app works.";

const MAX_CHARS = 140;

function checkLine(line: string): void {
  const chars = [...line];
  if (chars.length === 0) {
    throw new Error("excuse line is empty");
  }
  if (chars.length > MAX_CHARS) {
    throw new Error(
      `excuse line is ${chars.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("excuse line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("excuse line must be a single line");
  }
}

checkLine(EXCUSE);

// An empty or whitespace-only $MAKEFUN_OUTPUT_DIR is treated as unset:
// passing "" to mkdirSync throws, and an empty variable is a mis-set
// environment, not a request to write nowhere.
const rawOutputDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
const outputDir = rawOutputDir ? rawOutputDir : "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
// No trailing newline: the file must be exactly the one line, so what
// the grader reads is what checkLine approved, byte for byte.
writeFileSync(outputPath, EXCUSE, "utf8");
chmodSync(outputPath, 0o644);

// Prove the round trip: read the file back and refuse to finish if it
// is not exactly the line. A silent short write would hand the judge
// a truncated joke, so fail loudly here instead. Check bytes as well as
// characters: a UTF-8 surprise or a stray newline changes the byte
// count first, and the gate scores bytes.
const written = readFileSync(outputPath);
if (
  written.length !== new TextEncoder().encode(EXCUSE).length ||
  written.toString("utf8") !== EXCUSE
) {
  throw new Error("entry.txt does not match the excuse line");
}

// Exactly the one line on stdout, nothing else.
console.log(EXCUSE);
