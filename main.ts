// SUGARWORKS — the midnight bakery, a make.fun pinball entry (Node 22,
// standard library only). The game is this directory's game/ folder: plain
// static files a desktop browser loads offline (game/index.html and its ES
// modules, no library, no network request). This program hands it in: it
// copies game/ and screenshots/ beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The entrypoint also guards the hand-in before the dossier is built: it
// walks game/ and screenshots/ itself and refuses with a readable report when
// a cap the scorer enforces would fail the entry (too many files, a file too
// big, a screenshot over the byte cap, a missing index.html). A failed guard
// prints every problem it found, not just the first, so a build break is
// diagnosable from the one run.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files, in
// all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

// Walk a directory tree the way the dossier walk does, collecting the plain
// facts the caps are checked against: entries, bytes, longest path, and
// whether index.html is present and small enough.
function walkTree(root: string): { entries: number; bytes: number; longestPath: number; indexBytes: number | null } {
  let entries = 0;
  let bytes = 0;
  let longestPath = 0;
  let indexBytes: number | null = null;
  const stack: string[] = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    const dir = rel === '' ? root : join(root, rel);
    let listing: ReturnType<typeof readdirSync>;
    try {
      listing = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of listing) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      entries += 1;
      longestPath = Math.max(longestPath, Buffer.byteLength(path));
      const full = join(root, path);
      const st = lstatSync(full);
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) {
        bytes += st.size;
        if (path === 'index.html') indexBytes = st.size;
      }
    }
  }
  return { entries, bytes, longestPath, indexBytes };
}

function guardEntry(): string[] {
  const problems: string[] = [];
  const gameDir = join(here, 'game');
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing (the page a browser opens, at game/index.html)');
    return problems;
  }
  const tree = walkTree(gameDir);
  if (tree.entries > caps.game_max_files) {
    problems.push(`game/ has ${fmt(tree.entries)} files and directories (max ${fmt(caps.game_max_files)})`);
  }
  if (tree.bytes > caps.game_max_bytes) {
    problems.push(`game/ files come to ${fmt(tree.bytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
  }
  if (tree.longestPath > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
    problems.push(`a path under game/ is ${fmt(tree.longestPath)} bytes (max ${fmt(caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)})`);
  }
  if (tree.indexBytes === null) problems.push('game/index.html is missing (the page a browser opens, at game/\'s root)');
  else if (tree.indexBytes > INDEX_HTML_MAX_BYTES) {
    problems.push(`game/index.html is ${fmt(tree.indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing (it holds the PNG or JPEG screenshots, the first by name the cover)');
    return problems;
  }
  const shots = readdirSync(shotsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (shots.length === 0) problems.push('screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > maxShots) {
    problems.push(`screenshots/ has ${shots.length} files (max ${maxShots}): ${shots.join(', ')}`);
  }
  for (const name of shots) {
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > maxShotBytes) {
      problems.push(`screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
    }
  }
  return problems;
}

const guardProblems = guardEntry();
if (guardProblems.length > 0) {
  console.error(`main.ts: the entry fails its own guard (${guardProblems.length} problem${guardProblems.length === 1 ? '' : 's'}):`);
  for (const p of guardProblems) console.error(`  ${p}`);
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log('main.ts: dossier written.');
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
    process.exitCode = 1;
  }
}
