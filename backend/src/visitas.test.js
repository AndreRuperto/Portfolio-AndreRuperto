import { test } from 'node:test';
import assert from 'node:assert/strict';
import { periodoValido, visitaDoPedido } from './visitas.js';

const PC = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0) Chrome/140.0', 'sec-fetch-site': 'same-origin' };
const pagina = (extra) => ({ tipo: 'pagina', caminho: '/', ...extra });

test('entrada guarda a origem sem www; navegação interna não tem origem', () => {
  assert.deepEqual(visitaDoPedido(pagina({ entrada: true, referencia: 'www.LinkedIn.com' }), PC),
    { caminho: '/', celular: false, tipo: 'pagina', entrada: true, origem: 'linkedin.com' });
  assert.equal(visitaDoPedido(pagina({ referencia: 'linkedin.com' }), PC).origem, null);
});

test('utm_source vence o referrer; sem nada válido é direto', () => {
  assert.equal(visitaDoPedido(pagina({ entrada: true, fonte: 'Curriculo', referencia: 'google.com' }), PC).origem, 'curriculo');
  assert.equal(visitaDoPedido(pagina({ entrada: true, fonte: '<script>', referencia: 'a b' }), PC).origem, 'direto');
});

test('robô, pedido de outro site, admin e corpo inválido são descartados', () => {
  assert.equal(visitaDoPedido(pagina(), { 'user-agent': 'Googlebot/2.1' }), null);
  assert.equal(visitaDoPedido(pagina(), {}), null);
  assert.equal(visitaDoPedido(pagina(), { ...PC, 'sec-fetch-site': 'cross-site' }), null);
  assert.equal(visitaDoPedido(pagina({ caminho: '/admin/projects' }), PC), null);
  assert.equal(visitaDoPedido(undefined, PC), null);
  assert.equal(visitaDoPedido({ tipo: 'outro', caminho: '/' }, PC), null);
});

test('caminho: tira a barra do fim e agrupa o que não existe', () => {
  assert.equal(visitaDoPedido(pagina({ caminho: '/servicos/' }), PC).caminho, '/servicos');
  assert.equal(visitaDoPedido(pagina({ caminho: '/wp-login' }), PC).caminho, '(não encontrada)');
  assert.equal(visitaDoPedido(pagina({ caminho: '/constructor' }), PC).caminho, '(não encontrada)');
});

test('clique só com alvo conhecido ou host válido', () => {
  const clique = (alvo) => visitaDoPedido({ tipo: 'clique', caminho: '/', alvo }, PC);
  assert.equal(clique('github').alvo, 'github');
  assert.equal(clique('site:clareza.com.br').alvo, 'site:clareza.com.br');
  assert.equal(clique('site:não é host'), null);
  assert.equal(clique('qualquer'), null);
});

test('celular vem do user-agent', () => {
  assert.equal(visitaDoPedido(pagina(), { 'user-agent': 'Mozilla/5.0 (iPhone) Mobile Safari' }).celular, true);
});

test('período: só 7, 30 e 90', () => {
  assert.deepEqual(['7', '90', '5000', undefined, 'x'].map(periodoValido), [7, 90, 30, 30, 30]);
});
