import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Header from "./Header";

describe("menu do celular", () => {
  it("informa se está aberto e fecha com Esc", () => {
    render(<Header />);
    const botao = screen.getByRole("button", { name: "Abrir o menu" });
    expect(botao.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(botao);
    expect(botao.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("navigation", { name: "Menu" })).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(botao.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("navigation", { name: "Menu" })).toBeNull();
  });
});
