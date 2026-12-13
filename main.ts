// SUNNY HOOK! Big Fish Bay — entry program (Node 22, standard library only).
//
// The game itself is the static site in game/ (index.html + ES modules, no
// network, no library). This program hands it in: it copies game/ and
// screenshots/ from beside this file into the output directory (/output in
// the grader, $MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json there
// with buildDossier from the vendored make.fun library — the summary the
// judge reads (screenshot contact sheet + source outline).
//
// Run it locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally: node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, mirrored so a local run refuses exactly what the
// grader would refuse: at most 4 screenshots of 256 KiB, game/ within
// 993 entries / 48 MiB / 1000-byte paths, dossier text capped per file.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(entryRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(entryRoot, 'screenshots'))) {
  cpSync(join(entryRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`sunny-hook: wrote game/, screenshots/ and dossier.json (${dossier.length} bytes) to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`sunny-hook: buildDossier refused this entry: ${err.message}`);
    console.error('Fix the named file, then run again — the grader keeps its own run output.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
