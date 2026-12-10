import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import sharp from 'sharp';
import { salvarImagemDoProjeto, TIPOS_ACEITOS, TAMANHO_MAXIMO } from './uploadImagem.js';


const png = (largura = 1280, altura = 720) =>
  sharp({ create: { width: largura, height: altura, channels: 3, background: '#123456' } }).png().toBuffer();

const pasta = () => mkdtempSync(path.join(tmpdir(), 'upload-'));
// No Windows o cache do sharp segura os arquivos abertos; a pasta temporária fica para o sistema limpar.
const limpar = (dir) => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* EPERM no Windows */ } };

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
    limpar(dir);
  }
});

test('segundo envio para o mesmo card refaz a miniatura com a imagem nova (e não a do cache do sharp)', async () => {
  const dir = pasta();
  const cor = (hex) => sharp({ create: { width: 1280, height: 720, channels: 3, background: hex } }).png().toBuffer();
  const corDoCentro = async (arquivo) => {
    const { data } = await sharp(arquivo).extract({ left: 440, top: 240, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
    return [...data.subarray(0, 3)];
  };
  try {
    await salvarImagemDoProjeto({ buffer: await cor('#ff0000'), id: 7, uploadsDir: dir });
    await salvarImagemDoProjeto({ buffer: await cor('#0000ff'), id: 7, uploadsDir: dir });
    const [r, , b] = await corDoCentro(path.join(dir, 'mini-site-project-7.webp'));
    assert.ok(b > 200 && r < 50, `miniatura ainda vermelha: rgb ${r},?,${b}`);
  } finally {
    limpar(dir);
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
    limpar(dir);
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
    limpar(dir);
  }
});

test('imagem estreita demais é recusada (captura quebrada)', async () => {
  const dir = pasta();
  try {
    await assert.rejects(salvarImagemDoProjeto({ buffer: await png(200, 100), id: 4, uploadsDir: dir }), /largura/);
  } finally {
    limpar(dir);
  }
});

test('constantes da rota', () => {
  assert.deepEqual(TIPOS_ACEITOS, ['image/png', 'image/jpeg', 'image/webp']);
  assert.equal(TAMANHO_MAXIMO, '15mb');
});
