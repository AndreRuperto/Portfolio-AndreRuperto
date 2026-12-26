import { expect, test } from "@playwright/test";

// Banca de 26/12/2026: a home ficava longa no celular e os prints dos estudos, ilegíveis em tela pequena.
// Cada bloco fixa a largura, então vale igual nos dois projetos do Playwright (desktop e celular).

const PROJETOS = [
  { id: 1, order: 1, title: "Clareza no Voto", description: "Gastos dos políticos.", tags: ["Python"], image: null, thumbnail: null, links: [], github: null },
];

test.beforeEach(async ({ page }) => {
  await page.route("**/api/projects", (route) => route.fulfill({ json: PROJETOS }));
});

test.describe("em 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("as habilidades mostram dois grupos e o botão abre e recolhe o resto", async ({ page }) => {
    await page.goto("/");
    const secao = page.locator("#skills");
    await secao.scrollIntoViewIfNeeded();
    await expect(secao.getByRole("heading", { level: 3 })).toHaveText(["Back-end", "Front-end"]);

    const botao = secao.getByRole("button", { name: "Ver os outros 4 grupos de habilidades" });
    await expect(botao).toHaveAttribute("aria-expanded", "false");
    await expect(botao).toHaveAttribute("aria-controls", "grupos-de-habilidades");
    const altura = (await botao.boundingBox())!.height;
    expect(altura).toBeGreaterThanOrEqual(44);

    await botao.click();
    await expect(secao.getByRole("heading", { level: 3 })).toHaveCount(6);
    const recolher = secao.getByRole("button", { name: "Mostrar só back-end e front-end" });
    await expect(recolher).toHaveAttribute("aria-expanded", "true");

    await recolher.click();
    await expect(secao.getByRole("heading", { level: 3 })).toHaveCount(2);
  });

  test("as recomendações mostram a primeira e o botão abre as outras", async ({ page }) => {
    await page.goto("/");
    const secao = page.locator("#recomendacoes");
    await secao.scrollIntoViewIfNeeded();
    const cartoes = secao.getByRole("figure");
    await expect(cartoes).toHaveCount(1);

    const botao = secao.getByRole("button", { name: /^Ver mais \d+ recomendaç/ });
    await expect(botao).toHaveAttribute("aria-expanded", "false");
    await botao.click();
    await expect(secao.getByRole("button", { name: "Mostrar só a primeira" })).toHaveAttribute("aria-expanded", "true");
    expect(await cartoes.count()).toBeGreaterThan(1);
  });

  test("tocar na imagem ampliada aproxima, dá para arrastar e fechar zera o zoom", async ({ page }) => {
    await page.goto("/estudo-de-caso/agregador-de-vagas");
    const ampliar = page.getByRole("button", { name: /^Ampliar a imagem: Tela Explore as vagas/ });
    await ampliar.click();

    const dialogo = page.getByRole("dialog");
    const imagem = dialogo.getByRole("img");
    const area = dialogo.getByTestId("area-da-imagem");
    const larguraAntes = (await imagem.boundingBox())!.width;
    expect(larguraAntes).toBeLessThanOrEqual(390);

    await dialogo.getByRole("button", { name: "Aproximar a imagem para ler" }).click();
    const reduzir = dialogo.getByRole("button", { name: "Reduzir a imagem" });
    await expect(reduzir).toHaveAttribute("aria-pressed", "true");
    const larguraDepois = (await imagem.boundingBox())!.width;
    expect(larguraDepois).toBeGreaterThan(larguraAntes * 2.4);

    // A área rola: dá para chegar ao canto direito do print.
    const rolou = await area.evaluate((el) => { el.scrollLeft = el.scrollWidth; return el.scrollLeft; });
    expect(rolou).toBeGreaterThan(larguraAntes);
    // O botão de fechar continua na tela, fora da área que rola.
    await expect(dialogo.getByRole("button", { name: "Fechar" })).toBeInViewport();

    await page.keyboard.press("Escape");
    await expect(dialogo).toBeHidden();
    await ampliar.click();
    await expect(dialogo.getByRole("button", { name: "Aproximar a imagem para ler" })).toHaveAttribute("aria-pressed", "false");
  });
});

test.describe("em 1440 px", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("habilidades e recomendações aparecem inteiras, sem botão de recolher", async ({ page }) => {
    await page.goto("/");
    const habilidades = page.locator("#skills");
    await habilidades.scrollIntoViewIfNeeded();
    await expect(habilidades.getByRole("heading", { level: 3 })).toHaveCount(6);
    await expect(habilidades.getByRole("button")).toHaveCount(0);

    const recomendacoes = page.locator("#recomendacoes");
    await recomendacoes.scrollIntoViewIfNeeded();
    expect(await recomendacoes.getByRole("figure").count()).toBeGreaterThan(1);
    await expect(recomendacoes.getByRole("button", { name: /Ver mais|Mostrar só/ })).toHaveCount(0);
  });
});
