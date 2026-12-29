import { expect, test } from "@playwright/test";

// Trocar "#about" por "/#about" não bastava: a home abria no topo, porque só /#projects rolava até a seção.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/projects", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/visitas", (route) => route.fulfill({ status: 204 }));
});

for (const [nome, secao] of [["Sobre", "about"], ["Habilidades", "skills"], ["Projetos", "projects"]]) {
  test(`de /servicos, "${nome}" no rodapé abre a home já na seção`, async ({ page }) => {
    await page.goto("/servicos");
    await page.getByRole("contentinfo").getByRole("link", { name: nome, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/#${secao}$`));
    // scroll-margin-top é de 96 px: o topo da seção para logo abaixo do cabeçalho.
    await expect.poll(async () => Math.round((await page.locator(`#${secao}`).boundingBox())!.y)).toBeLessThan(200);
  });
}

test("de um estudo de caso, \"Contato\" no rodapé leva ao contato da home", async ({ page }) => {
  await page.goto("/estudo-de-caso/sistema-interno");
  await page.getByRole("contentinfo").getByRole("link", { name: "Contato", exact: true }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect.poll(async () => Math.round((await page.locator("#contact").boundingBox())!.y)).toBeLessThan(200);
});
