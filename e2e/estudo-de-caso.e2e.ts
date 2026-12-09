import { expect, test } from "@playwright/test";

// Projetos mínimos para a home: os títulos ligam os cards às páginas de estudo de caso (src/lib/projetos.ts).
const PROJETOS = [
  { id: 1, order: 1, title: "Clareza no Voto", description: "Gastos dos políticos.", tags: ["Python"], image: null, thumbnail: null, links: [], github: null },
  { id: 2, order: 2, title: "Sistema interno de escritório de advocacia (estudo de caso)", description: "Sistema em produção.", tags: ["React"], image: null, thumbnail: null, links: [], github: null },
  { id: 3, order: 3, title: "Agregador de Vagas", description: "Vagas de 27 fontes.", tags: ["FastAPI"], image: null, thumbnail: null, links: [], github: null },
];

test.beforeEach(async ({ page }) => {
  await page.route("**/api/projects", (route) => route.fulfill({ json: PROJETOS }));
});

test("da home até o estudo de caso do sistema interno", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const card = page.locator("article").filter({ hasText: "Sistema interno de escritório de advocacia" });
  await card.getByRole("link", { name: "Ler o estudo de caso" }).click();

  await expect(page).toHaveURL(/\/estudo-de-caso\/sistema-interno$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Resende Mori Hutchison");
});

test("ampliar uma tela do Agregador e fechar com Esc devolve o foco", async ({ page }) => {
  await page.goto("/estudo-de-caso/agregador-de-vagas");

  const ampliar = page.getByRole("button", { name: /^Ampliar a imagem: Tela Explore as vagas/ });
  await ampliar.click();

  const dialogo = page.getByRole("dialog");
  await expect(dialogo).toBeVisible();
  await expect(dialogo.getByRole("button", { name: "Fechar" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialogo).toBeHidden();
  await expect(ampliar).toBeFocused();
});

test("cada botão de ampliar tem um nome diferente", async ({ page }) => {
  await page.goto("/estudo-de-caso/agregador-de-vagas");
  const nomes = await page.getByRole("button", { name: /^Ampliar a imagem:/ }).evaluateAll((botoes) =>
    botoes.map((b) => b.getAttribute("aria-label")),
  );
  expect(nomes.length).toBeGreaterThan(1);
  expect(new Set(nomes).size).toBe(nomes.length);
});
