// Gera o favicon "A." da prancha (Portfólio · Identidade e sistema de design): "A" em Sora 700 no texto primário,
// ponto na cor de ação (brasa), sobre a superfície carvão com borda. Renderizado no Chrome do Puppeteer para usar
// a fonte de verdade; um SVG de favicon não carrega fonte da web.
// Uso: node scripts/favicon/gerar.mjs  →  public/favicon.ico, favicon-32.png, favicon-16.png, apple-touch-icon.png,
// icon-192.png, icon-512.png
import { writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const publico = path.join(raiz, 'public');
// Hex dos tokens (docs/design/tokens.css): carvão-escuro-2, carvão-escuro-6, carvão-escuro-12, brasa-escuro-9.
const COR = { superficie: '#1a1513', borda: '#3f3732', texto: '#eae7e5', acao: '#fe7e29' };

// cantos: 8/32 da prancha; no ícone do iPhone e do Android o sistema já arredonda, então vai quadrado e sem borda.
const pagina = (lado, { cantos = true } = {}) => `<!DOCTYPE html><html><head>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@700&display=block" rel="stylesheet">
<style>
  html,body{margin:0;background:transparent}
  .i{box-sizing:border-box;width:${lado}px;height:${lado}px;display:flex;align-items:center;justify-content:center;
     background:${COR.superficie};color:${COR.texto};font:700 ${Math.round(lado * 0.64)}px/1 Sora,sans-serif;letter-spacing:-0.02em;
     ${cantos ? `border-radius:${lado / 4}px;border:${Math.max(1, Math.round(lado / 32))}px solid ${COR.borda};` : ''}}
  .i span{color:${COR.acao}}
</style></head><body><div class="i">A<span>.</span></div></body></html>`;

// ICO com as imagens PNG dentro (aceito por todos os navegadores atuais).
function ico(pngs) {
  const cab = Buffer.alloc(6 + 16 * pngs.length);
  cab.writeUInt16LE(0, 0); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(pngs.length, 4);
  let deslocamento = cab.length;
  pngs.forEach(({ lado, dados }, i) => {
    const o = 6 + 16 * i;
    cab.writeUInt8(lado >= 256 ? 0 : lado, o); cab.writeUInt8(lado >= 256 ? 0 : lado, o + 1);
    cab.writeUInt8(0, o + 2); cab.writeUInt8(0, o + 3);
    cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6);
    cab.writeUInt32LE(dados.length, o + 8); cab.writeUInt32LE(deslocamento, o + 12);
    deslocamento += dados.length;
  });
  return Buffer.concat([cab, ...pngs.map((p) => p.dados)]);
}

// Sem --disable-lcd-text o texto sai com franja colorida (suavização subpixel) nos tamanhos pequenos.
const navegador = await puppeteer.launch({ headless: true, args: ['--disable-lcd-text', '--font-render-hinting=none'] });
try {
  const aba = await navegador.newPage();
  const render = async (lado, opcoes) => {
    await aba.setViewport({ width: lado, height: lado, deviceScaleFactor: 1 });
    await aba.setContent(pagina(lado, opcoes), { waitUntil: 'load' });
    await aba.evaluate(async () => { await document.fonts.load('700 20px Sora'); await document.fonts.ready; });
    if (!(await aba.evaluate(() => document.fonts.check('700 20px Sora')))) throw new Error('A fonte Sora não carregou');
    return aba.screenshot({ type: 'png', omitBackground: true, clip: { x: 0, y: 0, width: lado, height: lado } });
  };

  const p16 = await render(16);
  const p32 = await render(32);
  const p48 = await render(48);
  writeFileSync(path.join(publico, 'favicon-16.png'), p16);
  writeFileSync(path.join(publico, 'favicon-32.png'), p32);
  writeFileSync(path.join(publico, 'favicon.ico'), ico([{ lado: 16, dados: p16 }, { lado: 32, dados: p32 }, { lado: 48, dados: p48 }]));
  writeFileSync(path.join(publico, 'apple-touch-icon.png'), await render(180, { cantos: false }));
  writeFileSync(path.join(publico, 'icon-192.png'), await render(192, { cantos: false }));
  writeFileSync(path.join(publico, 'icon-512.png'), await render(512, { cantos: false }));
  console.log('Favicon gerado em public/.');
} finally {
  await navegador.close();
}
