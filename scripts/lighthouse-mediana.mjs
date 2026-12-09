// Mediana das rodadas do Lighthouse CI (LCP, CLS, TBT e nota de desempenho).
// Lê os relatórios que o `lhci autorun` grava em .lighthouseci/relatorios/ (ou na pasta passada como argumento)
// e imprime uma linha pronta para o README e o JSON com cada rodada. No CI, a linha vai para o resumo do job.
// Uso: node scripts/lighthouse-mediana.mjs [pasta] [--json saida.json]
import { readdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const iJson = args.indexOf('--json');
const saidaJson = iJson >= 0 ? args[iJson + 1] : null;
const pasta = args.find((a, i) => !a.startsWith('--') && (iJson < 0 || i !== iJson + 1)) || '.lighthouseci/relatorios';

export function mediana(valores) {
  const v = [...valores].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

const arquivos = readdirSync(pasta).filter((f) => f.endsWith('.report.json')).sort();
if (!arquivos.length) {
  console.error(`Nenhum *.report.json em ${pasta}`);
  process.exit(1);
}

const rodadas = arquivos.map((f) => {
  const lhr = JSON.parse(readFileSync(path.join(pasta, f), 'utf8'));
  return {
    arquivo: f,
    url: new URL(lhr.requestedUrl || lhr.finalDisplayedUrl).pathname,
    data: lhr.fetchTime,
    lighthouse: lhr.lighthouseVersion,
    lcp_ms: Math.round(lhr.audits['largest-contentful-paint'].numericValue),
    cls: Number(lhr.audits['cumulative-layout-shift'].numericValue.toFixed(3)),
    tbt_ms: Math.round(lhr.audits['total-blocking-time'].numericValue),
    desempenho: Math.round(lhr.categories.performance.score * 100),
  };
});

// Uma mediana por página: a home continua no topo do JSON (é o número do README) e cada URL fica em `paginas`.
export function resumir(lista) {
  return {
    lcp_ms: mediana(lista.map((r) => r.lcp_ms)),
    cls: mediana(lista.map((r) => r.cls)),
    tbt_ms: mediana(lista.map((r) => r.tbt_ms)),
    desempenho: mediana(lista.map((r) => r.desempenho)),
    n: lista.length,
  };
}

const urls = [...new Set(rodadas.map((r) => r.url))].sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)));
const paginas = Object.fromEntries(urls.map((u) => [u, resumir(rodadas.filter((r) => r.url === u))]));
const principal = paginas['/'] || paginas[urls[0]];

const resumo = {
  metodo: `Lighthouse ${rodadas[0].lighthouse}, perfil mobile (laboratório), build estático servido pelo lhci, ${principal.n} rodadas por página, mediana`,
  data: rodadas.map((r) => r.data).sort().at(-1).slice(0, 10),
  lcp_ms: principal.lcp_ms,
  cls: principal.cls,
  tbt_ms: principal.tbt_ms,
  desempenho: principal.desempenho,
  paginas,
  rodadas,
};

const linhas = urls.map((u) => {
  const p = paginas[u];
  return `${u}: LCP ${p.lcp_ms} ms · CLS ${p.cls} · TBT ${p.tbt_ms} ms · desempenho ${p.desempenho} (mediana de ${p.n} rodadas)`;
});
const texto = `${linhas.join('\n')}\n(${resumo.data})`;
console.log(texto);
if (saidaJson) writeFileSync(saidaJson, JSON.stringify(resumo, null, 2) + '\n');
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Lighthouse\n\n${linhas.map((l) => `- ${l}`).join('\n')}\n`);
