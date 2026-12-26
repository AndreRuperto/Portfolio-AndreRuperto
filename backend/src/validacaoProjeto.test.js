import { test } from 'node:test';
import assert from 'node:assert/strict';
import { idValido, naoEncontrado, repetido, validarProjeto, validarReordenacao } from './validacaoProjeto.js';

const projeto = { title: 'Truco', description: 'Jogo online', tags: ['React'], links: [{ url: 'https://x.dev', label: 'Ver site' }] };

test('criação válida passa só os campos do modelo', () => {
  const { data, erros } = validarProjeto({ ...projeto, id: 9, createdAt: 'x', thumbnail: '/uploads/mini-a.webp' });
  assert.equal(erros, undefined);
  assert.deepEqual(data, projeto);
});

test('criação sem título ou descrição dá erro', () => {
  const { erros } = validarProjeto({ tags: [] });
  assert.ok(erros.includes('title: obrigatório'));
  assert.ok(erros.includes('description: obrigatório'));
});

test('campo desconhecido e tipo errado viram erros, não 500', () => {
  const { erros } = validarProjeto({ ...projeto, isAdmin: true, order: '3', testimonialRating: 9 });
  assert.deepEqual(erros, [
    'campo desconhecido: isAdmin',
    'order: deve ser inteiro ≥ 0',
    'testimonialRating: deve ser inteiro de 1 a 5 ou null',
  ]);
});

test('criação sem links grava lista vazia', () => {
  const { data } = validarProjeto({ title: 'A', description: 'B' });
  assert.deepEqual(data.links, []);
});

test('edição parcial não exige título', () => {
  const { data, erros } = validarProjeto({ github: null, order: 2 }, { parcial: true });
  assert.equal(erros, undefined);
  assert.deepEqual(data, { github: null, order: 2 });
});

test('corpo que não é objeto', () => {
  assert.deepEqual(validarProjeto([1]).erros, ['o corpo deve ser um objeto JSON']);
  assert.deepEqual(validarProjeto(null).erros, ['o corpo deve ser um objeto JSON']);
});

test('id da URL', () => {
  assert.equal(idValido('12'), 12);
  assert.equal(idValido('12abc'), null);
  assert.equal(idValido('0'), null);
  assert.equal(idValido('-3'), null);
});

test('reordenação', () => {
  assert.deepEqual(validarReordenacao({ items: [{ id: 1, order: 1, extra: 1 }] }).items, [{ id: 1, order: 1 }]);
  assert.deepEqual(validarReordenacao({}).erros, ['items deve ser uma lista não vazia']);
  assert.deepEqual(validarReordenacao({ items: [{ id: 1, order: 1 }, { id: 1, order: 2 }] }).erros, ['items[1].id: repetido (1)']);
  assert.deepEqual(validarReordenacao({ items: [{ id: 'a', order: -1 }] }).erros, [
    'items[0].id: deve ser inteiro positivo',
    'items[0].order: deve ser inteiro ≥ 0',
  ]);
});

test('P2025 do Prisma é "não encontrado"', () => {
  assert.equal(naoEncontrado({ code: 'P2025' }), true);
  assert.equal(naoEncontrado(new Error('x')), false);
});

test('published aceita só booleano (rascunho)', () => {
  assert.deepEqual(validarProjeto({ published: false }, { parcial: true }), { data: { published: false } });
  assert.deepEqual(validarProjeto({ published: 'não' }, { parcial: true }).erros, ['published: deve ser true ou false']);
});

test('slug, grupo e resultado são opcionais e validados', () => {
  const ok = validarProjeto({ slug: 'clareza-no-voto', grupo: 'clientes', resultado: 'No ar.' }, { parcial: true });
  assert.deepEqual(ok.data, { slug: 'clareza-no-voto', grupo: 'clientes', resultado: 'No ar.' });
  assert.deepEqual(validarProjeto({ slug: null, grupo: null, resultado: null }, { parcial: true }).data, { slug: null, grupo: null, resultado: null });
  const { erros } = validarProjeto({ slug: 'Com Espaço', grupo: 'hobby' }, { parcial: true });
  assert.deepEqual(erros, [
    'slug: deve ser minúsculas, números e hífen, ou null',
    'grupo: deve ser trabalho, clientes, pessoais ou null',
  ]);
});

test('slug repetido é reconhecido pelo código do Prisma', () => {
  assert.equal(repetido({ code: 'P2002' }), true);
  assert.equal(repetido({ code: 'P2025' }), false);
  assert.equal(repetido(null), false);
});
