import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ProjectsSection from "./ProjectsSection";
import { _reiniciarProjetosIniciais } from "@/hooks/useProjects";

const projeto = {
  id: 1,
  title: "Clareza no Voto",
  description: "Painel de votações com dados abertos.",
  image: null,
  tags: ["Python"],
  links: [],
  featured: true,
  order: 1,
};

afterEach(() => vi.unstubAllGlobals());

describe("ProjectsSection", () => {
  it("mostra aviso e tenta de novo quando a API falha", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("fora do ar"))
      .mockResolvedValueOnce({ ok: true, json: async () => [projeto] });
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(<ProjectsSection />);
    expect(await screen.findByText("Não deu para carregar os projetos agora.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByText("Clareza no Voto")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("resposta HTTP de erro também mostra o aviso", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ProjectsSection />);
    expect(await screen.findByRole("alert")).toBeTruthy();
  });
});

describe("destaques", () => {
  const lista = Array.from({ length: 9 }, (_, i) => ({
    ...projeto,
    id: i + 1,
    order: 9 - i, // chega fora de ordem de propósito
    title: i === 5 ? "Sistema interno (estudo de caso)" : `Projeto ${9 - i}`,
  }));

  it("mostra os 4 primeiros pela ordem e recolhe o resto", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => lista }));
    render(<ProjectsSection />);
    expect(await screen.findByText("Projeto 1")).toBeTruthy();
    expect(screen.queryByText("Projeto 5")).toBeNull();

    const botao = screen.getByRole("button", { name: "Outros projetos (5)" });
    expect(botao.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(botao);
    expect(screen.getByText("Projeto 9")).toBeTruthy();
    expect(botao.getAttribute("aria-expanded")).toBe("true");
  });

  it("os outros projetos saem agrupados em trabalho, clientes e pessoais", async () => {
    const comGrupo = lista.map((p) => ({ ...p, grupo: p.title === "Projeto 9" ? "trabalho" : p.title === "Projeto 8" ? "clientes" : null }));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => comGrupo }));
    render(<ProjectsSection />);
    fireEvent.click(await screen.findByRole("button", { name: "Outros projetos (5)" }));
    const titulos = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titulos).toContain("No trabalho · 1");
    expect(titulos).toContain("Para clientes · 1");
    expect(titulos).toContain("Projetos pessoais · 3");
  });

  it("o destaque com resultado gravado mostra a linha de resultado", async () => {
    const comResultado = lista.map((p) => (p.title === "Projeto 1" ? { ...p, resultado: "Usado por cerca de 100 pessoas." } : p));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => comResultado }));
    render(<ProjectsSection />);
    expect(await screen.findByText("Usado por cerca de 100 pessoas.")).toBeTruthy();
    expect(screen.getByText("Resultado:")).toBeTruthy();
  });

  it("cada destaque conhecido mostra o meu papel", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => lista }));
    render(<ProjectsSection />);
    expect(await screen.findByText(/Único desenvolvedor até 03\/2026/)).toBeTruthy();
  });

  it("o card com ADR público diz o que eu decidiria hoje e liga o ADR", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [projeto] }));
    render(<ProjectsSection />);
    expect(await screen.findByText("Se fosse hoje:")).toBeTruthy();
    const adr = screen.getByRole("link", { name: /ADR 004/ });
    expect(adr.getAttribute("href")).toContain("clareza-no-voto/blob/main/docs/adr/004-");
    expect(adr.getAttribute("target")).toBe("_blank");
  });

  it("o card do estudo de caso leva à página dele", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => lista }));
    render(<ProjectsSection />);
    const link = await screen.findByRole("link", { name: /Ler o estudo de caso/ });
    expect(link.getAttribute("href")).toBe("/estudo-de-caso/sistema-interno");
    expect(link.getAttribute("target")).toBeNull();
  });
});

describe("tela completa do projeto", () => {
  it("abre como diálogo, Esc fecha e o foco volta ao card", async () => {
    const comImagem = { ...projeto, image: "/tela.webp" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [comImagem] }));
    render(<ProjectsSection />);
    const abrir = await screen.findByRole("button", { name: "Ver a tela de Clareza no Voto em tamanho completo" });
    abrir.focus();
    fireEvent.click(abrir);

    const dialogo = screen.getByRole("dialog", { name: "Tela completa de Clareza no Voto" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Fechar" }));

    const area = screen.getByLabelText("Imagem da página; use as setas para rolar");
    area.scrollTo = vi.fn();
    area.focus();
    fireEvent.keyDown(area, { key: "PageDown" });
    expect(area.scrollTo).toHaveBeenCalled();

    fireEvent.keyDown(dialogo, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(abrir);
  });
});

describe("projetos que vêm no HTML da home", () => {
  afterEach(() => document.getElementById("projetos-iniciais")?.remove());

  it("usa a lista do HTML sem chamar a API, e a API volta a valer depois", async () => {
    _reiniciarProjetosIniciais();
    const script = document.createElement("script");
    script.id = "projetos-iniciais";
    script.type = "application/json";
    script.textContent = JSON.stringify([{ ...projeto, title: "Vindo do HTML" }]);
    document.body.appendChild(script);
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [projeto] });
    vi.stubGlobal("fetch", fetchMock);

    const { unmount } = render(<ProjectsSection />);
    expect(screen.getByText("Vindo do HTML")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
    unmount();

    // Voltando à home sem recarregar: a lista vem da API.
    render(<ProjectsSection />);
    expect(await screen.findByText("Clareza no Voto")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("JSON quebrado no HTML cai para a API", async () => {
    _reiniciarProjetosIniciais();
    const script = document.createElement("script");
    script.id = "projetos-iniciais";
    script.type = "application/json";
    script.textContent = "{quebrado";
    document.body.appendChild(script);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [projeto] }));
    render(<ProjectsSection />);
    expect(await screen.findByText("Clareza no Voto")).toBeTruthy();
  });
});

describe("capa do card sem imagem", () => {
  it("o Agregador mostra o print do sistema no lugar do ícone", async () => {
    const agregador = { ...projeto, title: "Agregador de Vagas", image: null, thumbnail: null };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [agregador] }));
    render(<ProjectsSection />);
    const capa = await screen.findByRole("img", { name: /Tela do Agregador de Vagas/ });
    expect(capa.getAttribute("src")).toMatch(/vagas.*\.webp/);
  });
});
