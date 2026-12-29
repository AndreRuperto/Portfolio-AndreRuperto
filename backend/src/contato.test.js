import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { CAMPO_ISCA, LIMITE_DIARIO_PADRAO, criarRotaDeContato, criarTetoDiario, limiteDiario } from './contato.js';

const MENSAGEM = { name: 'Zuleica', email: 'zu@exemplo.com', subject: 'Orquídeas', message: 'Texto da mensagem' };
const LIMITE = 2;

let servidor;
let url;
let enviados;
let responder;
let agora;

before(async () => {
  console.warn = () => {};
  console.error = () => {};
  const app = express();
  app.use(express.json());
  // A rota é recriada a cada teste para o teto começar do zero.
  app.post('/api/contact', (req, res) => responder(req, res));
  servidor = app.listen(0);
  await new Promise((pronto) => servidor.once('listening', pronto));
  url = `http://127.0.0.1:${servidor.address().port}/api/contact`;
});

after(() => servidor.close());

function montar(enviarEmail) {
  responder = criarRotaDeContato({ enviarEmail, teto: criarTetoDiario(LIMITE, () => agora) });
}

beforeEach(() => {
  enviados = [];
  agora = new Date('2026-12-29T15:00:00Z');
  montar(async (email) => {
    enviados.push(email);
    return { data: { id: 'abc' }, error: null };
  });
});

const enviar = (extra = {}) => fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ ...MENSAGEM, ...extra }),
});

test('mensagem certa: notifica a mim e confirma para quem escreveu', async () => {
  const resposta = await enviar();
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), { success: true, messageId: 'abc', confirmationSent: true });
  assert.deepEqual(enviados.map((e) => e.to[0]), ['contato@andreruperto.dev', 'zu@exemplo.com']);
  assert.match(enviados[0].html, /Texto da mensagem/);
});

test('a confirmação não repete nome, assunto nem mensagem, e sai com acentos', async () => {
  await enviar();
  const { html, subject } = enviados[1];
  for (const campo of ['name', 'subject', 'message']) {
    assert.ok(!`${subject} ${html}`.includes(MENSAGEM[campo]), `a confirmação repete ${campo}`);
  }
  assert.match(html, /Este é um e-mail automático de confirmação\./);
});

test('lista, número, objeto ou null no lugar de texto dá 400 e não envia nada', async () => {
  for (const campo of ['name', 'email', 'subject', 'message']) {
    for (const valor of [['a@b.co'], 7, { a: 1 }, null, true]) {
      const resposta = await enviar({ [campo]: valor });
      assert.equal(resposta.status, 400, `${campo}: ${JSON.stringify(valor)}`);
    }
  }
  assert.equal(enviados.length, 0);
});

test('campo faltando, só com espaços, e-mail inválido e texto longo demais dão 400', async () => {
  for (const extra of [{ name: undefined }, { subject: '   ' }, { email: 'sem-arroba' }, { message: 'a'.repeat(5001) }]) {
    assert.equal((await enviar(extra)).status, 400);
  }
  assert.equal(enviados.length, 0);
});

test('campo isca preenchido: responde 200, não envia e não gasta o teto', async () => {
  for (let i = 0; i < LIMITE + 1; i += 1) {
    const resposta = await enviar({ [CAMPO_ISCA]: 'http://spam.exemplo' });
    assert.equal(resposta.status, 200);
  }
  assert.equal(enviados.length, 0);
  assert.equal((await enviar({ [CAMPO_ISCA]: '' })).status, 200);
  assert.equal(enviados.length, 2);
});

test('teto diário: passou do limite dá 429; no dia seguinte, em Brasília, volta', async () => {
  for (let i = 0; i < LIMITE; i += 1) assert.equal((await enviar()).status, 200);
  assert.equal((await enviar()).status, 429);
  assert.equal(enviados.length, LIMITE * 2);

  agora = new Date('2026-12-30T02:59:00Z'); // 23h59 do dia 29 em Brasília
  assert.equal((await enviar()).status, 429);
  agora = new Date('2026-12-30T03:00:00Z');
  assert.equal((await enviar()).status, 200);
});

test('falha no envio da notificação dá 500 e devolve a vaga no teto', async () => {
  montar(async () => ({ data: null, error: { message: 'fora do ar' } }));
  for (let i = 0; i < LIMITE + 1; i += 1) assert.equal((await enviar()).status, 500);
});

test('falha só na confirmação ainda conta como enviada', async () => {
  montar(async (email) => {
    if (email.to[0] === MENSAGEM.email) throw new Error('endereço recusado');
    return { data: { id: 'abc' }, error: null };
  });
  const resposta = await enviar();
  assert.equal(resposta.status, 200);
  assert.equal((await resposta.json()).confirmationSent, false);
});

test('CONTACT_DAILY_LIMIT: aceita inteiro; ausente ou inválido usa o padrão', () => {
  assert.deepEqual(['10', '0', undefined, '', 'muito', '-1'].map(limiteDiario),
    [10, 0, ...Array(4).fill(LIMITE_DIARIO_PADRAO)]);
});
