import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brotliCompressSync } from 'zlib';
import express from 'express';
import { brotliJson } from './brotliJson.js';

async function withServer(fn) {
  const app = express();
  app.use(brotliJson({ limit: 1024 }));
  app.use(express.json({ limit: '1kb' }));
  app.post('/eco', (req, res) => res.json({ recebido: req.body }));
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  try {
    await fn(`http://127.0.0.1:${server.address().port}/eco`);
  } finally {
    server.close();
  }
}

const post = (url, body, headers) => fetch(url, { method: 'POST', body, headers });

test('aceita JSON comprimido com br', async () => {
  await withServer(async (url) => {
    const res = await post(url, brotliCompressSync(JSON.stringify({ nome: 'André' })), {
      'content-type': 'application/json',
      'content-encoding': 'br',
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { recebido: { nome: 'André' } });
  });
});

test('JSON sem compressão continua funcionando', async () => {
  await withServer(async (url) => {
    const res = await post(url, JSON.stringify({ a: 1 }), { 'content-type': 'application/json' });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { recebido: { a: 1 } });
  });
});

test('br inválido responde 400', async () => {
  await withServer(async (url) => {
    const res = await post(url, Buffer.from('não é brotli'), {
      'content-type': 'application/json',
      'content-encoding': 'br',
    });
    assert.equal(res.status, 400);
  });
});

test('JSON inválido dentro do br responde 400', async () => {
  await withServer(async (url) => {
    const res = await post(url, brotliCompressSync('{quebrado'), {
      'content-type': 'application/json',
      'content-encoding': 'br',
    });
    assert.equal(res.status, 400);
  });
});

test('corpo descomprimido acima do limite responde 413', async () => {
  await withServer(async (url) => {
    const grande = JSON.stringify({ texto: 'x'.repeat(5000) });
    const res = await post(url, brotliCompressSync(grande), {
      'content-type': 'application/json',
      'content-encoding': 'br',
    });
    assert.equal(res.status, 413);
  });
});
