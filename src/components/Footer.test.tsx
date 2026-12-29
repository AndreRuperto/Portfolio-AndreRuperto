import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Footer from "./Footer";
import Servicos from "@/pages/Servicos";

const destino = (rodape: HTMLElement, nome: string) => within(rodape).getByRole("link", { name: nome }).getAttribute("href");

describe("Footer", () => {
  it("em /servicos, os links levam às seções da home e o contato fica na página", () => {
    render(<MemoryRouter initialEntries={["/servicos"]}><Servicos /></MemoryRouter>);
    const rodape = screen.getByRole("contentinfo");

    expect(destino(rodape, "André.")).toBe("/");
    expect(destino(rodape, "Sobre")).toBe("/#about");
    expect(destino(rodape, "Habilidades")).toBe("/#skills");
    expect(destino(rodape, "Projetos")).toBe("/#projects");
    expect(destino(rodape, "Contato")).toBe("#contact");
    expect(document.getElementById("contact")).not.toBeNull();
  });

  it("em página sem a seção de contato, o link vai para o contato da home", () => {
    render(<Footer />);
    expect(destino(screen.getByRole("contentinfo"), "Contato")).toBe("/#contact");
  });
});
