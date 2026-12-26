import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { ErroApi } from './api.js';
import { capturarSite } from './captura.js';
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
  // Os três abaixo são opcionais também na criação. A API valida de novo e responde 409 para slug repetido.
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use só minúsculas, números e hífen').max(80).nullable().optional()
    .describe('Identificador do projeto no site, ex.: "segundo-cerebro". Liga o card ao estudo de caso, à logo e ao papel. Único; null tira'),
  grupo: z.enum(['trabalho', 'clientes', 'pessoais']).nullable().optional()
    .describe('Grupo em "Outros projetos": trabalho, clientes ou pessoais; null tira'),
  resultado: z.string().trim().min(1).max(200).nullable().optional()
    .describe('Uma linha de resultado, mostrada no card em destaque. Só número conferido; null tira'),
};

const formatarLinha = (p, i) =>
  `${i + 1}. #${p.id} ${p.title} [${(p.tags ?? []).join(', ')}]` +
  `${p.slug ? ` slug:${p.slug}` : ''}${p.grupo ? ` grupo:${p.grupo}` : ''}` +
  `${p.published === false ? ' (rascunho)' : ''}${p.image ? '' : ' (sem imagem)'}`;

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

const TIPOS_POR_EXTENSAO = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const LIMITE_BYTES = 15 * 1024 * 1024;

/** Confere pelos primeiros bytes que o arquivo é mesmo a imagem que a extensão diz. */
function assinaturaBate(buffer, tipo) {
  if (tipo === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (tipo === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  return buffer.subarray(0, 4).toString('latin1') === 'RIFF' && buffer.subarray(8, 12).toString('latin1') === 'WEBP';
}

const comTratamento = (fn) => async (args) => {
  try {
    return await fn(args);
  } catch (e) {
    if (e instanceof ErroApi) return erro(e.message);
    throw e;
  }
};

export function criarManipuladores(api, { capturar = capturarSite, lerArquivo = readFile } = {}) {
  async function existe(id) {
    return (await lerCards(api)).some((c) => c.id === id);
  }


  return {
    listar_cards: comTratamento(async () => {
      const cards = await lerCards(api);
      if (!cards.length) return texto('Nenhum card no portfólio.');
      const rascunhos = cards.filter((c) => c.published === false).length;
      const nota = rascunhos ? ` (${rascunhos} rascunho${rascunhos > 1 ? 's' : ''}, fora do site)` : '';
      return texto(`${cards.length} cards, na ordem do site${nota}:\n${cards.map(formatarLinha).join('\n')}`);
    }),

    ver_card: comTratamento(async ({ id }) => {
      const card = (await lerCards(api)).find((c) => c.id === id);
      if (!card) return erro(`Não existe card com id ${id}. Use listar_cards para ver os ids.`);
      // slug, grupo e resultado aparecem sempre, mesmo vazios, para ficar claro o que falta preencher.
      return texto(JSON.stringify({ slug: null, grupo: null, resultado: null, ...semCampoInterno(card) }, null, 2));
    }),

    criar_card: comTratamento(async ({ posicao, publicar = false, ...card }) => {
      const cards = await lerCards(api);
      const repetido = cards.find(
        (c) => normal(c.title) === normal(card.title) || (card.github && normal(c.github) === normal(card.github)),
      );
      if (repetido) {
        return erro(`Já existe o card #${repetido.id} "${repetido.title}" para este projeto. Use editar_card para atualizar.`);
      }
      const comSlug = card.slug && cards.find((c) => c.slug === card.slug);
      if (comSlug) {
        return erro(`O slug "${card.slug}" já é do card #${comSlug.id} "${comSlug.title}". Escolha outro slug; nada foi criado.`);
      }
      const maior = cards.reduce((m, c) => Math.max(m, c.order), 0);
      const criado = await api.criar({ ...card, order: maior + 1, published: publicar });
      let onde = `no fim (posição ${cards.length + 1})`;
      if (posicao && posicao <= cards.length) {
        const ids = cards.map((c) => c.id);
        ids.splice(posicao - 1, 0, criado.id);
        await api.reordenar(ids.map((id, i) => ({ id, order: i + 1 })));
        onde = `na posição ${posicao}`;
      }
      return texto(
        `Card #${criado.id} "${criado.title}" criado ${onde}` +
          (publicar ? ', já publicado no site.' : ' como rascunho: ainda não aparece no site.') +
          (criado.image ? '' : ' Ele está sem imagem: se o projeto tem site, use atualizar_screenshot; senão, enviar_imagem.') +
          (publicar ? '' : ' Depois de conferir com o André, publique com publicar_card.'),
      );
    }),

    publicar_card: comTratamento(async ({ id, publicado = true }) => {
      const card = (await lerCards(api)).find((c) => c.id === id);
      if (!card) return erro(`Não existe card com id ${id}. Use listar_cards para ver os ids.`);
      if (publicado && !card.image) {
        return erro(`O card #${id} "${card.title}" está sem imagem. Envie a imagem antes de publicar (atualizar_screenshot ou enviar_imagem).`);
      }
      await api.editar(id, { published: publicado });
      return texto(publicado
        ? `Card #${id} "${card.title}" publicado: já aparece no site.`
        : `Card #${id} "${card.title}" virou rascunho: saiu do site e continua no admin.`);
    }),

    editar_card: comTratamento(async ({ id, ...campos }) => {
      const mudancas = Object.fromEntries(Object.entries(campos).filter(([, v]) => v !== undefined));
      if (!Object.keys(mudancas).length) return erro('Nada para mudar: envie ao menos um campo além do id.');
      if (mudancas.slug) {
        const comSlug = (await lerCards(api)).find((c) => c.slug === mudancas.slug && c.id !== id);
        if (comSlug) {
          return erro(`O slug "${mudancas.slug}" já é do card #${comSlug.id} "${comSlug.title}". Escolha outro slug; nada foi alterado.`);
        }
      }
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

    atualizar_screenshot: comTratamento(async ({ id, url, pagina_inteira = false, espera_segundos = 8, passos = [] }) => {
      if (!(await existe(id))) return erro(`Não existe card com id ${id}. Use listar_cards para ver os ids.`);
      let png;
      try {
        png = await capturar(url, { paginaInteira: pagina_inteira, esperaMs: espera_segundos * 1000, passos });
      } catch (e) {
        return erro(`A captura de ${url} falhou no PC: ${e.message.split('\n')[0]}`);
      }
      if (png.length > LIMITE_BYTES) {
        return erro('A captura passou de 15 MB. Tente de novo com pagina_inteira: false.');
      }
      const r = await api.enviarImagem(id, png, 'image/png');
      return texto(
        `Captura de ${url} (2880×1800, ${Math.round(png.length / 1024)} kB) enviada como imagem do card #${id} ` +
          `(${r?.image ?? 'sem caminho na resposta'}). Confira a miniatura antes de dizer que ficou boa.`,
      );
    }),

    enviar_imagem: comTratamento(async ({ id, caminho }) => {
      const tipo = TIPOS_POR_EXTENSAO[path.extname(caminho).toLowerCase()];
      if (!tipo) return erro('Só envio arquivos .png, .jpg, .jpeg ou .webp.');
      let imagem;
      try {
        imagem = await lerArquivo(caminho);
      } catch (e) {
        return erro(`Não consegui ler ${caminho} (${e.code ?? e.message}).`);
      }
      if (imagem.length > LIMITE_BYTES) return erro('O arquivo passa de 15 MB.');
      if (!assinaturaBate(imagem, tipo)) return erro(`${caminho} não parece ser um ${tipo.split('/')[1].toUpperCase()} de verdade.`);
      if (!(await existe(id))) return erro(`Não existe card com id ${id}. Use listar_cards para ver os ids.`);
      const r = await api.enviarImagem(id, imagem, tipo);
      return texto(`${path.basename(caminho)} enviada como imagem do card #${id} (${r?.image ?? 'sem caminho na resposta'}).`);
    }),
  };
}

const urlDoSite = z.string().url().refine((u) => /^https?:\/\//i.test(u), 'use http ou https');

const seletor = z.string().min(1).describe('CSS ou seletor do Playwright, ex.: "#slider", "role=button[name=/Agrupar/]"');
const passo = z.union([
  z.object({ clicar: seletor }).strict(),
  z.object({ tecla: z.string().min(1).describe('Ex.: "End", "ArrowRight", "Escape"'), em: seletor.optional() }).strict(),
  z.object({ esperar: z.number().min(0).max(20) }).strict(),
]);

export function registrar(servidor, api, opcoes) {
  const m = criarManipuladores(api, opcoes);
  const leitura = { readOnlyHint: true, openWorldHint: true };
  const escrita = { readOnlyHint: false, destructiveHint: false, openWorldHint: true };

  servidor.registerTool('listar_cards', {
    title: 'Listar cards do portfólio',
    description: 'Lista os cards de projetos do andreruperto.dev na ordem do site, com id, título, tags, slug e grupo.',
    annotations: leitura,
  }, m.listar_cards);

  servidor.registerTool('ver_card', {
    title: 'Ver um card',
    description: 'Mostra todos os campos de um card (descrição, links, GitHub, imagem, slug, grupo, resultado, depoimento).',
    inputSchema: { id: z.number().int().positive() },
    annotations: leitura,
  }, m.ver_card);

  servidor.registerTool('criar_card', {
    title: 'Criar card no portfólio',
    description:
      'Cria um card novo no andreruperto.dev, como rascunho: ele não aparece no site até publicar_card. Antes, ' +
      'mostre o card completo ao André e só chame depois do "pode criar". Recusa se já houver card com o mesmo ' +
      'título ou GitHub.',
    inputSchema: {
      ...camposDoCard,
      posicao: z.number().int().positive().optional().describe('Posição no site, começando em 1. Sem ela, vai para o fim'),
      publicar: z.boolean().optional()
        .describe('true publica na hora. Padrão: false (rascunho), para conferir a imagem e o texto antes'),
    },
    annotations: escrita,
  }, m.criar_card);

  servidor.registerTool('publicar_card', {
    title: 'Publicar ou esconder um card',
    description:
      'Publica um card que está como rascunho (passa a aparecer no site na hora) ou, com publicado: false, tira um ' +
      'card do site sem apagar. Publique só depois do "pode publicar" do André; recusa publicar card sem imagem.',
    inputSchema: {
      id: z.number().int().positive(),
      publicado: z.boolean().optional().describe('Padrão: true. false esconde o card do site (vira rascunho)'),
    },
    annotations: { ...escrita, idempotentHint: true },
  }, m.publicar_card);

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
    description:
      'Abre o site do projeto no Chrome (ou Edge) deste PC, em 1440×900 a 2x (imagem de 2880×1800, o padrão dos ' +
      'prints do Agregador), tema escuro, sem barra de rolagem, e envia como imagem do card (substitui a atual; o ' +
      'site atualiza na hora). Use `passos` para deixar a tela no seu melhor estado antes do print: dados atuais, ' +
      'opções que deixam a tela limpa, nada de tela vazia, de carregamento ou de login. Leva de 15 s a 1 min.',
    inputSchema: {
      id: z.number().int().positive(),
      url: urlDoSite,
      pagina_inteira: z.boolean().optional().describe('Padrão false (só a primeira tela, que é o que o card mostra)'),
      passos: z.array(passo).max(10).optional().describe('Executados em ordem antes do print'),
      espera_segundos: z.number().int().min(0).max(30).optional().describe('Espera para gráficos e animações (padrão 8)'),
    },
    annotations: { ...escrita, idempotentHint: true },
  }, m.atualizar_screenshot);

  servidor.registerTool('enviar_imagem', {
    title: 'Enviar imagem pronta para o card',
    description:
      'Envia um arquivo de imagem deste PC (.png, .jpg ou .webp, até 15 MB, 600 px de largura ou mais) como imagem ' +
      'do card. Para sites que a captura não alcança, como os que pedem login. Substitui a imagem atual.',
    inputSchema: { id: z.number().int().positive(), caminho: z.string().min(1).describe('Caminho absoluto do arquivo') },
    annotations: { ...escrita, idempotentHint: true },
  }, m.enviar_imagem);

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
