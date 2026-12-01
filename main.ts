// Underloam — the hand-in program (Node 22, standard library only).
//
// The game itself is game/: static files a desktop browser opens offline (game/index.html and its
// ES modules, no library, no network request). This program copies game/ and screenshots/ next to
// it into the output directory and writes dossier.json, the summary the judge reads, with the kit's
// vendored make.fun library. It reads no clock and no randomness, so two runs write the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts      (the grader uses /output)

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The gate's own caps (the scorer's gate.json): only text_max_bytes shapes the bytes, the rest only refuse. */
const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy one directory of the repository into the output, refusing links so the gate never meets one. */
function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (!existsSync(from)) return;
  cpSync(from, to, { recursive: true, verbatimSymlinks: true });
}

/** Every refusal worth printing before the library's own words: missing parts and the screenshot rules. */
function preflightProblems(): string[] {
  const problems: string[] = [];
  if (!existsSync(join(outputDir, 'game', 'index.html'))) problems.push('game/index.html is missing');
  const shotsDir = join(outputDir, 'screenshots');
  const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort() : [];
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images (3 or 4 wanted)`);
  for (const name of shots) {
    const bytes = lstatSync(join(shotsDir, name)).size;
    if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
  }
  return problems;
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, GATE_CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const lines = preflightProblems();
  console.error(['main.ts: no dossier.json written.', ...lines.map((l) => `  - ${l}`), `  (buildDossier: ${err.message})`].join('\n'));
  process.exitCode = 1;
}
