import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import ResumeSection from "./ResumeSection";

describe("fotos da formatura", () => {
  it("abre um diálogo com nome, foco no fechar e botões com nome; Esc fecha e devolve o foco", () => {
    render(<ResumeSection />);
    const abrir = screen.getByRole("button", { name: "Ver fotos da formatura" });
    abrir.focus();
    fireEvent.click(abrir);

    const dialogo = screen.getByRole("dialog", { name: "Fotos da formatura" });
    expect(dialogo).toHaveAttribute("aria-modal", "true");
    expect(within(dialogo).getByRole("button", { name: "Fechar as fotos" })).toHaveFocus();
    within(dialogo).getAllByRole("button").forEach((botao) => expect(botao).toHaveAccessibleName());

    fireEvent.click(within(dialogo).getByRole("button", { name: "Próxima foto" }));
    expect(within(dialogo).getByRole("button", { name: "Ver foto 2 de 2" })).toHaveAttribute("aria-current", "true");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Foto anterior" }));
    expect(within(dialogo).getByRole("button", { name: "Ver foto 1 de 2" })).toHaveAttribute("aria-current", "true");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(abrir).toHaveFocus();
  });
});
