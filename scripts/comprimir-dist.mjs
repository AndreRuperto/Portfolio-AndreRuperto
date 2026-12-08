// Pré-comprime em Brotli (nível máximo) os arquivos de texto com hash de backend/dist/assets.
// O servidor entrega o .br quando o navegador aceita br (backend/src/precomprimido.js); senão, o original.
// Comprimir no build sai de graça em produção: nível 11 é lento demais para fazer a cada requisição.
// Uso: node scripts/comprimir-dist.mjs [pasta]   (padrão: backend/dist/assets)
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

const pasta = process.argv[2] || 'backend/dist/assets';
const TIPOS = /\.(js|css|svg|json|txt|mjs)$/i;
const MINIMO = 1024; // abaixo disso o ganho não paga o cabeçalho

let total = 0, antes = 0, depois = 0;
for (const nome of readdirSync(pasta, { recursive: true })) {
  const arquivo = path.join(pasta, String(nome));
  if (!TIPOS.test(arquivo) || !statSync(arquivo).isFile()) continue;
  const original = readFileSync(arquivo);
  if (original.length < MINIMO) continue;
  const br = brotliCompressSync(original, {
    params: {
      [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
      [constants.BROTLI_PARAM_SIZE_HINT]: original.length,
    },
  });
  if (br.length >= original.length) continue;
  writeFileSync(`${arquivo}.br`, br);
  total += 1; antes += original.length; depois += br.length;
}
console.log(`Brotli: ${total} arquivos, ${(antes / 1024).toFixed(0)} kB → ${(depois / 1024).toFixed(0)} kB`);
