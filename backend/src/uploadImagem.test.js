import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import sharp from 'sharp';
import { salvarImagemDoProjeto, TIPOS_ACEITOS, TAMANHO_MAXIMO } from './uploadImagem.js';

// No Windows o cache do sharp mantém os arquivos abertos e a pasta temporária não pode ser apagada.
sharp.cache(false);

const png = (largura = 1280, altura = 720) =>
  sharp({ create: { width: largura, height: altura, channels: 3, background: '#123456' } }).png().toBuffer();

const pasta = () => mkdtempSync(path.join(tmpdir(), 'upload-'));

test('PNG vira WebP com miniatura, no nome de sempre do card', async () => {
  const dir = pasta();
  try {
    const r = await salvarImagemDoProjeto({ buffer: await png(), id: 18, uploadsDir: dir });
    assert.deepEqual(r, { image: '/uploads/site-project-18.webp', thumbnail: '/uploads/mini-site-project-18.webp' });
    const meta = await sharp(path.join(dir, 'site-project-18.webp')).metadata();
    assert.equal(meta.format, 'webp');
    assert.equal(meta.width, 1280);
    const mini = await sharp(path.join(dir, 'mini-site-project-18.webp')).metadata();
    assert.deepEqual([mini.width, mini.height], [880, 480]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('JPEG e WebP também são aceitos', async () => {
  const dir = pasta();
  try {
    const jpeg = await sharp(await png(800, 600)).jpeg().toBuffer();
    const webp = await sharp(await png(800, 600)).webp().toBuffer();
    await salvarImagemDoProjeto({ buffer: jpeg, id: 1, uploadsDir: dir });
    await salvarImagemDoProjeto({ buffer: webp, id: 2, uploadsDir: dir });
    assert.ok(existsSync(path.join(dir, 'site-project-1.webp')));
    assert.ok(existsSync(path.join(dir, 'site-project-2.webp')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('corpo vazio, que não é imagem ou em formato fora da lista dá erro de validação, sem gravar nada', async () => {
  const dir = pasta();
  try {
    const gif = await sharp(await png(10, 10)).gif().toBuffer();
    for (const buffer of [undefined, Buffer.alloc(0), Buffer.from('<svg/>'), Buffer.from('não sou imagem'), gif]) {
      await assert.rejects(salvarImagemDoProjeto({ buffer, id: 3, uploadsDir: dir }), (e) => e.validacao === true);
    }
    assert.equal(existsSync(path.join(dir, 'site-project-3.webp')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('imagem estreita demais é recusada (captura quebrada)', async () => {
  const dir = pasta();
  try {
    await assert.rejects(salvarImagemDoProjeto({ buffer: await png(200, 100), id: 4, uploadsDir: dir }), /largura/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('constantes da rota', () => {
  assert.deepEqual(TIPOS_ACEITOS, ['image/png', 'image/jpeg', 'image/webp']);
  assert.equal(TAMANHO_MAXIMO, '15mb');
});
