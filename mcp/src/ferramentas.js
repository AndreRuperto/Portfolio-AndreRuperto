import { z } from 'zod';
import { ErroApi } from './api.js';
import { ROTEIRO_NOVO_CARD } from './roteiro.js';

// Ferramentas do MCP. Os manipuladores são funções puras sobre a `api` (testadas com uma api falsa);
// `registrar` só liga cada uma ao servidor MCP com o esquema e as dicas de leitura/escrita.

const texto = (t) => ({ content: [{ type: 'text', text: t }] });
const erro = (t) => ({ content: [{ type: 'text', text: t }], isError: true });

const link = z.object({
  label: z.string().min(1).describe('Texto do botão, ex.: "Ver site", "Código", "Jogar", "Vídeo"'),
  url: z.string().url(),
});

const camposDoCard = {
  title: z.string().trim().min(1).max(120).describe('Nome do projeto, curto'),
  description: z.string().trim().min(40).max(600)
    .describe('2 a 4 frases: o que resolve, como funciona por dentro e um número verificável, se houver'),
  tags: z.array(z.string().min(1)).min(1).max(8).describe('Tecnologias principais, da mais importante para a menos'),
  links: z.array(link).max(4).describe('Site, demonstração, testes no CI etc. O GitHub vai no campo github'),
  github: z.string().url().nullable().describe('URL do repositório público, ou null se for privado'),
};

const formatarLinha = (p, i) =>
  `${i + 1}. #${p.id} ${p.title} [${(p.tags ?? []).join(', ')}]${p.image ? '' : ' (sem imagem)'}`;

const semCampoInterno = ({ thumbnail, ...card }) => card;

const normal = (s) => String(s ?? '').trim().toLowerCase().replace(/\.git$/, '').replace(/\/+$/, '');

async function lerCards(api) {
  const cards = await api.listar();
  return [...cards].sort((a, b) => a.order - b.order || a.id - b.id);
}

/** Ordem final: os ids pedidos primeiro, os outros depois, na ordem em que já estavam. */
function novaOrdem(cards, idsPrimeiro) {
  const resto = cards.filter((c) => !idsPrimeiro.includes(c.id)).map((c) => c.id);
  return [...idsPrimeiro, ...resto].map((id, i) => ({ id, order: i + 1 }));
}

const comTratamento = (fn) => async (args) => {
  try {
    return await fn(args);
  } catch (e) {
    if (e instanceof ErroApi) return erro(e.message);
    throw e;
  }
};

export function criarManipuladores(api) {
  return {
    listar_cards: comTratamento(async () => {
      const cards = await lerCards(api);
      if (!cards.length) return texto('Nenhum card no portfólio.');
      return texto(`${cards.length} cards, na ordem do site:\n${cards.map(formatarLinha).join('\n')}`);
    }),

    ver_card: comTratamento(async ({ id }) => {
      const card = (await lerCards(api)).find((c) => c.id === id);
      if (!card) return erro(`Não existe card com id ${id}. Use listar_cards para ver os ids.`);
      return texto(JSON.stringify(semCampoInterno(card), null, 2));
    }),

    criar_card: comTratamento(async ({ posicao, ...card }) => {
      const cards = await lerCards(api);
      const repetido = cards.find(
        (c) => normal(c.title) === normal(card.title) || (card.github && normal(c.github) === normal(card.github)),
      );
      if (repetido) {
        return erro(`Já existe o card #${repetido.id} "${repetido.title}" para este projeto. Use editar_card para atualizar.`);
      }
      const maior = cards.reduce((m, c) => Math.max(m, c.order), 0);
      const criado = await api.criar({ ...card, order: maior + 1 });
      let onde = `no fim (posição ${cards.length + 1})`;
      if (posicao && posicao <= cards.length) {
        const ids = cards.map((c) => c.id);
        ids.splice(posicao - 1, 0, criado.id);
        await api.reordenar(ids.map((id, i) => ({ id, order: i + 1 })));
        onde = `na posição ${posicao}`;
      }
      return texto(
        `Card #${criado.id} "${criado.title}" criado ${onde}.` +
          (criado.image ? '' : ' Ele está sem imagem: se o projeto tem site, use atualizar_screenshot.'),
      );
    }),

    editar_card: comTratamento(async ({ id, ...campos }) => {
      const mudancas = Object.fromEntries(Object.entries(campos).filter(([, v]) => v !== undefined));
      if (!Object.keys(mudancas).length) return erro('Nada para mudar: envie ao menos um campo além do id.');
      const card = await api.editar(id, mudancas);
      return texto(`Card #${card.id} "${card.title}" atualizado (${Object.keys(mudancas).join(', ')}).`);
    }),

    reordenar_cards: comTratamento(async ({ ids }) => {
      const cards = await lerCards(api);
      const existentes = new Set(cards.map((c) => c.id));
      const faltando = ids.filter((id) => !existentes.has(id));
      if (faltando.length) return erro(`Ids que não existem: ${faltando.join(', ')}. Nada foi alterado.`);
      if (new Set(ids).size !== ids.length) return erro('Há ids repetidos na lista. Nada foi alterado.');
      const items = novaOrdem(cards, ids);
      await api.reordenar(items);
      const porId = new Map(cards.map((c) => [c.id, c]));
      return texto(`Ordem nova:\n${items.map(({ id }, i) => formatarLinha(porId.get(id), i)).join('\n')}`);
    }),

    atualizar_screenshot: comTratamento(async ({ id, url }) => {
      const r = await api.screenshot(id, url);
      return texto(`Captura de ${url} salva como imagem do card #${id} (${r?.image ?? 'sem caminho na resposta'}).`);
    }),
  };
}

const urlDoSite = z.string().url().refine((u) => /^https?:\/\//i.test(u), 'use http ou https');

export function registrar(servidor, api) {
  const m = criarManipuladores(api);
  const leitura = { readOnlyHint: true, openWorldHint: true };
  const escrita = { readOnlyHint: false, destructiveHint: false, openWorldHint: true };

  servidor.registerTool('listar_cards', {
    title: 'Listar cards do portfólio',
    description: 'Lista os cards de projetos do andreruperto.dev na ordem do site, com id, título e tags.',
    annotations: leitura,
  }, m.listar_cards);

  servidor.registerTool('ver_card', {
    title: 'Ver um card',
    description: 'Mostra todos os campos de um card (descrição, links, GitHub, imagem, depoimento).',
    inputSchema: { id: z.number().int().positive() },
    annotations: leitura,
  }, m.ver_card);

  servidor.registerTool('criar_card', {
    title: 'Criar card no portfólio',
    description:
      'Publica um card novo no site andreruperto.dev (fica visível na hora). Antes, mostre o card completo ao ' +
      'André e só chame depois do "pode publicar". Recusa se já houver card com o mesmo título ou GitHub.',
    inputSchema: {
      ...camposDoCard,
      posicao: z.number().int().positive().optional().describe('Posição no site, começando em 1. Sem ela, vai para o fim'),
    },
    annotations: escrita,
  }, m.criar_card);

  servidor.registerTool('editar_card', {
    title: 'Editar card do portfólio',
    description: 'Muda só os campos enviados de um card que já existe (o site atualiza na hora). Mostre a mudança antes.',
    inputSchema: {
      id: z.number().int().positive(),
      ...Object.fromEntries(Object.entries(camposDoCard).map(([k, v]) => [k, v.optional()])),
    },
    annotations: { ...escrita, idempotentHint: true },
  }, m.editar_card);

  servidor.registerTool('reordenar_cards', {
    title: 'Reordenar cards',
    description: 'Põe os ids informados no topo, nessa ordem; os demais seguem depois, na ordem em que estavam.',
    inputSchema: { ids: z.array(z.number().int().positive()).min(1) },
    annotations: { ...escrita, idempotentHint: true },
  }, m.reordenar_cards);

  servidor.registerTool('atualizar_screenshot', {
    title: 'Capturar a imagem do card',
    description: 'Abre o site do projeto num navegador do servidor, tira a captura e a usa como imagem do card. Leva até 1 minuto.',
    inputSchema: { id: z.number().int().positive(), url: urlDoSite },
    annotations: { ...escrita, idempotentHint: true },
  }, m.atualizar_screenshot);

  servidor.registerPrompt('novo_card', {
    title: 'Novo card do portfólio',
    description: 'Roteiro para ler o projeto aberto e propor o card dele no tom do andreruperto.dev.',
    argsSchema: { observacoes: z.string().optional().describe('O que destacar, links ou posição desejada') },
  }, ({ observacoes }) => ({
    messages: [{
      role: 'user',
      content: { type: 'text', text: ROTEIRO_NOVO_CARD + (observacoes ? `\n\nObservações do André: ${observacoes}` : '') },
    }],
  }));
}
