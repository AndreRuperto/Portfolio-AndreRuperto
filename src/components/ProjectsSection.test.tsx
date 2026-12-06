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
