// Captura do site do projeto no PC, com o Chrome ou o Edge já instalados (playwright-core não baixa navegador).
// Antes era o servidor que abria o Chrome, mas ele não cabe na memória do serviço no Railway (~180 MB).
// Mesmo roteiro da captura antiga: 1280×720, tema escuro, rola a página para carregar o que é preguiçoso,
// espera fontes, imagens e gráficos, e captura a página inteira em PNG (o servidor converte para WebP).
import { chromium } from 'playwright-core';

const CANAIS = ['chrome', 'msedge'];

async function abrirNavegador() {
  const erros = [];
  for (const channel of CANAIS) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch (e) {
      erros.push(`${channel}: ${e.message.split('\n')[0]}`);
    }
  }
  throw new Error(`Não achei Chrome nem Edge instalados para a captura (${erros.join('; ')}).`);
}

/** Devolve o PNG da página. `esperaMs` dá tempo para animações e gráficos assentarem. */
export async function capturarSite(url, { esperaMs = 8000, paginaInteira = true } = {}) {
  const navegador = await abrirNavegador();
  try {
    const pagina = await navegador.newPage({ viewport: { width: 1280, height: 720 }, colorScheme: 'dark' });
    await pagina.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.evaluate(async () => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
        window.scrollTo(0, y);
        await espera(400);
      }
      window.scrollTo(0, 0);
    });
    await pagina.evaluate(() => Promise.all(Array.from(document.images, (img) => img.complete || new Promise((r) => {
      img.addEventListener('load', r, { once: true });
      img.addEventListener('error', r, { once: true });
    }))));
    await pagina.waitForTimeout(esperaMs);
    await pagina.evaluate(() => window.scrollTo(0, 0));
    await pagina.waitForTimeout(500);
    return await pagina.screenshot({ type: 'png', fullPage: paginaInteira });
  } finally {
    await navegador.close();
  }
}
