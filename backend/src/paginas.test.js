import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paginaPara, pareceArquivo } from './paginas.js';

const HTML = `<html><head><title>Home</title>
<meta name="description" content="desc home" />
<meta property="og:title" content="Home" />
<meta property="og:description" content="desc home" />
<meta property="og:url" content="https://www.andreruperto.dev/" />
<meta name="twitter:title" content="Home" />
<meta name="twitter:description" content="desc home" />
<link rel="canonical" href="https://www.andreruperto.dev/" />
</head><body></body></html>`;

test('home sai como está', () => {
  assert.deepEqual(paginaPara('/', HTML), { status: 200, html: HTML });
});

test('/servicos tem título, descrição e canonical próprios', () => {
  const { status, html } = paginaPara('/servicos/', HTML);
  assert.equal(status, 200);
  assert.match(html, /<title>Sites com painel/);
  assert.match(html, /canonical" href="https:\/\/www.andreruperto.dev\/servicos"/);
  assert.match(html, /og:url" content="https:\/\/www.andreruperto.dev\/servicos"/);
  assert.doesNotMatch(html, /desc home/);
});

test('rota desconhecida responde 404, sem canonical e com noindex', () => {
  const { status, html } = paginaPara('/nao-existe', HTML);
  assert.equal(status, 404);
  assert.doesNotMatch(html, /rel="canonical"/);
  assert.match(html, /name="robots" content="noindex"/);
});

test('admin não é indexado', () => {
  const { status, html } = paginaPara('/admin/projects', HTML);
  assert.equal(status, 200);
  assert.match(html, /noindex/);
});

test('caminho com extensão é arquivo', () => {
  assert.equal(pareceArquivo('/assets/index-abc.js'), true);
  assert.equal(pareceArquivo('/servicos'), false);
});
