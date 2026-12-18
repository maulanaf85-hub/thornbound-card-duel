// THORNBOUND hand-in program (Node 22, standard library only).
// Copies the playable game and its screenshots into the output directory and
// writes dossier.json with the kit library, exactly as the gate rebuilds it.
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: only the text cap shapes the dossier bytes; the rest make
// a local run refuse anything the gate would refuse (over 4 screenshots, one
// over 256 KiB, an oversized game tree), so problems surface before submit.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryIntoOutput(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
}

function writeDossierOrReport(): void {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, gateCaps));
    console.log('thornbound: game/, screenshots/ and dossier.json written to', outputDir);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error('thornbound: dossier refused:', err.message);
    process.exitCode = 1;
  }
}

copyEntryIntoOutput();
writeDossierOrReport();
