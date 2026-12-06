import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import ContactSection from "./ContactSection";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const preencherEEnviar = () => {
  fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Ana" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@exemplo.com" } });
  fireEvent.change(screen.getByLabelText("Assunto"), { target: { value: "Vaga" } });
  fireEvent.change(screen.getByLabelText("Mensagem"), { target: { value: "Olá" } });
  fireEvent.click(screen.getByRole("button", { name: /Enviar mensagem/ }));
};

describe("ContactSection", () => {
  it("anuncia o erro e o mantém até a próxima tentativa", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(<ContactSection />);
    preencherEEnviar();

    expect(await screen.findByText(/A mensagem não foi enviada/)).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toMatch(/não foi enviada/);

    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(screen.getByRole("alert").textContent).toMatch(/não foi enviada/);
  });

  it("anuncia o sucesso numa região de status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));

    render(<ContactSection />);
    preencherEEnviar();

    expect(await screen.findByText(/Mensagem enviada/)).toBeTruthy();
    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.textContent).toMatch(/Mensagem enviada/);
    expect((screen.getByLabelText("Nome") as HTMLInputElement).value).toBe("");
  });
});
