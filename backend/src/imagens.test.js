import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'fs';
import os from 'os';
import path from 'path';
import sharp from 'sharp';
import { ALTURA_MAXIMA, MINIATURA, converterParaWebp, gerarMiniatura, nomeDaMiniatura } from './imagens.js';

// No Windows o cache do sharp segura os arquivos abertos e a pasta não apaga no fim.
sharp.cache(false);
const pasta = mkdtempSync(path.join(os.tmpdir(), 'imagens-'));
test.after(() => rmSync(pasta, { recursive: true, force: true, maxRetries: 5 }));

const png = async (nome, width, height) => {
  const arquivo = path.join(pasta, nome);
  await sharp({ create: { width, height, channels: 3, background: '#336699' } }).png().toFile(arquivo);
  return arquivo;
};

test('nome da miniatura', () => {
  assert.equal(nomeDaMiniatura('/uploads/site-project-15.webp'), 'mini-site-project-15.webp');
  assert.equal(nomeDaMiniatura('/site-truco.png'), 'mini-site-truco.webp');
});

test('PNG vira WebP do mesmo tamanho', async () => {
  const destino = path.join(pasta, 'a.webp');
  await converterParaWebp(await png('a.png', 1280, 900), destino);
  const meta = await sharp(destino).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ['webp', 1280, 900]);
});

test('captura mais alta que o limite do WebP é cortada no fim', async () => {
  const destino = path.join(pasta, 'alta.webp');
  await converterParaWebp(await png('alta.png', 100, ALTURA_MAXIMA + 500), destino);
  assert.equal((await sharp(destino).metadata()).height, ALTURA_MAXIMA);
});

test('miniatura tem o tamanho do card', async () => {
  const destino = path.join(pasta, 'mini.webp');
  await gerarMiniatura(await png('pagina.png', 1280, 5000), destino);
  const meta = await sharp(destino).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ['webp', MINIATURA.largura, MINIATURA.altura]);
});
