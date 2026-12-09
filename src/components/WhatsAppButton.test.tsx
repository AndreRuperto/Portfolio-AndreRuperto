import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import WhatsAppButton from "./WhatsAppButton";

describe("WhatsAppButton", () => {
  it("diz se o chat está aberto e troca o nome do botão", () => {
    render(<WhatsAppButton />);
    const botao = screen.getByRole("button", { name: "Abrir o chat do WhatsApp" });
    expect(botao).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(botao);
    expect(botao).toHaveAttribute("aria-expanded", "true");
    expect(botao).toHaveAccessibleName("Fechar o chat do WhatsApp");
    expect(botao).toHaveAttribute("aria-controls", "chat-whatsapp");
    expect(document.getElementById("chat-whatsapp")).not.toBeNull();
  });

  it("para a animação com movimento reduzido", () => {
    const { container } = render(<WhatsAppButton />);
    const animados = container.querySelectorAll(".animate-bounce, .animate-ping, .animate-pulse");
    expect(animados.length).toBeGreaterThan(0);
    animados.forEach((el) => expect(el.className).toContain("motion-reduce:animate-none"));
  });
});
