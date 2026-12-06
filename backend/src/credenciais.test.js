import { test } from 'node:test';
import assert from 'node:assert/strict';
import { credenciaisValidas } from './credenciais.js';

const env = { ADMIN_USER: 'admin', ADMIN_PASSWORD: 'segredo' };

test('aceita usuário e senha certos', () => {
  assert.equal(credenciaisValidas('admin', 'segredo', env), true);
});

test('recusa senha ou usuário errados', () => {
  assert.equal(credenciaisValidas('admin', 'errada', env), false);
  assert.equal(credenciaisValidas('outro', 'segredo', env), false);
});

test('recusa tudo quando as variáveis não estão definidas', () => {
  assert.equal(credenciaisValidas(undefined, 'segredo', { ADMIN_PASSWORD: 'segredo' }), false);
  assert.equal(credenciaisValidas(undefined, undefined, {}), false);
  assert.equal(credenciaisValidas('', '', { ADMIN_USER: '', ADMIN_PASSWORD: '' }), false);
});

test('recusa tipos que não são texto', () => {
  assert.equal(credenciaisValidas(['admin'], 'segredo', env), false);
});
