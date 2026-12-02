// Puppeteer downloads Chrome during `npm install`. Under Node 26 the zip extraction (extract-zip /
// yauzl) stops halfway: the .zip stays in backend/.cache/puppeteer next to a folder without the
// `chrome` binary, and Puppeteer never retries because the folder already exists. In production every
// launch then failed with "Could not find Chrome". The project pins Node 22 in .node-version; this
// script is the guard: if the binary is missing it wipes the cache and installs again. On Railway or
// CI it fails the build when Chrome still cannot be found; on a dev machine it only warns.
import { existsSync, rmSync } from 'fs';
import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = path.join(backendDir, '.cache', 'puppeteer');
process.chdir(backendDir);

async function chromePath() {
  const { default: puppeteer } = await import('puppeteer');
  return puppeteer.executablePath();
}

let executable = await chromePath();
if (existsSync(executable)) {
  console.log(`Chrome do Puppeteer ok: ${executable}`);
  process.exit(0);
}

const strict = Boolean(process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_ENVIRONMENT_NAME || process.env.CI);

console.log(`Chrome não encontrado em ${executable}; reinstalando em ${cacheDir}`);
rmSync(cacheDir, { recursive: true, force: true });
try {
  execSync('npx puppeteer browsers install chrome', { stdio: 'inherit' });
} catch {
  // the check below reports it
}

executable = await chromePath();
if (!existsSync(executable)) {
  console.error(`Chrome continua faltando em ${executable} (Node ${process.version}; use o Node 22 de .node-version)`);
  process.exit(strict ? 1 : 0);
}
console.log(`Chrome do Puppeteer instalado: ${executable}`);
