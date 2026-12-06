import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ProjectsSection from "./ProjectsSection";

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

  it("mostra os 6 primeiros pela ordem e recolhe o resto", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => lista }));
    render(<ProjectsSection />);
    expect(await screen.findByText("Projeto 1")).toBeTruthy();
    expect(screen.queryByText("Projeto 7")).toBeNull();

    const botao = screen.getByRole("button", { name: "Outros projetos (3)" });
    expect(botao.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(botao);
    expect(screen.getByText("Projeto 9")).toBeTruthy();
    expect(botao.getAttribute("aria-expanded")).toBe("true");
  });

  it("o card do estudo de caso leva à página dele", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => lista }));
    render(<ProjectsSection />);
    const link = await screen.findByRole("link", { name: /Ler o estudo de caso/ });
    expect(link.getAttribute("href")).toBe("/estudo-de-caso/sistema-interno");
    expect(link.getAttribute("target")).toBeNull();
  });
});
