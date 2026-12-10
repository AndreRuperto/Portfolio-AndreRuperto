import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'crypto';
import { chaveServicoValida, criarAutenticacaoDeCards } from './chaveServico.js';

const CHAVE = 'chave-de-teste-com-tamanho-suficiente-123456';
const HASH = createHash('sha256').update(CHAVE).digest('hex');

test('chave certa passa', () => {
  assert.equal(chaveServicoValida(CHAVE, HASH), true);
  assert.equal(chaveServicoValida(CHAVE, HASH.toUpperCase()), true);
});

test('chave errada, vazia ou de outro tipo não passa', () => {
  assert.equal(chaveServicoValida('outra', HASH), false);
  assert.equal(chaveServicoValida('', HASH), false);
  assert.equal(chaveServicoValida(undefined, HASH), false);
  assert.equal(chaveServicoValida(['x'], HASH), false);
});

test('sem o hash configurado (ou hash malformado) a chave fica desligada', () => {
  assert.equal(chaveServicoValida(CHAVE, undefined), false);
  assert.equal(chaveServicoValida(CHAVE, ''), false);
  assert.equal(chaveServicoValida(CHAVE, 'nao-e-hex'), false);
  assert.equal(chaveServicoValida(CHAVE, HASH.slice(0, 32)), false);
});

function rodar(middleware, headers) {
  const req = { headers };
  let status = null;
  let corpo = null;
  let seguiu = false;
  const res = {
    status(s) { status = s; return this; },
    json(c) { corpo = c; return this; },
  };
  middleware(req, res, () => { seguiu = true; });
  return { req, status, corpo, seguiu };
}

const jwtFalso = (req, res, next) => {
  if (req.headers.authorization === 'Bearer jwt-bom') { req.userId = 'admin'; return next(); }
  return res.status(401).json({ error: 'Token inválido' });
};

test('middleware: X-Api-Key certa autentica como mcp-cards', () => {
  const mw = criarAutenticacaoDeCards({ jwtMiddleware: jwtFalso, env: { CARDS_API_KEY_SHA256: HASH } });
  const r = rodar(mw, { 'x-api-key': CHAVE });
  assert.equal(r.seguiu, true);
  assert.equal(r.req.userId, 'mcp-cards');
});

test('middleware: X-Api-Key errada responde 401 e não cai no JWT', () => {
  const mw = criarAutenticacaoDeCards({ jwtMiddleware: jwtFalso, env: { CARDS_API_KEY_SHA256: HASH } });
  const r = rodar(mw, { 'x-api-key': 'errada', authorization: 'Bearer jwt-bom' });
  assert.equal(r.seguiu, false);
  assert.equal(r.status, 401);
  assert.equal(r.corpo.error, 'Chave de serviço inválida');
});

test('middleware: sem X-Api-Key, o login do admin (JWT) continua valendo', () => {
  const mw = criarAutenticacaoDeCards({ jwtMiddleware: jwtFalso, env: { CARDS_API_KEY_SHA256: HASH } });
  const r = rodar(mw, { authorization: 'Bearer jwt-bom' });
  assert.equal(r.seguiu, true);
  assert.equal(r.req.userId, 'admin');
});

test('middleware: com a variável faltando, a chave é recusada', () => {
  const mw = criarAutenticacaoDeCards({ jwtMiddleware: jwtFalso, env: {} });
  const r = rodar(mw, { 'x-api-key': CHAVE });
  assert.equal(r.seguiu, false);
  assert.equal(r.status, 401);
});
