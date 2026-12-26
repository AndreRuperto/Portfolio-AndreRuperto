// Validação do corpo das rotas de escrita de projetos (admin). Antes, o corpo ia direto para o Prisma:
// campo desconhecido ou tipo errado virava 500, e id inexistente também. Agora: 400 com a lista do que
// está errado, e só os campos do modelo chegam ao banco.

const textoOuNulo = (v) => v === null || typeof v === 'string';

const CAMPOS = {
  title: { obrigatorio: true, valido: (v) => typeof v === 'string' && v.trim().length > 0, msg: 'texto não vazio' },
  description: { obrigatorio: true, valido: (v) => typeof v === 'string' && v.trim().length > 0, msg: 'texto não vazio' },
  tags: { valido: (v) => Array.isArray(v) && v.every((t) => typeof t === 'string'), msg: 'lista de textos' },
  image: { valido: textoOuNulo, msg: 'texto ou null' },
  links: {
    valido: (v) => Array.isArray(v) && v.every((l) => l && typeof l.url === 'string' && typeof l.label === 'string'),
    msg: 'lista de { url, label }',
  },
  github: { valido: textoOuNulo, msg: 'texto ou null' },
  order: { valido: (v) => Number.isInteger(v) && v >= 0, msg: 'inteiro ≥ 0' },
  slug: { valido: (v) => v === null || (typeof v === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)), msg: 'minúsculas, números e hífen, ou null' },
  grupo: { valido: (v) => v === null || ['trabalho', 'clientes', 'pessoais'].includes(v), msg: 'trabalho, clientes, pessoais ou null' },
  resultado: { valido: textoOuNulo, msg: 'texto ou null' },
  published: { valido: (v) => typeof v === 'boolean', msg: 'true ou false' },
  testimonialAuthor: { valido: textoOuNulo, msg: 'texto ou null' },
  testimonialRole: { valido: textoOuNulo, msg: 'texto ou null' },
  testimonialText: { valido: textoOuNulo, msg: 'texto ou null' },
  testimonialRating: { valido: (v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 5), msg: 'inteiro de 1 a 5 ou null' },
  testimonialPhoto: { valido: textoOuNulo, msg: 'texto ou null' },
};

// Campos que o cliente pode mandar (vêm junto quando ele reenvia o projeto lido), mas que o banco controla.
const IGNORADOS = new Set(['id', 'createdAt', 'updatedAt', 'thumbnail']);

/**
 * Valida o corpo de criação (parcial = false) ou de edição (parcial = true).
 * Devolve { data } com só os campos do modelo, ou { erros: string[] }.
 */
export function validarProjeto(corpo, { parcial = false } = {}) {
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return { erros: ['o corpo deve ser um objeto JSON'] };
  const erros = [];
  const data = {};
  for (const [campo, valor] of Object.entries(corpo)) {
    if (IGNORADOS.has(campo)) continue;
    const regra = CAMPOS[campo];
    if (!regra) erros.push(`campo desconhecido: ${campo}`);
    else if (!regra.valido(valor)) erros.push(`${campo}: deve ser ${regra.msg}`);
    else data[campo] = valor;
  }
  if (!parcial) {
    for (const [campo, regra] of Object.entries(CAMPOS)) {
      if (regra.obrigatorio && !(campo in corpo)) erros.push(`${campo}: obrigatório`);
    }
    if (!('links' in data) && !erros.length) data.links = [];
  }
  return erros.length ? { erros } : { data };
}

/** id da URL: inteiro positivo, ou null. "12abc" não vira 12 (parseInt aceitaria). */
export function idValido(texto) {
  return /^[1-9]\d{0,9}$/.test(String(texto)) ? Number(texto) : null;
}

/** Corpo do /reorder: { items: [{ id, order }] }, sem ids repetidos. */
export function validarReordenacao(corpo) {
  const items = corpo?.items;
  if (!Array.isArray(items) || items.length === 0) return { erros: ['items deve ser uma lista não vazia'] };
  const erros = [];
  const vistos = new Set();
  items.forEach((it, i) => {
    if (!it || !Number.isInteger(it.id) || it.id < 1) erros.push(`items[${i}].id: deve ser inteiro positivo`);
    else if (vistos.has(it.id)) erros.push(`items[${i}].id: repetido (${it.id})`);
    else vistos.add(it.id);
    if (!it || !Number.isInteger(it.order) || it.order < 0) erros.push(`items[${i}].order: deve ser inteiro ≥ 0`);
  });
  return erros.length ? { erros } : { items: items.map(({ id, order }) => ({ id, order })) };
}

/** Prisma P2025 = registro não encontrado (update/delete de id que não existe). */
export const naoEncontrado = (erro) => erro?.code === 'P2025';

/** Erro do Prisma de valor único repetido (P2002): hoje, só o slug do projeto. */
export function repetido(error) {
  return error?.code === 'P2002';
}
