import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { brotliCompressSync, brotliDecompressSync } from 'zlib';
import express from 'express';
import { aceitaBrotli, servirPreComprimido } from './precomprimido.js';

const JS = 'console.log("ola");'.repeat(200);

async function comServidor(fn) {
  const pasta = mkdtempSync(path.join(tmpdir(), 'br-'));
  writeFileSync(path.join(pasta, 'app.js'), JS);
  writeFileSync(path.join(pasta, 'app.js.br'), brotliCompressSync(JS));
  writeFileSync(path.join(pasta, 'so-original.css'), 'a{}');
  const app = express();
  app.use('/assets', servirPreComprimido(pasta, { cacheControl: 'public, max-age=31536000, immutable' }));
  app.use('/assets', express.static(pasta));
  const servidor = app.listen(0);
  const base = `http://127.0.0.1:${servidor.address().port}`;
  try {
    await fn(base);
  } finally {
    servidor.close();
  }
}

// O fetch do Node descomprime sozinho; o http cru deixa ver os bytes e os cabeçalhos.
async function pedir(url, acceptEncoding) {
  const http = await import('http');
  return new Promise((resolve, reject) => {
    http.get(url, { headers: acceptEncoding ? { 'accept-encoding': acceptEncoding } : {} }, (res) => {
      const partes = [];
      res.on('data', (c) => partes.push(c));
      res.on('end', () => resolve({ res, corpo: Buffer.concat(partes) }));
    }).on('error', reject);
  });
}

test('entrega o .br com Content-Encoding br, tipo do original e cache imutável', async () => {
  await comServidor(async (base) => {
    const { res, corpo } = await pedir(`${base}/assets/app.js`, 'gzip, deflate, br');
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['content-encoding'], 'br');
    assert.match(res.headers['content-type'], /javascript/);
    assert.match(res.headers.vary, /Accept-Encoding/i);
    assert.equal(res.headers['cache-control'], 'public, max-age=31536000, immutable');
    assert.ok(corpo.length < JS.length);
    assert.equal(brotliDecompressSync(corpo).toString(), JS);
  });
});

test('sem br no Accept-Encoding entrega o original', async () => {
  await comServidor(async (base) => {
    const { res, corpo } = await pedir(`${base}/assets/app.js`, 'gzip');
    assert.equal(res.headers['content-encoding'], undefined);
    assert.equal(corpo.toString(), JS);
  });
});

test('sem o .br no disco cai no express.static', async () => {
  await comServidor(async (base) => {
    const { res, corpo } = await pedir(`${base}/assets/so-original.css`, 'br');
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['content-encoding'], undefined);
    assert.equal(corpo.toString(), 'a{}');
  });
});

test('não sai da pasta com ../', async () => {
  await comServidor(async (base) => {
    const { res } = await pedir(`${base}/assets/..%2f..%2fetc%2fpasswd.js`, 'br');
    assert.notEqual(res.headers['content-encoding'], 'br');
  });
});

test('aceitaBrotli respeita q=0', () => {
  assert.equal(aceitaBrotli('gzip, br'), true);
  assert.equal(aceitaBrotli('br;q=0'), false);
  assert.equal(aceitaBrotli('gzip'), false);
  assert.equal(aceitaBrotli(undefined), false);
});
