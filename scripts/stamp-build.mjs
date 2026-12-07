import { readFileSync, writeFileSync } from 'node:fs';

// Both CI builds for a commit must ship the same client and manifest ID.
if (process.env.GITHUB_SHA) {
  const path = new URL('../public/version.json', import.meta.url);
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  manifest.build = process.env.GITHUB_SHA;
  writeFileSync(path, JSON.stringify(manifest, null, 2) + '\n');
}
