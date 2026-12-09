// Orçamento de tamanho do que a home baixa logo de cara (JS e CSS iniciais, gzip).
// Lê dist/index.html, soma os scripts e os modulepreload/stylesheet citados e falha se passar do limite.
// Uso: npm run build && node scripts/orcamento-bundle.mjs
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const DIST = process.argv[2] || "dist";
const ORCAMENTO_KB = { js: 100, css: 15 }; // gzip; medido em 08/12/2026: JS 86,0 kB (era 125,2 antes de tirar toast, sonner e tooltip), CSS 10,8 kB

const html = readFileSync(join(DIST, "index.html"), "utf8");
const refs = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(js|css))"/g)].map((m) => ({ arquivo: m[1], tipo: m[2] }));
if (refs.length === 0) {
  console.error("Nenhum asset encontrado em dist/index.html: rode o build antes.");
  process.exit(1);
}

const total = { js: 0, css: 0 };
for (const { arquivo, tipo } of refs) {
  const caminho = join(DIST, arquivo);
  if (!existsSync(caminho)) continue;
  const kb = gzipSync(readFileSync(caminho)).length / 1024;
  total[tipo] += kb;
  console.log(`${tipo.toUpperCase().padEnd(3)} ${kb.toFixed(1).padStart(7)} kB  ${arquivo}`);
}

let estourou = false;
for (const tipo of ["js", "css"]) {
  const ok = total[tipo] <= ORCAMENTO_KB[tipo];
  if (!ok) estourou = true;
  console.log(`${ok ? "ok " : "ERRO"} ${tipo.toUpperCase()} inicial: ${total[tipo].toFixed(1)} kB de ${ORCAMENTO_KB[tipo]} kB (gzip)`);
}
process.exit(estourou ? 1 : 0);
