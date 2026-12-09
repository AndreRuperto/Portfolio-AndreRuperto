import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import EstudoDeCaso from "./EstudoDeCaso";
import { ESTUDOS } from "@/data/estudos";
import { linksDoProjeto } from "@/lib/projetos";

const abrir = (caminho: string) =>
  render(
    <MemoryRouter initialEntries={[caminho]}>
      <Routes>
        <Route path="/estudo-de-caso/:slug" element={<EstudoDeCaso />} />
      </Routes>
    </MemoryRouter>,
  );

describe("EstudoDeCaso", () => {
  it.each(Object.values(ESTUDOS))("mostra o estudo $slug com título, decisões e fontes", (estudo) => {
    abrir(`/estudo-de-caso/${estudo.slug}`);
    expect(screen.getByRole("heading", { level: 1, name: estudo.titulo })).toBeTruthy();
    for (const d of estudo.decisoes) expect(screen.getByRole("heading", { level: 3, name: new RegExp(d.titulo) })).toBeTruthy();
    expect(screen.getByText(/^Fontes:/)).toBeTruthy();
    expect(document.title).toContain(estudo.titulo);
  });

  it("o Agregador conta o incidente e linka o site em outra aba", () => {
    abrir("/estudo-de-caso/agregador-de-vagas");
    expect(screen.getByRole("heading", { level: 2, name: /coleta do servidor ficou parada/ })).toBeTruthy();
    const site = screen.getByRole("link", { name: /Ver o site/ });
    expect(site.getAttribute("target")).toBe("_blank");
  });

  it("o Agregador tem a demonstração em vídeo, aberta sem convite, ligada do topo", () => {
    abrir("/estudo-de-caso/agregador-de-vagas");
    const atalho = screen.getByRole("link", { name: /Ver a demonstração/ });
    expect(atalho.getAttribute("href")).toBe("#demonstracao");
    const secao = document.getElementById("demonstracao");
    expect(secao).toBeTruthy();
    const video = secao!.querySelector("video");
    expect(video?.getAttribute("preload")).toBe("none");
    expect(video?.querySelector("source")?.getAttribute("src")).toBe("/demos/agregador-demo-narrado.mp4");
    const legenda = video?.querySelector("track");
    expect(legenda?.getAttribute("kind")).toBe("captions");
    expect(legenda?.getAttribute("src")).toBe("/demos/agregador-demo.vtt");
  });

  it.each(Object.values(ESTUDOS))("o estudo $slug abre com o resumo de 30 segundos antes do problema", (estudo) => {
    abrir(`/estudo-de-caso/${estudo.slug}`);
    const resumo = screen.getByLabelText("Em 30 segundos");
    for (const rotulo of ["Papel", "Resultado", "Onde verificar"]) expect(resumo).toHaveTextContent(rotulo);
    expect(resumo).toHaveTextContent(estudo.emResumo.resultado);
    const problema = screen.getByRole("heading", { level: 2, name: "O problema" });
    expect(resumo.compareDocumentPosition(problema) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("slug que não existe cai na página de não encontrada", () => {
    abrir("/estudo-de-caso/constructor");
    expect(screen.queryByText("Estudo de caso")).toBeNull();
  });

  it("o card do Agregador ganha o link do estudo de caso", () => {
    const links = linksDoProjeto({ title: "Agregador de Vagas", links: [{ url: "https://x", label: "Ver site" }] });
    expect(links[0]).toEqual({ url: "/estudo-de-caso/agregador-de-vagas", label: "Ler o estudo de caso" });
  });
});

describe("provas nos estudos de caso", () => {
  it("o sistema interno mostra o histórico de commits e quem trabalhou comigo", () => {
    abrir("/estudo-de-caso/sistema-interno");
    expect(screen.getByRole("heading", { name: "Como conferir que fui eu" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Commits por mês" }).querySelectorAll("li")).toHaveLength(8);
    expect(screen.getByText(/Walter Baldez/)).toBeTruthy();
  });

  it("o Agregador mostra o trecho real da fila de IA", () => {
    abrir("/estudo-de-caso/agregador-de-vagas");
    expect(screen.getByText(/def claim_next/)).toBeTruthy();
  });
});
