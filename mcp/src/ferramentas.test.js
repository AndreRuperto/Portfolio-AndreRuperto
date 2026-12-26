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
    enviarImagem: async (id, imagem, tipo) => { chamadas.push(['imagem', id, imagem.length, tipo]); return { image: `/uploads/site-project-${id}.webp` }; },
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
  assert.deepEqual(api.chamadas, [['criar', { ...novo, order: 4, published: false }]]);
  assert.match(textoDe(r), /#100 "Cronomapa" criado no fim \(posição 4\) como rascunho.*atualizar_screenshot.*publicar_card/);
});

test('criar_card com publicar: true já sai publicado', async () => {
  const api = apiFalsa(CARDS);
  const r = await criarManipuladores(api).criar_card({ ...novo, publicar: true });
  assert.equal(api.chamadas[0][1].published, true);
  assert.match(textoDe(r), /já publicado no site/);
});

test('listar_cards marca os rascunhos', async () => {
  const cards = [...CARDS, { id: 7, order: 4, title: 'Novo', tags: [], image: '/u/n.webp', published: false }];
  const r = await criarManipuladores(apiFalsa(cards)).listar_cards({});
  assert.match(textoDe(r), /\(1 rascunho, fora do site\)/);
  assert.match(textoDe(r), /4\. #7 Novo \[\] \(rascunho\)/);
});

test('publicar_card publica, esconde e recusa card sem imagem', async () => {
  const api = apiFalsa(CARDS);
  const m = criarManipuladores(api);
  assert.match(textoDe(await m.publicar_card({ id: 3 })), /publicado: já aparece no site/);
  assert.match(textoDe(await m.publicar_card({ id: 5, publicado: false })), /virou rascunho/);
  const semImagem = await m.publicar_card({ id: 1 });
  assert.equal(semImagem.isError, true);
  assert.match(textoDe(semImagem), /sem imagem/);
  assert.equal((await m.publicar_card({ id: 99 })).isError, true);
  assert.deepEqual(api.chamadas, [['editar', 3, { published: true }], ['editar', 5, { published: false }]]);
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

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(100)]);

test('atualizar_screenshot captura no PC e envia o PNG', async () => {
  const api = apiFalsa(CARDS);
  const pedidos = [];
  const capturar = async (url, opcoes) => { pedidos.push([url, opcoes]); return PNG; };
  const r = await criarManipuladores(api, { capturar }).atualizar_screenshot({ id: 5, url: 'https://voaai.up.railway.app', pagina_inteira: false });
  assert.deepEqual(pedidos, [['https://voaai.up.railway.app', { paginaInteira: false, esperaMs: 8000, passos: [] }]]);
  assert.deepEqual(api.chamadas, [['imagem', 5, PNG.length, 'image/png']]);
  assert.match(textoDe(r), /card #5 \(\/uploads\/site-project-5\.webp\)/);
});

test('atualizar_screenshot: card inexistente nem abre o navegador; falha do navegador vira mensagem', async () => {
  const api = apiFalsa(CARDS);
  let abriu = false;
  const m = criarManipuladores(api, { capturar: async () => { abriu = true; throw new Error('Não achei Chrome nem Edge\nlinha 2'); } });
  assert.equal((await m.atualizar_screenshot({ id: 99, url: 'https://x.test' })).isError, true);
  assert.equal(abriu, false);
  const r = await m.atualizar_screenshot({ id: 5, url: 'https://x.test' });
  assert.equal(r.isError, true);
  assert.equal(textoDe(r), 'A captura de https://x.test falhou no PC: Não achei Chrome nem Edge');
  assert.equal(api.chamadas.length, 0);
});

test('enviar_imagem lê o arquivo, confere a assinatura e envia com o tipo certo', async () => {
  const api = apiFalsa(CARDS);
  const arquivos = { 'C:/fotos/agregador.png': PNG, 'C:/fotos/falso.png': Buffer.from('não é png'), 'C:/fotos/a.webp': Buffer.from('RIFF\0\0\0\0WEBPVP8 ') };
  const lerArquivo = async (c) => { if (!(c in arquivos)) throw Object.assign(new Error('x'), { code: 'ENOENT' }); return arquivos[c]; };
  const m = criarManipuladores(api, { lerArquivo });
  assert.match(textoDe(await m.enviar_imagem({ id: 3, caminho: 'C:/fotos/agregador.png' })), /agregador\.png enviada como imagem do card #3/);
  await m.enviar_imagem({ id: 3, caminho: 'C:/fotos/a.webp' });
  assert.deepEqual(api.chamadas.map((c) => c[3]), ['image/png', 'image/webp']);
  assert.match(textoDe(await m.enviar_imagem({ id: 3, caminho: 'C:/fotos/falso.png' })), /não parece ser um PNG/);
  assert.match(textoDe(await m.enviar_imagem({ id: 3, caminho: 'C:/segredos/.env' })), /Só envio arquivos/);
  assert.match(textoDe(await m.enviar_imagem({ id: 3, caminho: 'C:/fotos/sumiu.png' })), /ENOENT/);
  assert.equal(api.chamadas.length, 2);
});

// Banca de 26/12/2026: slug, grupo e resultado passaram a existir no projeto e faltavam aqui.
const COM_SLUG = [
  { id: 1, order: 1, title: 'Clareza no Voto', tags: ['Python'], github: null, image: '/u/c.webp', slug: 'clareza-no-voto', grupo: 'pessoais', resultado: '379 testes no CI' },
  { id: 3, order: 2, title: 'Truco', tags: ['TypeScript'], github: null, image: '/u/t.webp', slug: null, grupo: null, resultado: null },
];

test('ver_card e listar_cards mostram slug, grupo e resultado', async () => {
  const m = criarManipuladores(apiFalsa(COM_SLUG));
  const visto = JSON.parse(textoDe(await m.ver_card({ id: 1 })));
  assert.deepEqual([visto.slug, visto.grupo, visto.resultado], ['clareza-no-voto', 'pessoais', '379 testes no CI']);
  // Card antigo, lido de uma API que ainda não devolve os campos: aparecem como null, não somem.
  const antigo = JSON.parse(textoDe(await criarManipuladores(apiFalsa(CARDS)).ver_card({ id: 3 })));
  assert.deepEqual([antigo.slug, antigo.grupo, antigo.resultado], [null, null, null]);
  assert.match(textoDe(await m.listar_cards({})), /1\. #1 Clareza no Voto \[Python\] slug:clareza-no-voto grupo:pessoais\n2\. #3 Truco \[TypeScript\]$/);
});

test('criar_card manda slug, grupo e resultado e recusa slug que já existe', async () => {
  const api = apiFalsa(COM_SLUG);
  const m = criarManipuladores(api);
  await m.criar_card({ ...novo, slug: 'cronomapa', grupo: 'pessoais', resultado: 'Fronteiras desde o ano 1' });
  assert.deepEqual(api.chamadas[0][1], { ...novo, slug: 'cronomapa', grupo: 'pessoais', resultado: 'Fronteiras desde o ano 1', order: 3, published: false });

  const r = await m.criar_card({ ...novo, slug: 'clareza-no-voto' });
  assert.equal(r.isError, true);
  assert.match(textoDe(r), /slug "clareza-no-voto" já é do card #1 "Clareza no Voto".*nada foi criado/);
  assert.equal(api.chamadas.length, 1);
});

test('editar_card muda slug, grupo e resultado, aceita null e recusa slug de outro card', async () => {
  const api = apiFalsa(COM_SLUG);
  const m = criarManipuladores(api);
  await m.editar_card({ id: 3, slug: 'truco', grupo: 'pessoais', resultado: null });
  assert.deepEqual(api.chamadas[0], ['editar', 3, { slug: 'truco', grupo: 'pessoais', resultado: null }]);
  // O próprio slug de volta não é repetição.
  assert.equal((await m.editar_card({ id: 1, slug: 'clareza-no-voto' })).isError, undefined);

  const r = await m.editar_card({ id: 3, slug: 'clareza-no-voto' });
  assert.equal(r.isError, true);
  assert.match(textoDe(r), /já é do card #1.*nada foi alterado/);
  assert.equal(api.chamadas.length, 2);
});

test('409 da API (slug criado por outro caminho no meio do pedido) vira erro legível, não exceção', async () => {
  const api = apiFalsa(COM_SLUG);
  api.editar = async () => { throw new ErroApi('Já existe um projeto com esse slug. Escolha outro slug; nada foi salvo.', 409); };
  const r = await criarManipuladores(api).editar_card({ id: 3, slug: 'novo-slug' });
  assert.equal(r.isError, true);
  assert.match(textoDe(r), /Já existe um projeto com esse slug/);
});

test('pelo protocolo MCP: 7 ferramentas, o prompt e a validação de entrada', async () => {
  const servidor = new McpServer({ name: 'teste', version: '0' });
  const api = apiFalsa(CARDS);
  registrar(servidor, api, { capturar: async () => PNG });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const cliente = new Client({ name: 'teste', version: '0' });
  await Promise.all([servidor.connect(a), cliente.connect(b)]);

  const { tools } = await cliente.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(),
    ['atualizar_screenshot', 'criar_card', 'editar_card', 'enviar_imagem', 'listar_cards', 'publicar_card', 'reordenar_cards', 'ver_card']);
  assert.equal(tools.find((t) => t.name === 'listar_cards').annotations.readOnlyHint, true);
  assert.equal(tools.find((t) => t.name === 'criar_card').annotations.readOnlyHint, false);
  assert.ok(!tools.some((t) => /apagar|delete/i.test(t.name)), 'apagar fica só no painel de admin');

  const curta = await cliente.callTool({ name: 'criar_card', arguments: { ...novo, description: 'curta' } });
  assert.equal(curta.isError, true);
  const ftp = await cliente.callTool({ name: 'atualizar_screenshot', arguments: { id: 3, url: 'file:///etc/passwd' } });
  assert.equal(ftp.isError, true);
  for (const ruim of [{ slug: 'Segundo Cérebro' }, { grupo: 'amigos' }, { resultado: '' }]) {
    const r = await cliente.callTool({ name: 'editar_card', arguments: { id: 3, ...ruim } });
    assert.equal(r.isError, true, `${JSON.stringify(ruim)} é recusado na entrada`);
  }
  assert.equal(api.chamadas.length, 0);
  const comSlug = await cliente.callTool({ name: 'editar_card', arguments: { id: 3, slug: 'truco', grupo: 'pessoais' } });
  assert.equal(comSlug.isError, undefined);
  assert.deepEqual(api.chamadas.pop(), ['editar', 3, { slug: 'truco', grupo: 'pessoais' }]);

  const ok = await cliente.callTool({ name: 'atualizar_screenshot', arguments: { id: 3, url: 'https://truco.up.railway.app' } });
  assert.match(ok.content[0].text, /site-project-3\.webp/);

  const passoRuim = await cliente.callTool({ name: 'atualizar_screenshot', arguments: { id: 3, url: 'https://x.test', passos: [{ executar: 'alert(1)' }] } });
  assert.equal(passoRuim.isError, true, 'passo fora da lista é recusado na entrada');
  const comPassos = await cliente.callTool({ name: 'atualizar_screenshot', arguments: {
    id: 3, url: 'https://truco.up.railway.app', passos: [{ clicar: '#a' }, { tecla: 'End', em: '#slider' }, { esperar: 1 }] } });
  assert.equal(comPassos.isError, undefined);

  const prompt = await cliente.getPrompt({ name: 'novo_card', arguments: { observacoes: 'pôr em 2º' } });
  assert.match(prompt.messages[0].content.text, /pode publicar[\s\S]*pôr em 2º/);
  await cliente.close();
});
