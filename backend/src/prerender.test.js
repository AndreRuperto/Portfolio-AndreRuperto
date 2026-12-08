import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cacheDeProjetos, homeComProjetos } from './prerender.js';

const html = '<html><head></head><body><div id="root"></div></body></html>';
const projetos = [
  { id: 1, title: 'Truco <online>', description: 'Fecha </script> aqui & ali', tags: ['React'], image: '/uploads/a.webp', links: [{ url: 'https://truco.dev', label: 'Ver site' }] },
];

test('a home leva a lista em JSON que o React lê', () => {
  const saida = homeComProjetos(html, projetos);
  const json = saida.match(/<script id="projetos-iniciais" type="application\/json">(.*?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(json), projetos);
});

test('texto do banco não fecha a tag <script>', () => {
  const saida = homeComProjetos(html, projetos);
  assert.equal(saida.split('</script>').length - 1, 2); // só os dois fechamentos dos próprios blocos
  assert.ok(saida.includes('\\u003c/script>'));
});

test('JSON-LD ItemList com URL absoluta da imagem', () => {
  const saida = homeComProjetos(html, projetos);
  const ld = JSON.parse(saida.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  assert.equal(ld['@type'], 'ItemList');
  assert.equal(ld.itemListElement[0].item.name, 'Truco <online>');
  assert.equal(ld.itemListElement[0].item.image, 'https://www.andreruperto.dev/uploads/a.webp');
  assert.equal(ld.itemListElement[0].item.url, 'https://truco.dev');
});

test('noscript com o texto escapado', () => {
  const saida = homeComProjetos(html, projetos);
  assert.ok(saida.includes('<h3>Truco &lt;online&gt;</h3>'));
  assert.ok(saida.includes('<a href="https://truco.dev">Ver site</a>'));
});

test('cache busca uma vez dentro do prazo e de novo depois de esquecer', async () => {
  let agora = 0;
  let buscas = 0;
  const cache = cacheDeProjetos(async () => ++buscas, { ttlMs: 1000, agora: () => agora });
  assert.equal(await cache.obter(), 1);
  agora = 999;
  assert.equal(await cache.obter(), 1);
  agora = 1000;
  assert.equal(await cache.obter(), 2);
  cache.esquecer();
  assert.equal(await cache.obter(), 3);
});
