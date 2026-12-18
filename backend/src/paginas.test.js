import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destinoMovido, paginaPara, pareceArquivo, sitemap, urlComWww } from './paginas.js';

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

test('estudo de caso tem título e canonical próprios', () => {
  const { status, html } = paginaPara('/estudo-de-caso/sistema-interno', HTML);
  assert.equal(status, 200);
  assert.match(html, /<title>Estudo de caso/);
  assert.match(html, /canonical" href="https:\/\/www.andreruperto.dev\/estudo-de-caso\/sistema-interno"/);
});

test('estudo de caso do Agregador tem título e canonical próprios', () => {
  const { status, html } = paginaPara('/estudo-de-caso/agregador-de-vagas', HTML);
  assert.equal(status, 200);
  assert.match(html, /<title>Estudo de caso: Agregador de Vagas/);
  assert.match(html, /canonical" href="https:\/\/www.andreruperto.dev\/estudo-de-caso\/agregador-de-vagas"/);
});

test('estudo de caso que não existe responde 404', () => {
  assert.equal(paginaPara('/estudo-de-caso/nao-existe', HTML).status, 404);
});

test('domínio sem www vai para www com o mesmo caminho', () => {
  assert.equal(urlComWww('andreruperto.dev', '/servicos?x=1'), 'https://www.andreruperto.dev/servicos?x=1');
  assert.equal(urlComWww('www.andreruperto.dev', '/'), null);
  assert.equal(urlComWww('portfolio.up.railway.app', '/'), null);
  assert.equal(urlComWww(undefined, '/'), null);
});

test('currículo antigo leva ao PDF Full Stack atual', () => {
  assert.equal(destinoMovido('/Curriculo-Andre-Ruperto.pdf'), '/curriculo/Andre-Ruperto-Full-Stack.pdf');
  assert.equal(destinoMovido('/curriculo/Andre-Ruperto-Full-Stack.pdf'), null);
});

test('sitemap lista só as rotas públicas, cada uma com o endereço canônico', () => {
  const locs = [...sitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.includes('https://www.andreruperto.dev/'));
  assert.ok(locs.every((l) => !l.includes('/admin')));
  for (const loc of locs) {
    const { status, html } = paginaPara(new URL(loc).pathname, HTML);
    assert.equal(status, 200);
    assert.ok(html.includes(`canonical" href="${loc}"`), loc);
  }
});
