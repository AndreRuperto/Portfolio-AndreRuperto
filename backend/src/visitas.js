// Visitas do site: valida o que o navegador manda e monta os números do painel (/admin/visitas).
// Nada que identifique a pessoa é guardado: o user-agent só serve para descartar robôs e separar celular.
import { rotaConhecida } from './paginas.js';

const ROBO = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp|curl|wget|python|axios|node-fetch|go-http|monitor/i;
const CELULAR = /mobi|android|iphone|ipad/i;
const HOST = /^(?=.{1,100}$)[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const FONTE = /^[a-z0-9._-]{1,40}$/;
const ALVOS = new Set(['curriculo-full-stack', 'curriculo-dados', 'github', 'linkedin', 'instagram', 'email', 'whatsapp', 'contato-enviado']);

export const PERIODOS = [7, 30, 90];
const FUSO = 'America/Sao_Paulo';

const ehRobo = (ua) => typeof ua !== 'string' || ua.length === 0 || ROBO.test(ua);

const minusculo = (v) => (typeof v === 'string' ? v.trim().toLowerCase() : '');

function origemValida({ fonte, referencia }) {
  const f = minusculo(fonte);
  if (FONTE.test(f)) return f;
  const host = minusculo(referencia).replace(/^www\./, '');
  return HOST.test(host) ? host : 'direto';
}

function alvoValido(alvo) {
  if (ALVOS.has(alvo)) return alvo;
  if (typeof alvo === 'string' && alvo.startsWith('site:') && HOST.test(alvo.slice(5))) return alvo;
  return null;
}

/** Linha a gravar, ou null quando o pedido é de robô, de outro site ou inválido. */
export function visitaDoPedido(corpo, cabecalhos) {
  const ua = cabecalhos['user-agent'];
  const deOnde = cabecalhos['sec-fetch-site'];
  if (ehRobo(ua) || (deOnde && deOnde !== 'same-origin')) return null;
  if (!corpo || typeof corpo.caminho !== 'string' || corpo.caminho.startsWith('/admin')) return null;

  const base = { caminho: rotaConhecida(corpo.caminho) ?? '(não encontrada)', celular: CELULAR.test(ua) };
  if (corpo.tipo === 'clique') {
    const alvo = alvoValido(corpo.alvo);
    return alvo ? { ...base, tipo: 'clique', alvo } : null;
  }
  if (corpo.tipo !== 'pagina') return null;
  const entrada = corpo.entrada === true;
  return { ...base, tipo: 'pagina', entrada, origem: entrada ? origemValida(corpo) : null };
}

/** Período pedido no painel: só 7, 30 ou 90 dias; qualquer outra coisa vira 30. */
export const periodoValido = (dias) => (PERIODOS.includes(Number(dias)) ? Number(dias) : 30);

/**
 * Números do painel, contando hoje e os dias anteriores no horário de Brasília. "anterior" é o período de
 * mesmo tamanho logo antes, para comparar.
 */
export async function resumoDeVisitas(prisma, dias) {
  const [{ hoje }] = await prisma.$queryRaw`SELECT to_char(now() AT TIME ZONE ${FUSO}, 'YYYY-MM-DD') AS hoje`;
  // createdAt é UTC sem fuso; o limite é a meia-noite de Brasília convertida para UTC.
  const limite = async (atras) =>
    (await prisma.$queryRaw`SELECT ((${hoje}::date - ${atras}::int)::timestamp AT TIME ZONE ${FUSO}) AT TIME ZONE 'UTC' AS d`)[0].d;
  const [inicio, antes] = await Promise.all([limite(dias - 1), limite(2 * dias - 1)]);

  const totais = async (de, ate) => {
    const createdAt = ate ? { gte: de, lt: ate } : { gte: de };
    const [visitas, paginas, cliques] = await Promise.all([
      prisma.visita.count({ where: { createdAt, entrada: true } }),
      prisma.visita.count({ where: { createdAt, tipo: 'pagina' } }),
      prisma.visita.count({ where: { createdAt, tipo: 'clique' } }),
    ]);
    return { visitas, paginas, cliques };
  };
  const ranking = async (campo, where) =>
    (await prisma.visita.groupBy({
      by: [campo],
      where: { createdAt: { gte: inicio }, ...where },
      _count: { _all: true },
      orderBy: [{ _count: { id: 'desc' } }, { [campo]: 'asc' }],
      take: 10,
    })).map((l) => ({ nome: l[campo], total: l._count._all }));

  const [atual, anterior, porDia, origens, paginas, cliques, celular] = await Promise.all([
    totais(inicio),
    totais(antes, inicio),
    prisma.$queryRaw`
      SELECT to_char(d, 'YYYY-MM-DD') AS dia, count(v.id)::int AS visitas
      FROM generate_series(${hoje}::date - ${dias - 1}::int, ${hoje}::date, interval '1 day') d
      LEFT JOIN "Visita" v ON v."entrada" AND v."createdAt" >= ${inicio}
        AND (v."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${FUSO})::date = d::date
      GROUP BY d ORDER BY d`,
    ranking('origem', { entrada: true }),
    ranking('caminho', { tipo: 'pagina' }),
    ranking('alvo', { tipo: 'clique' }),
    prisma.visita.count({ where: { createdAt: { gte: inicio }, entrada: true, celular: true } }),
  ]);
  return { dias, atual: { ...atual, celular }, anterior, porDia, origens, paginas, cliques };
}
