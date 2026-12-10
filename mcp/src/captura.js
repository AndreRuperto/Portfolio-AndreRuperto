// Captura do site do projeto no PC, com o Chrome ou o Edge já instalados (playwright-core não baixa navegador).
// Mesmo padrão dos prints do estudo de caso do Agregador: janela de 1440×900 em 2x (imagem de 2880×1800),
// tema escuro, sem barra de rolagem e só a primeira tela, que é o que o card mostra. Passos opcionais deixam o
// site no estado certo antes do print (ligar uma opção, levar a linha do tempo para o ano atual).
import { chromium } from 'playwright-core';

const CANAIS = ['chrome', 'msedge'];
export const JANELA = { width: 1440, height: 900 };
export const ESCALA = 2;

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

/** Executa um passo antes do print. `seletor` aceita CSS ou os seletores do Playwright (text=..., role=...). */
export async function executarPasso(pagina, passo) {
  if ('clicar' in passo) return pagina.locator(passo.clicar).first().click({ timeout: 10_000 });
  if ('tecla' in passo) {
    if (passo.em) await pagina.locator(passo.em).first().focus({ timeout: 10_000 });
    return pagina.keyboard.press(passo.tecla);
  }
  if ('esperar' in passo) return pagina.waitForTimeout(passo.esperar * 1000);
  throw new Error(`Passo desconhecido: ${JSON.stringify(passo)}`);
}

/** Devolve o PNG da página. `esperaMs` dá tempo para animações, retratos e gráficos assentarem. */
export async function capturarSite(url, { esperaMs = 8000, paginaInteira = false, passos = [] } = {}) {
  const navegador = await abrirNavegador();
  try {
    const pagina = await navegador.newPage({ viewport: JANELA, deviceScaleFactor: ESCALA, colorScheme: 'dark' });
    await pagina.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
    await pagina.addStyleTag({
      content: 'html{scrollbar-width:none}::-webkit-scrollbar{display:none}',
    });
    await pagina.evaluate(() => document.fonts.ready);
    if (paginaInteira) {
      // Rola a página para carregar o que é preguiçoso (sem esperar imagem por imagem: lazy fora da tela não carrega).
      await pagina.evaluate(async () => {
        const espera = (ms) => new Promise((r) => setTimeout(r, ms));
        for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
          window.scrollTo(0, y);
          await espera(400);
        }
        window.scrollTo(0, 0);
      });
    }
    for (const passo of passos) {
      try {
        await executarPasso(pagina, passo);
      } catch (e) {
        throw new Error(`O passo ${JSON.stringify(passo)} falhou: ${e.message.split('\n')[0]}`);
      }
    }
    await pagina.waitForTimeout(esperaMs);
    await pagina.mouse.move(JANELA.width - 5, 5); // tira o hover de cima de botões e retratos
    await pagina.waitForTimeout(400);
    return await pagina.screenshot({ type: 'png', fullPage: paginaInteira });
  } finally {
    await navegador.close();
  }
}
