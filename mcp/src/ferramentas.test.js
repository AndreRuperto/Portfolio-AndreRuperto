import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { ErroApi } from './api.js';
import { criarManipuladores, registrar } from './ferramentas.js';

function apiFalsa(cards = []) {
  const chamadas = [];
  let proximo = 100;
  return {
    chamadas,
    listar: async () => structuredClone(cards),
    criar: async (card) => { chamadas.push(['criar', card]); return { id: proximo++, image: null, ...card }; },
    editar: async (id, campos) => { chamadas.push(['editar', id, campos]); return { id, title: 'T', ...campos }; },
    reordenar: async (items) => { chamadas.push(['reordenar', items]); return { success: true }; },
    screenshot: async (id, url) => { chamadas.push(['screenshot', id, url]); return { image: `/uploads/site-project-${id}.webp` }; },
  };
}

const CARDS = [
  { id: 3, order: 2, title: 'Truco', tags: ['TypeScript'], github: 'https://github.com/AndreRuperto/truco', image: '/u/t.webp', thumbnail: '/u/t-mini.webp' },
  { id: 1, order: 1, title: 'Clareza no Voto', tags: ['Python'], github: null, image: null },
  { id: 5, order: 3, title: 'Voa Aí', tags: ['Node.js'], github: null, image: '/u/v.webp' },
];

const textoDe = (r) => r.content[0].text;
const novo = {
  title: 'Cronomapa',
  description: 'Globo 3D com as fronteiras do mundo desde o ano 1, com dados do Wikidata.',
  tags: ['D3.js'],
  links: [],
  github: null,
};

test('listar_cards mostra na ordem do site e marca quem está sem imagem', async () => {
  const r = await criarManipuladores(apiFalsa(CARDS)).listar_cards({});
  assert.match(textoDe(r), /1\. #1 Clareza no Voto \[Python\] \(sem imagem\)\n2\. #3 Truco/);
});

test('ver_card esconde a miniatura e avisa id inexistente', async () => {
  const m = criarManipuladores(apiFalsa(CARDS));
  assert.doesNotMatch(textoDe(await m.ver_card({ id: 3 })), /thumbnail/);
  const r = await m.ver_card({ id: 99 });
  assert.equal(r.isError, true);
});

test('criar_card vai para o fim por padrão', async () => {
  const api = apiFalsa(CARDS);
  const r = await criarManipuladores(api).criar_card(novo);
  assert.deepEqual(api.chamadas, [['criar', { ...novo, order: 4 }]]);
  assert.match(textoDe(r), /#100 "Cronomapa" criado no fim \(posição 4\).*atualizar_screenshot/);
});

test('criar_card com posição reordena todos em uma chamada', async () => {
  const api = apiFalsa(CARDS);
  await criarManipuladores(api).criar_card({ ...novo, posicao: 2 });
  assert.deepEqual(api.chamadas[1], ['reordenar', [{ id: 1, order: 1 }, { id: 100, order: 2 }, { id: 3, order: 3 }, { id: 5, order: 4 }]]);
});

test('criar_card recusa título ou GitHub repetido', async () => {
  const api = apiFalsa(CARDS);
  const m = criarManipuladores(api);
  const r1 = await m.criar_card({ ...novo, title: '  truco ' });
  const r2 = await m.criar_card({ ...novo, github: 'https://github.com/AndreRuperto/truco.git' });
  assert.equal(r1.isError, true);
  assert.equal(r2.isError, true);
  assert.match(textoDe(r1), /#3 "Truco".*editar_card/);
  assert.equal(api.chamadas.length, 0);
});

test('editar_card manda só o que mudou e recusa pedido vazio', async () => {
  const api = apiFalsa(CARDS);
  const m = criarManipuladores(api);
  await m.editar_card({ id: 3, tags: ['TS'], title: undefined });
  assert.deepEqual(api.chamadas[0], ['editar', 3, { tags: ['TS'] }]);
  assert.equal((await m.editar_card({ id: 3 })).isError, true);
});

test('reordenar_cards põe os pedidos no topo e mantém o resto', async () => {
  const api = apiFalsa(CARDS);
  const r = await criarManipuladores(api).reordenar_cards({ ids: [5] });
  assert.deepEqual(api.chamadas[0], ['reordenar', [{ id: 5, order: 1 }, { id: 1, order: 2 }, { id: 3, order: 3 }]]);
  assert.match(textoDe(r), /1\. #5 Voa Aí/);
});

test('reordenar_cards recusa id inexistente ou repetido sem chamar a API', async () => {
  const api = apiFalsa(CARDS);
  const m = criarManipuladores(api);
  assert.match(textoDe(await m.reordenar_cards({ ids: [5, 42] })), /não existem: 42/);
  assert.match(textoDe(await m.reordenar_cards({ ids: [5, 5] })), /repetidos/);
  assert.equal(api.chamadas.length, 0);
});

test('erro da API volta como isError com a mensagem, sem derrubar o servidor', async () => {
  const api = { ...apiFalsa(CARDS), editar: async () => { throw new ErroApi('A chave de serviço foi recusada.', 401); } };
  const r = await criarManipuladores(api).editar_card({ id: 3, title: 'Novo' });
  assert.deepEqual(r, { content: [{ type: 'text', text: 'A chave de serviço foi recusada.' }], isError: true });
});

test('pelo protocolo MCP: 6 ferramentas, o prompt e a validação de entrada', async () => {
  const servidor = new McpServer({ name: 'teste', version: '0' });
  const api = apiFalsa(CARDS);
  registrar(servidor, api);
  const [a, b] = InMemoryTransport.createLinkedPair();
  const cliente = new Client({ name: 'teste', version: '0' });
  await Promise.all([servidor.connect(a), cliente.connect(b)]);

  const { tools } = await cliente.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(),
    ['atualizar_screenshot', 'criar_card', 'editar_card', 'listar_cards', 'reordenar_cards', 'ver_card']);
  assert.equal(tools.find((t) => t.name === 'listar_cards').annotations.readOnlyHint, true);
  assert.equal(tools.find((t) => t.name === 'criar_card').annotations.readOnlyHint, false);
  assert.ok(!tools.some((t) => /apagar|delete/i.test(t.name)), 'apagar fica só no painel de admin');

  const curta = await cliente.callTool({ name: 'criar_card', arguments: { ...novo, description: 'curta' } });
  assert.equal(curta.isError, true);
  const ftp = await cliente.callTool({ name: 'atualizar_screenshot', arguments: { id: 3, url: 'file:///etc/passwd' } });
  assert.equal(ftp.isError, true);
  assert.equal(api.chamadas.length, 0);

  const ok = await cliente.callTool({ name: 'atualizar_screenshot', arguments: { id: 3, url: 'https://truco.up.railway.app' } });
  assert.match(ok.content[0].text, /site-project-3\.webp/);

  const prompt = await cliente.getPrompt({ name: 'novo_card', arguments: { observacoes: 'pôr em 2º' } });
  assert.match(prompt.messages[0].content.text, /pode publicar[\s\S]*pôr em 2º/);
  await cliente.close();
});
