import { test } from 'node:test';
import assert from 'node:assert/strict';
import { executarPasso, JANELA, ESCALA } from './captura.js';

function paginaFalsa() {
  const log = [];
  const locator = (sel) => ({
    first: () => ({
      click: async () => log.push(['clicar', sel]),
      focus: async () => log.push(['focar', sel]),
    }),
  });
  return {
    log,
    locator,
    keyboard: { press: async (t) => log.push(['tecla', t]) },
    waitForTimeout: async (ms) => log.push(['esperar', ms]),
  };
}

test('padrão dos prints do Agregador: 1440×900 a 2x', () => {
  assert.deepEqual(JANELA, { width: 1440, height: 900 });
  assert.equal(ESCALA, 2);
});

test('passos: clicar, tecla com foco, esperar', async () => {
  const p = paginaFalsa();
  await executarPasso(p, { clicar: 'role=button[name=/Agrupar/]' });
  await executarPasso(p, { tecla: 'End', em: '#slider' });
  await executarPasso(p, { tecla: 'Escape' });
  await executarPasso(p, { esperar: 2 });
  assert.deepEqual(p.log, [
    ['clicar', 'role=button[name=/Agrupar/]'],
    ['focar', '#slider'], ['tecla', 'End'],
    ['tecla', 'Escape'],
    ['esperar', 2000],
  ]);
  await assert.rejects(executarPasso(p, { rolar: 3 }), /Passo desconhecido/);
});
