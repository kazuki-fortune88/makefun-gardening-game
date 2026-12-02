// Kebun Empat Musim — build dossier entry (Node 22 stdlib only).
// Menyalin game/ dan screenshots/ ke direktori output, lalu menulis
// dossier.json dari buildDossier vendor make.fun.

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

try {
  mkdirSync(outDir, { recursive: true });
  for (const name of ['game', 'screenshots']) {
    const src = join(root, name);
    const dst = join(outDir, name);
    rmSync(dst, { recursive: true, force: true });
    cpSync(src, dst, { recursive: true });
  }
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier.json written: ${dossier.length} bytes -> ${join(outDir, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    const reasons: string[] = [];
    reasons.push(`DossierError: ${err.message}`);
    const rec = err as unknown as Record<string, unknown>;
    if (typeof rec.limit === 'string') reasons.push(`limit: ${rec.limit}`);
    if (Array.isArray(rec.reasons)) for (const r of rec.reasons) reasons.push(String(r));
    if (Array.isArray(rec.errors)) for (const r of rec.errors) reasons.push(String(r));
    console.error(reasons.join('\n'));
    process.exit(1);
  }
  if (err instanceof Error) fail(`build failed: ${err.message}`);
  fail(`build failed: ${String(err)}`);
}
