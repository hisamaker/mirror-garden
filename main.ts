// Mirror Garden hand-in program.
//
// The grader runs this file twice with Node 22 and expects identical
// bytes both times. It copies the playable game and its screenshots
// into the output directory, then writes dossier.json through the
// kit library in vendor/, which the scorer rebuilds and compares
// byte for byte. Locally, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR || "/output";

for (const part of ["game", "screenshots"]) {
  const source = join(root, part);
  if (!existsSync(source)) {
    throw new Error(`Mirror Garden hand-in: missing ${part}/ beside main.ts`);
  }
}

mkdirSync(output, { recursive: true });

// Clear only the paths this program owns, so a repeated local run
// cannot leave stale files behind for the dossier to pick up.
for (const part of ["game", "screenshots", "dossier.json"]) {
  rmSync(join(output, part), { recursive: true, force: true });
}

cpSync(join(root, "game"), join(output, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(output, "screenshots"), { recursive: true });

const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(output, "dossier.json"), dossier);

console.log(`Mirror Garden dossier written: ${dossier.length} bytes`);
