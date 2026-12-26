import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AdminProjects from "./AdminProjects";

const projeto = {
  id: 7, order: 1, title: "Segundo cérebro", description: "Notas do André servidas por MCP.", tags: ["Python"],
  image: null, links: [], github: null, published: false,
  testimonialAuthor: null, testimonialRole: null, testimonialText: null, testimonialRating: null, testimonialPhoto: null,
  slug: "segundo-cerebro", grupo: "pessoais", resultado: null,
};

const resposta = (status: number, corpo: unknown) => ({ ok: status < 400, status, json: async () => corpo });

/** fetch falso: a lista devolve o projeto; o salvar devolve o que o teste pedir. Guarda os corpos enviados. */
function apiFalsa(aoSalvar: () => ReturnType<typeof resposta>) {
  const enviados: { url: string; method: string; body: Record<string, unknown> }[] = [];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (!init?.method) return resposta(200, [projeto]);
    enviados.push({ url, method: init.method, body: JSON.parse(String(init.body)) });
    return aoSalvar();
  });
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("localStorage", { getItem: () => "token-de-teste" });
  return enviados;
}

const abrir = () => render(<MemoryRouter><AdminProjects /></MemoryRouter>);
const preencher = (rotulo: RegExp, valor: string) => fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } });

afterEach(() => vi.unstubAllGlobals());

describe("AdminProjects: slug, grupo e resultado", () => {
  it("abre a edição com os três campos do projeto e manda os três ao salvar", async () => {
    const enviados = apiFalsa(() => resposta(200, projeto));
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Editar: Segundo cérebro" }));

    expect((screen.getByLabelText(/^Slug/) as HTMLInputElement).value).toBe("segundo-cerebro");
    expect((screen.getByLabelText(/^Grupo/) as HTMLSelectElement).value).toBe("pessoais");
    expect((screen.getByLabelText(/^Resultado/) as HTMLInputElement).value).toBe("");

    preencher(/^Slug/, "cerebro");
    preencher(/^Grupo/, "trabalho");
    preencher(/^Resultado/, "  Responde em 1 s  ");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(enviados).toHaveLength(1));
    expect(enviados[0]).toMatchObject({ url: "/api/projects/7", method: "PUT" });
    expect(enviados[0].body).toMatchObject({ slug: "cerebro", grupo: "trabalho", resultado: "Responde em 1 s" });
    // Salvou: o formulário fecha.
    await waitFor(() => expect(screen.queryByLabelText(/^Slug/)).toBeNull());
  });

  it("campos vazios vão como null, que é o que a API espera", async () => {
    const enviados = apiFalsa(() => resposta(201, projeto));
    abrir();
    await screen.findByText("Segundo cérebro");
    fireEvent.click(screen.getByRole("button", { name: /Novo Projeto/ }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(enviados).toHaveLength(1));
    expect(enviados[0].method).toBe("POST");
    expect(enviados[0].body).toMatchObject({ slug: null, grupo: null, resultado: null });
  });

  it("slug repetido (409) aparece no formulário, que continua aberto com o que foi digitado", async () => {
    apiFalsa(() => resposta(409, { error: "Já existe um projeto com esse slug" }));
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Editar: Segundo cérebro" }));
    preencher(/^Slug/, "clareza-no-voto");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    const aviso = await screen.findByRole("alert");
    expect(aviso.textContent).toMatch(/Já existe um projeto com esse slug/);
    expect((screen.getByLabelText(/^Slug/) as HTMLInputElement).value).toBe("clareza-no-voto");
  });

  it("erro de validação (400) mostra os detalhes da API", async () => {
    apiFalsa(() => resposta(400, { error: "Projeto inválido", detalhes: ["title: deve ser texto não vazio"] }));
    abrir();
    await screen.findByText("Segundo cérebro");
    fireEvent.click(screen.getByRole("button", { name: /Novo Projeto/ }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect((await screen.findByRole("alert")).textContent).toBe("Projeto inválido: title: deve ser texto não vazio");
  });

  it("slug com espaço ou maiúscula avisa e não deixa salvar", async () => {
    const enviados = apiFalsa(() => resposta(200, projeto));
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Editar: Segundo cérebro" }));
    preencher(/^Slug/, "Segundo Cérebro");

    expect(screen.getByText(/Use só letras minúsculas, números e hífen/)).toBeTruthy();
    expect((screen.getByRole("button", { name: "Salvar" }) as HTMLButtonElement).disabled).toBe(true);
    expect(enviados).toHaveLength(0);
  });
});
