// THE MISSING MINUTE — Spot What Changed Between Two Moments
// Node 22, standard library only. Copies game/ and screenshots/ beside this
// file into MAKEFUN_OUTPUT_DIR (or /output in the grader) and writes the
// dossier.json the judge reads, using the vendored make.fun library.
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   then open the printed local address.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: dossier text budget, at most four
// screenshots of 256 KiB each, and the game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(from: string, to: string): void {
  if (!existsSync(from)) throw new Error(`missing ${from} beside main.ts`);
  cpSync(from, to, { recursive: true });
}

mkdirSync(out, { recursive: true });
copyEntry(join(here, 'game'), join(out, 'game'));
mkdirSync(join(out, 'screenshots'), { recursive: true });
copyEntry(join(here, 'screenshots'), join(out, 'screenshots'));

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  console.log(`dossier.json written (${dossier.length} bytes) to ${out}`);
  console.log(`screenshots handed in: ${shots.join(', ')} (first is the cover)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
