// Gera as logos dos projetos e as cenas dos estudos de caso em public/desenhos, com as cores de docs/design/tokens.css.
// Uso: node scripts/desenhos/gerar.mjs [--conferir] [--json]
//   --conferir  não grava; sai com 1 se algum arquivo estiver diferente do que o gerador faria (usado no teste)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LOGOS } from "./logos.mjs";
import { CENAS } from "./cenas.mjs";

if (process.argv.includes("--help")) {
  console.log("node scripts/desenhos/gerar.mjs [--conferir] [--json]\nGrava public/desenhos/logo-<projeto>.svg e cena-<estudo>.svg.");
  process.exit(0);
}
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const css = readFileSync(path.join(raiz, "docs/design/tokens.css"), "utf8");

/** Valor final de um token, seguindo os var(--…). */
function token(nome) {
  const valor = css.match(new RegExp(`${nome}:\\s*([^;]+);`))?.[1].trim();
  if (!valor) throw new Error(`Token ${nome} não existe em docs/design/tokens.css`);
  const alvo = valor.match(/^var\((--[\w-]+)\)$/)?.[1];
  return alvo ? token(alvo) : valor;
}
const CORES = {
  creme: token("--cor-texto-primario"),
  areia: token("--cor-texto-secundario"),
  cinza: token("--cor-borda-forte"),
  brasa: token("--cor-acao-primaria"),
  brasaEscura: token("--cor-acao-primaria-pressionada"),
  selo: token("--cor-fundo-selo"),
  placa: token("--cor-fundo-sutil"),
  elevado: token("--cor-fundo-selecionado"),
  borda: token("--cor-borda-padrao"),
  bordaClara: token("--cor-borda-interativa"),
  superficie: token("--cor-fundo-superficie"),
  base: token("--cor-fundo-base"),
};
const pintar = (svg) => svg
  .replace(/\{(\w+)\}/g, (_, n) => { if (!CORES[n]) throw new Error(`Cor {${n}} não existe`); return CORES[n]; })
  .replace(/(\.\d*?[1-9])0+(?=\D)|\.0+(?=\D)/g, "$1");

const arquivos = {};
for (const [nome, [titulo, desenho]] of Object.entries(LOGOS)) {
  arquivos[`logo-${nome}.svg`] = pintar(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>${titulo}</title><rect x=".5" y=".5" width="63" height="63" rx="14" fill="{placa}" stroke="{borda}"/>${desenho}</svg>\n`);
}
for (const [nome, [titulo, desenho]] of Object.entries(CENAS)) {
  arquivos[`cena-${nome}.svg`] = pintar(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480"><title>${titulo}</title>${desenho}</svg>\n`);
}

const pasta = path.join(raiz, "public/desenhos");
const conferir = process.argv.includes("--conferir");
if (!conferir) mkdirSync(pasta, { recursive: true });
const diferentes = [];
for (const [nome, svg] of Object.entries(arquivos)) {
  const destino = path.join(pasta, nome);
  // O Git no Windows pode trocar a quebra de linha: não conta como diferença.
  if (existsSync(destino) && readFileSync(destino, "utf8").replaceAll("\r\n", "\n") === svg) continue;
  diferentes.push(nome);
  if (!conferir) writeFileSync(destino, svg);
}
const total = Object.keys(arquivos).length;
if (process.argv.includes("--json")) console.log(JSON.stringify({ total, diferentes, gravou: !conferir }));
else if (conferir && diferentes.length) console.error(`Desatualizados: ${diferentes.join(", ")}. Rode: node scripts/desenhos/gerar.mjs`);
else console.log(conferir ? `${total} desenhos em dia.` : `${total} desenhos, ${diferentes.length} gravados em public/desenhos.`);
if (conferir && diferentes.length) process.exit(1);
