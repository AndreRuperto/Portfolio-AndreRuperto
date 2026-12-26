import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ESTUDOS } from "@/data/estudos";
import { arquivoDaLogo, cenaDoEstudo, logoDoProjeto, slugDoProjeto } from "./desenhos";

const existe = (url: string) => existsSync(path.join(process.cwd(), "public", url));

// Títulos dos cards no ar em 26/12/2026: cada um tem a sua logo.
const TITULOS = [
  "Clareza no Voto", "Sistema interno de escritório de advocacia (estudo de caso)", "Truco", "Agregador de Vagas", "Voa Aí",
  "Integração Alice ao ComprasGov", "Modelo de Credenciamento - PNCP", "DataBola | Análise de dados do futebol",
  "Painel de Resultados - 2026", "Documentação API ComprasGov", "Genética da Gravidez Explicada",
  "Mangueira & Peixoto - Advocacia", "Blue Mais", "Sistema de Controle Financeiro via WhatsApp",
  "Triagegeist | IA aplicada à triagem médica", "Gráfico de Contribuições Pac-Man", "Cronomapa", "Good Cities", "Cobra o L", "Capi3D",
];

describe("logos e cenas", () => {
  it("cada projeto do site tem uma logo só dele, e o arquivo existe", () => {
    const logos = TITULOS.map((title) => logoDoProjeto({ title }));
    logos.forEach((logo, i) => expect(logo && existe(logo), TITULOS[i]).toBe(true));
    expect(new Set(logos).size).toBe(TITULOS.length);
  });

  it("projeto desconhecido fica sem logo", () => {
    expect(logoDoProjeto({ title: "Projeto novo" })).toBeNull();
  });

  it("o slug gravado no banco vence o título", () => {
    expect(slugDoProjeto({ title: "Qualquer nome", slug: "truco" })).toBe("truco");
    expect(logoDoProjeto({ title: "Qualquer nome", slug: "truco" })).toBe("/desenhos/logo-truco.svg");
    expect(slugDoProjeto({ title: "Truco", slug: null })).toBe("truco");
    expect(logoDoProjeto({ title: "Projeto novo", slug: "sem-desenho" })).toBeNull();
  });

  it.each(Object.keys(ESTUDOS))("o estudo %s tem logo e cena", (slug) => {
    expect(existe(arquivoDaLogo(slug))).toBe(true);
    expect(existe(cenaDoEstudo(slug))).toBe(true);
  });

  it("os SVGs são os do gerador, com as cores dos tokens (se falhar: node scripts/desenhos/gerar.mjs)", () => {
    const saida = execFileSync("node", ["scripts/desenhos/gerar.mjs", "--conferir", "--json"], { encoding: "utf8" });
    expect(JSON.parse(saida).diferentes).toEqual([]);
  });
});
