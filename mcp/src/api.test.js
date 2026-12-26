import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarApi, ErroApi } from './api.js';

function fetchFalso(status, corpo, registro = []) {
  return async (url, opcoes) => {
    registro.push({ url, ...opcoes });
    return new Response(corpo === undefined ? '' : JSON.stringify(corpo), { status });
  };
}

test('manda a chave no X-Api-Key e o corpo em JSON', async () => {
  const chamadas = [];
  const api = criarApi({ baseUrl: 'https://exemplo.test/', chave: 'k', fetch: fetchFalso(201, { id: 7 }, chamadas) });
  const r = await api.criar({ title: 'X' });
  assert.deepEqual(r, { id: 7 });
  assert.equal(chamadas[0].url, 'https://exemplo.test/api/projects');
  assert.equal(chamadas[0].method, 'POST');
  assert.equal(chamadas[0].headers['X-Api-Key'], 'k');
  assert.equal(chamadas[0].body, '{"title":"X"}');
  assert.equal(chamadas[0].redirect, 'error');
});

test('enviarImagem manda os bytes crus com o tipo da imagem', async () => {
  const chamadas = [];
  const api = criarApi({ baseUrl: 'https://exemplo.test', chave: 'k', fetch: fetchFalso(200, { image: '/uploads/x.webp' }, chamadas) });
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
  await api.enviarImagem(4, png, 'image/png');
  assert.equal(chamadas[0].url, 'https://exemplo.test/api/projects/4/imagem');
  assert.equal(chamadas[0].method, 'PUT');
  assert.equal(chamadas[0].headers['Content-Type'], 'image/png');
  assert.equal(chamadas[0].body, png);
});

test('com chave, listar inclui os rascunhos (/api/projects/todos)', async () => {
  const chamadas = [];
  const api = criarApi({ baseUrl: 'https://exemplo.test', chave: 'k', fetch: fetchFalso(200, [], chamadas) });
  await api.listar();
  assert.equal(chamadas[0].url, 'https://exemplo.test/api/projects/todos');
});

test('sem chave, a leitura funciona e a escrita falha antes de chamar a rede', async () => {
  const chamadas = [];
  const api = criarApi({ baseUrl: 'https://exemplo.test', chave: undefined, fetch: fetchFalso(200, [], chamadas) });
  assert.deepEqual(await api.listar(), []);
  assert.equal(chamadas[0].headers['X-Api-Key'], undefined);
  assert.equal(chamadas[0].url, 'https://exemplo.test/api/projects', 'sem chave, só os publicados');
  await assert.rejects(api.editar(1, {}), /Falta a chave de serviço/);
  assert.equal(chamadas.length, 1);
});

const casos = [
  [400, { error: 'Projeto inválido', detalhes: ['title: obrigatório'] }, /recusou o pedido \(Projeto inválido\): title: obrigatório/],
  [401, { error: 'Chave de serviço inválida' }, /chave de serviço foi recusada/],
  [413, undefined, /limite de 15 MB/],
  [404, { error: 'Projeto não encontrado' }, /Projeto não encontrado/],
  [409, { error: 'Já existe um projeto com esse slug' }, /Já existe um projeto com esse slug\. Escolha outro slug.*nada foi salvo/],
  [429, { error: 'Muitas tentativas' }, /Muitas tentativas/],
  [500, undefined, /respondeu 500/],
];
for (const [status, corpo, esperado] of casos) {
  test(`erro ${status} vira mensagem legível`, async () => {
    const api = criarApi({ baseUrl: 'https://exemplo.test', chave: 'k', fetch: fetchFalso(status, corpo) });
    await assert.rejects(api.editar(1, { title: 'Y' }), (e) => e instanceof ErroApi && e.status === status && esperado.test(e.message));
  });
}

test('falha de rede vira mensagem com o endereço', async () => {
  const api = criarApi({
    baseUrl: 'https://exemplo.test',
    chave: 'k',
    fetch: async () => { throw new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } }); },
  });
  await assert.rejects(api.listar(), /Não consegui falar com https:\/\/exemplo.test \(ENOTFOUND\)/);
});
